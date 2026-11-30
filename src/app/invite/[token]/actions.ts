'use server'

import crypto from 'crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { resolveEffectivePlan } from '@/lib/plans'

const acceptNewUserSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

async function validateAndGetInvite(rawToken: string) {
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex')
  const admin = createAdminClient()

  const { data: invite, error } = await admin
    .from('organization_invites')
    .select('id, organization_id, email, role, expires_at, accepted_at, organizations(name, plan, subscription_status, trial_ends_at)')
    .eq('token_hash', tokenHash)
    .maybeSingle()

  if (error || !invite) {
    return { error: 'Invalid or unrecognized invitation link.' }
  }

  if (invite.accepted_at) {
    return { error: 'This invitation has already been accepted.' }
  }

  if (new Date(invite.expires_at) < new Date()) {
    return { error: 'This invitation has expired. Ask your practice admin for a new invite.' }
  }

  const org = Array.isArray(invite.organizations)
    ? invite.organizations[0]
    : invite.organizations

  const planConfig = resolveEffectivePlan(org)
  const { count: currentMembersCount } = await admin
    .from('organization_members')
    .select('user_id', { count: 'exact', head: true })
    .eq('organization_id', invite.organization_id)

  if ((currentMembersCount ?? 0) >= planConfig.maxTeamSeats) {
    return {
      error: `${org?.name || 'This practice'} has reached its ${planConfig.maxTeamSeats}-seat limit.`,
    }
  }

  return { invite, org, admin }
}

export async function acceptInviteAsLoggedInUser(rawToken: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user || !user.email) {
    return { error: 'Please sign in first.' }
  }

  const check = await validateAndGetInvite(rawToken)
  if (check.error || !check.invite || !check.admin) {
    return { error: check.error || 'Invalid invitation.' }
  }

  if (user.email.toLowerCase() !== check.invite.email.toLowerCase()) {
    return {
      error: `This invite was sent to ${check.invite.email}, but you are signed in as ${user.email}. Sign out first to accept with the invited email.`,
    }
  }

  // Ensure user isn't already attached to another firm
  const { data: existingMembership } = await check.admin
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (
    existingMembership &&
    existingMembership.organization_id !== check.invite.organization_id
  ) {
    return {
      error: 'Your account is already linked to another FetchDocs workspace.',
    }
  }

  if (!existingMembership) {
    const { error: joinError } = await check.admin
      .from('organization_members')
      .insert({
        organization_id: check.invite.organization_id,
        user_id: user.id,
        role: check.invite.role,
      })

    if (joinError) {
      return { error: joinError.message }
    }
  }

  await check.admin
    .from('organization_invites')
    .update({ accepted_at: new Date().toISOString() })
    .eq('id', check.invite.id)

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function acceptInviteWithNewAccount(
  rawToken: string,
  formData: FormData
) {
  const parsed = acceptNewUserSchema.safeParse({
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const check = await validateAndGetInvite(rawToken)
  if (check.error || !check.invite || !check.admin) {
    return { error: check.error || 'Invalid invitation.' }
  }

  const supabase = await createClient()

  // Create confirmed auth user via admin API so they join immediately
  const { data: created, error: createError } =
    await check.admin.auth.admin.createUser({
      email: check.invite.email,
      password: parsed.data.password,
      email_confirm: true,
    })

  if (createError || !created.user) {
    return {
      error:
        createError?.message ||
        'An account with this email may already exist. Please sign in to accept.',
    }
  }

  const { error: memberError } = await check.admin
    .from('organization_members')
    .insert({
      organization_id: check.invite.organization_id,
      user_id: created.user.id,
      role: check.invite.role,
    })

  if (memberError) {
    await check.admin.auth.admin.deleteUser(created.user.id)
    return { error: 'Could not attach user to practice. Please try again.' }
  }

  await check.admin
    .from('organization_invites')
    .update({ accepted_at: new Date().toISOString() })
    .eq('id', check.invite.id)

  await supabase.auth.signInWithPassword({
    email: check.invite.email,
    password: parsed.data.password,
  })

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
