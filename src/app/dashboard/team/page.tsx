import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { resolveEffectivePlan } from '@/lib/plans'
import { TeamClient } from './TeamClient'

async function TeamContent() {
  await connection()
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: membership } = await supabase
    .from('organization_members')
    .select('organization_id, role, organizations(id, name, plan, subscription_status, trial_ends_at)')
    .eq('user_id', user.id)
    .single()

  if (!membership) {
    redirect('/dashboard')
  }

  const org = Array.isArray(membership.organizations)
    ? membership.organizations[0]
    : membership.organizations

  const planConfig = resolveEffectivePlan(org)
  const admin = createAdminClient()

  const [{ data: memberRows }, { data: inviteRows }] = await Promise.all([
    admin
      .from('organization_members')
      .select('user_id, role, created_at')
      .eq('organization_id', membership.organization_id)
      .order('created_at', { ascending: true }),
    admin
      .from('organization_invites')
      .select('id, email, role, expires_at')
      .eq('organization_id', membership.organization_id)
      .is('accepted_at', null)
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false }),
  ])

  const membersWithEmails = await Promise.all(
    (memberRows ?? []).map(async (m) => {
      const { data: userData } = await admin.auth.admin.getUserById(m.user_id)
      return {
        userId: m.user_id,
        email: userData?.user?.email || 'Staff Member',
        role: m.role,
        joinedAt: m.created_at,
      }
    })
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Team Members</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage staff logins and invitations for {org?.name || 'your accounting practice'}.
        </p>
      </div>

      <TeamClient
        currentUserId={user.id}
        currentUserRole={membership.role}
        planName={planConfig.name}
        maxSeats={planConfig.maxTeamSeats}
        members={membersWithEmails}
        pendingInvites={(inviteRows ?? []).map((inv) => ({
          id: inv.id,
          email: inv.email,
          role: inv.role,
          expiresAt: inv.expires_at,
        }))}
      />
    </div>
  )
}

export default function TeamPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-600">Loading team workspace...</div>}>
      <TeamContent />
    </Suspense>
  )
}
