import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { CheckCircle2, Info, HardDrive, FileStack } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { resolveEffectivePlan } from '@/lib/plans'
import { BillingClient } from './BillingClient'

const BYTES_PER_GB = 1024 * 1024 * 1024

function formatStorage(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(0, Math.round(bytes / 1024))} KB`
  }
  if (bytes < BYTES_PER_GB) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }
  return `${(bytes / BYTES_PER_GB).toFixed(2)} GB`
}

async function BillingContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ success?: string; canceled?: string }>
}) {
  await connection()
  const searchParams = await searchParamsPromise
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: membership } = await supabase
    .from('organization_members')
    .select('organization_id, organizations(plan, stripe_customer_id, subscription_status, trial_ends_at)')
    .eq('user_id', user.id)
    .single()

  const org = Array.isArray(membership?.organizations)
    ? membership.organizations[0]
    : membership?.organizations

  const planConfig = resolveEffectivePlan(org)

  const startOfMonth = new Date()
  startOfMonth.setUTCDate(1)
  startOfMonth.setUTCHours(0, 0, 0, 0)

  const [{ data: docs }, { count: monthlyRequestsCount }] = await Promise.all([
    membership?.organization_id
      ? supabase
          .from('documents')
          .select('file_size')
          .eq('organization_id', membership.organization_id)
      : Promise.resolve({ data: [] }),
    membership?.organization_id
      ? supabase
          .from('document_requests')
          .select('id', { count: 'exact', head: true })
          .eq('organization_id', membership.organization_id)
          .gte('created_at', startOfMonth.toISOString())
      : Promise.resolve({ count: 0 }),
  ])

  const usedBytes = (docs ?? []).reduce(
    (sum, doc) => sum + (Number(doc.file_size) || 0),
    0
  )
  const maxBytes = planConfig.storageLimitGb * BYTES_PER_GB
  const storagePercent = Math.min(100, Math.round((usedBytes / maxBytes) * 100))
  const isStorageFull = usedBytes >= maxBytes

  const monthlyUsed = monthlyRequestsCount ?? 0
  const reqLimit = planConfig.monthlyRequestLimit
  const reqPercent = reqLimit
    ? Math.min(100, Math.round((monthlyUsed / reqLimit) * 100))
    : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Plan & Billing</h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose the FetchDocs tier that fits your accounting practice. Upgrade, downgrade, or cancel anytime.
        </p>
      </div>

      {searchParams.success === '1' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            Subscription activated! Your FetchDocs plan features have been unlocked.
          </span>
        </div>
      )}

      {searchParams.canceled === '1' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          <Info className="h-5 w-5 shrink-0 text-slate-400" />
          <span>Checkout was canceled — no charges were made.</span>
        </div>
      )}

      {/* Live Plan Usage Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <FileStack className="h-4 w-4 text-emerald-600" />
              Monthly Document Requests
            </span>
            <span className="text-slate-600">
              {reqLimit === null
                ? `${monthlyUsed} used (Unlimited)`
                : `${monthlyUsed} / ${reqLimit} used`}
            </span>
          </div>
          {reqLimit !== null ? (
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  monthlyUsed >= reqLimit
                    ? 'bg-rose-500'
                    : reqPercent >= 80
                      ? 'bg-amber-500'
                      : 'bg-emerald-600'
                }`}
                style={{ width: `${reqPercent}%` }}
              />
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-emerald-700 font-medium">
              Unlimited monthly requests included on {planConfig.name}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <HardDrive className="h-4 w-4 text-emerald-600" />
              Encrypted UK/EU Storage
            </span>
            <span className={isStorageFull ? 'text-rose-600' : 'text-slate-600'}>
              {formatStorage(usedBytes)} / {planConfig.storageLimitGb} GB
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                isStorageFull
                  ? 'bg-rose-500'
                  : storagePercent >= 80
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
              }`}
              style={{ width: `${Math.max(usedBytes > 0 ? 2 : 0, storagePercent)}%` }}
            />
          </div>
        </div>
      </div>

      <BillingClient
        currentPlan={planConfig.id}
        subscriptionStatus={org?.subscription_status || 'trialing'}
        hasStripeCustomer={Boolean(org?.stripe_customer_id)}
      />
    </div>
  )
}

export default function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; canceled?: string }>
}) {
  return (
    <Suspense fallback={<div className="text-sm text-slate-600">Loading billing details...</div>}>
      <BillingContent searchParamsPromise={searchParams} />
    </Suspense>
  )
}
