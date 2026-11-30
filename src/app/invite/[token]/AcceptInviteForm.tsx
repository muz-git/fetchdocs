'use client'

import { useState } from 'react'
import { acceptInviteAsLoggedInUser, acceptInviteWithNewAccount } from './actions'

export function AcceptInviteForm({
  rawToken,
  invitedEmail,
  firmName,
  role,
  loggedInEmail,
}: {
  rawToken: string
  invitedEmail: string
  firmName: string
  role: string
  loggedInEmail: string | null
}) {
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLoggedInAccept() {
    setPending(true)
    setError(null)
    const res = await acceptInviteAsLoggedInUser(rawToken)
    if (res?.error) {
      setError(res.error)
      setPending(false)
    }
  }

  async function handleCreateAndAccept(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)
    const fd = new FormData()
    fd.set('password', password)
    const res = await acceptInviteWithNewAccount(rawToken, fd)
    if (res?.error) {
      setError(res.error)
      setPending(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
        Invited email: <strong className="text-slate-900">{invitedEmail}</strong> · Role:{' '}
        <strong className="capitalize text-slate-900">{role}</strong>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}

      {loggedInEmail ? (
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Signed in as <strong>{loggedInEmail}</strong>.
          </p>
          <button
            type="button"
            disabled={pending}
            onClick={handleLoggedInAccept}
            className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {pending ? 'Joining Practice...' : `Join ${firmName}`}
          </button>
        </div>
      ) : (
        <form onSubmit={handleCreateAndAccept} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Create a Password to Join {firmName}
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {pending ? 'Creating Account...' : 'Accept & Open Dashboard'}
          </button>
        </form>
      )}
    </div>
  )
}
