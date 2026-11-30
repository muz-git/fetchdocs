'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  UserPlus,
  Lock,
  ArrowUpRight,
  Copy,
  Check,
  Trash2,
  Shield,
  Mail,
} from 'lucide-react'
import { inviteTeamMember, revokeTeamInvite, removeTeamMember } from './actions'

interface MemberItem {
  userId: string
  email: string
  role: string
  joinedAt: string
}

interface InviteItem {
  id: string
  email: string
  role: string
  expiresAt: string
}

export function TeamClient({
  currentUserId,
  currentUserRole,
  planName,
  maxSeats,
  members,
  pendingInvites,
}: {
  currentUserId: string
  currentUserRole: string
  planName: string
  maxSeats: number
  members: MemberItem[]
  pendingInvites: InviteItem[]
}) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'member' | 'admin'>('member')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [inviteUrl, setInviteUrl] = useState<string | null>(null)
  const [emailWarning, setEmailWarning] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const usedSeats = members.length + pendingInvites.length
  const isLocked = maxSeats <= 1
  const isAtSeatLimit = usedSeats >= maxSeats
  const canManage = currentUserRole === 'owner' || currentUserRole === 'admin'

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    if (isLocked || isAtSeatLimit || !canManage) return

    setSending(true)
    setError(null)
    setInviteUrl(null)
    setEmailWarning(null)

    const res = await inviteTeamMember({ email, role })
    setSending(false)

    if (res?.error) {
      setError(res.error)
      return
    }

    setEmail('')
    setInviteUrl(res.inviteUrl || null)
    setEmailWarning(res.emailWarning || null)
  }

  async function copyInviteLink() {
    if (!inviteUrl) return
    await navigator.clipboard.writeText(inviteUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {planName} Plan · Seat Allocation
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">
            {usedSeats} of {maxSeats} {maxSeats === 1 ? 'seat' : 'seats'} used
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {maxSeats === 1
              ? 'Upgrade to Firm (£39.99/mo) to collaborate with up to 5 staff members.'
              : 'Active team members and pending invitations count toward your 5-seat limit.'}
          </p>
        </div>

        {isLocked && (
          <Link
            href="/dashboard/billing"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Lock className="h-3.5 w-3.5 text-amber-400" />
            Upgrade to Firm (5 Seats)
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <form
        onSubmit={handleInvite}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            Invite a Team Member
          </h3>
          {isLocked && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200">
              Firm Plan Feature
            </span>
          )}
        </div>

        <fieldset
          disabled={isLocked || isAtSeatLimit || !canManage || sending}
          className="grid gap-4 sm:grid-cols-4 disabled:opacity-60"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Colleague Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@yourpractice.co.uk"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'member' | 'admin')}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              <option value="member">Staff Member</option>
              <option value="admin">Practice Admin</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed"
            >
              <UserPlus className="h-4 w-4" />
              {sending ? 'Sending...' : 'Send Invite'}
            </button>
          </div>
        </fieldset>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        {inviteUrl && (
          <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold text-emerald-900">
              Team invitation created! Share or copy the direct join link below:
            </p>
            {emailWarning && (
              <p className="rounded bg-amber-100 px-2.5 py-1 text-xs text-amber-800">
                Email note: {emailWarning}
              </p>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="w-full rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs text-slate-700"
              />
              <button
                type="button"
                onClick={copyInviteLink}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Link'}
              </button>
            </div>
          </div>
        )}
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            Active Practice Members ({members.length})
          </h3>
        </div>
        <ul className="divide-y divide-slate-200 text-sm">
          {members.map((member) => (
            <li
              key={member.userId}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold uppercase text-slate-700">
                  {member.email.slice(0, 2)}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">
                    {member.email}{' '}
                    {member.userId === currentUserId && (
                      <span className="ml-1.5 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        You
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    Joined{' '}
                    {new Date(member.joinedAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                  <Shield className="h-3 w-3 text-emerald-600" />
                  {member.role}
                </span>

                {currentUserRole === 'owner' &&
                  member.role !== 'owner' &&
                  member.userId !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => removeTeamMember(member.userId)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Remove member"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {pendingInvites.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h3 className="text-base font-semibold text-slate-900">
              Pending Invitations ({pendingInvites.length})
            </h3>
          </div>
          <ul className="divide-y divide-slate-200 text-sm">
            {pendingInvites.map((invite) => (
              <li
                key={invite.id}
                className="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="font-medium text-slate-900">{invite.email}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      Role: {invite.role} · Expires{' '}
                      {new Date(invite.expiresAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </div>
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => revokeTeamInvite(invite.id)}
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
