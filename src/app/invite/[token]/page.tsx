import { Suspense } from 'react'
import crypto from 'crypto'
import Link from 'next/link'
import { connection } from 'next/server'
import { AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { Logo } from '@/components/Logo'
import { AcceptInviteForm } from './AcceptInviteForm'

async function InviteContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ token: string }>
}) {
  await connection()
  const { token } = await paramsPromise
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

  const admin = createAdminClient()
  const supabase = await createClient()

  const [{ data: invite }, { data: authData }] = await Promise.all([
    admin
      .from('organization_invites')
      .select('id, email, role, expires_at, accepted_at, organizations(name)')
      .eq('token_hash', tokenHash)
      .maybeSingle(),
    supabase.auth.getUser(),
  ])

  const org = Array.isArray(invite?.organizations)
    ? invite.organizations[0]
    : invite?.organizations

  const isInvalid =
    !invite ||
    Boolean(invite.accepted_at) ||
    new Date(invite.expires_at) < new Date()

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 px-4 py-8">
      <div className="mx-auto flex w-full max-w-md justify-center">
        <Link href="/">
          <Logo size="md" />
        </Link>
      </div>

      <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {isInvalid ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Invitation Unavailable
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              This team invitation link is invalid, expired, or has already been used.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Go to Sign In
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Practice Team Invitation
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
                Join {org?.name || 'Practice'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                You have been invited to collaborate on client document requests and reviews.
              </p>
            </div>

            <AcceptInviteForm
              rawToken={token}
              invitedEmail={invite.email}
              firmName={org?.name || 'Practice'}
              role={invite.role}
              loggedInEmail={authData.user?.email || null}
            />
          </div>
        )}
      </div>

      <p className="text-center text-xs text-slate-400">
        FetchDocs · Secure Client Document Collection
      </p>
    </div>
  )
}

export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-600">
          Loading invitation...
        </div>
      }
    >
      <InviteContent paramsPromise={params} />
    </Suspense>
  )
}
