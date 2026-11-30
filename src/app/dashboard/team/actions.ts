'use server'

import crypto from 'crypto'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { resolveEffectivePlan } from '@/lib/plans'
import { sendTeamInviteEmail } from '@/lib/email/resend'

const inviteSchema = z.object({
  email: z.string().email('Please enter a valid colleague email address'),
  role: z.enum(['admin', 'member']).default('member'),
})

export async function inviteTeamMember(input: {
  email: string
  role: 'admin' | 'member'
}) {
  const parsed = inviteSchema.safeParse({
    email: input.email.trim().toLowerCase(),
    role: input.role,
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: membership, error: memberError } = await supabase
    .from('organization_members')
    .select('organization_id, role, organizations(id, name, plan, subscription_status, trial_ends_at)')
    .eq('user_id', user.id)
    .single()

  if (memberError || !membership) {
    return { error: 'Could not verify firm membership' }
  }

  if (membership.role !== 'owner' && membership.role !== 'admin') {
    return { error: 'Only firm owners and admins can invite team members.' }
  }

  const org = Array.isArray(membership.organizations)
    ? membership.organizations[0]
    : membership.organizations

  const planConfig = resolveEffectivePlan(org)

  if (planConfig.maxTeamSeats <= 1) {
    return {
      error: `Your ${planConfig.name} plan includes 1 seat. Upgrade to Firm (£39.99/mo) to invite up to 5 staff members.`,
    }
  }

  const admin = createAdminClient()

  const [{ data: members }, { data: pendingInvites }] = await Promise.all([
    admin
      .from('organization_members')
      .select('user_id')
      .eq('organization_id', membership.organization_id),
    admin
      .from('organization_invites')
      .select('id, email')
      .eq('organization_id', membership.organization_id)
      .is('accepted_at', null)
      .gt('expires_at', new Date().toISOString()),
  ])

  const usedSeats = (members?.length ?? 0) + (pendingInvites?.length ?? 0)
  if (usedSeats >= planConfig.maxTeamSeats) {
    return {
      error: `All ${planConfig.maxTeamSeats} seats on your Firm plan are currently filled or reserved by pending invites.`,
    }
  }

  if (
    (pendingInvites ?? []).some(
      (inv) => inv.email.toLowerCase() === parsed.data.email
    )
  ) {
    return { error: 'An active invitation has already been sent to this email.' }
  }

  for (const m of members ?? []) {
    const { data: existingUser } = await admin.auth.admin.getUserById(m.user_id)
    if (existingUser?.user?.email?.toLowerCase() === parsed.data.email) {
      return { error: 'This colleague is already a member of your practice.' }
    }
  }

  const rawToken = crypto.randomBytes(32).toString('hex')
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

  const { error: insertError } = await admin
    .from('organization_invites')
    .insert({
      organization_id: membership.organization_id,
      email: parsed.data.email,
      role: parsed.data.role,
      token_hash: tokenHash,
      invited_by: user.id,
      expires_at: expiresAt,
    })

  if (insertError) {
    return { error: `Could not create invite: ${insertError.message}` }
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const inviteUrl = `${appUrl}/invite/${rawToken}`

  const emailResult = await sendTeamInviteEmail({
    to: parsed.data.email,
    firmName: org?.name || 'Your Accounting Practice',
    inviterEmail: user.email || 'Your colleague',
    role: parsed.data.role,
    inviteUrl,
  })

  revalidatePath('/dashboard/team')

  return {
    success: true,
    inviteUrl,
    emailWarning: emailResult.error || null,
  }
}

export async function revokeTeamInvite(inviteId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { data: membership } = await supabase
    .from('organization_members')
    .select('organization_id, role')
    .eq('user_id', user.id)
    .single()

  if (!membership || (membership.role !== 'owner' && membership.role !== 'admin')) {
    return { error: 'Permission denied' }
  }

  const admin = createAdminClient()
  await admin
    .from('organization_invites')
    .delete()
    .eq('id', inviteId)
    .eq('organization_id', membership.organization_id)

  revalidatePath('/dashboard/team')
  return { success: true }
}

export async function removeTeamMember(targetUserId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }
  if (targetUserId === user.id) {
    return { error: 'You cannot remove yourself from the practice.' }
  }

  const { data: membership } = await supabase
    .from('organization_members')
    .select('organization_id, role')
    .eq('user_id', user.id)
    .single()

  if (!membership || membership.role !== 'owner') {
    return { error: 'Only the firm owner can remove staff members.' }
  }

  const admin = createAdminClient()
  await admin
    .from('organization_members')
    .delete()
    .eq('organization_id', membership.organization_id)
    .eq('user_id', targetUserId)
    .neq('role', 'owner')

  revalidatePath('/dashboard/team')
  return { success: true }
}
