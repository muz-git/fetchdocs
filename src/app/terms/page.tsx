import Link from 'next/link'
import { Logo } from '@/components/Logo'

export const metadata = {
  title: 'Terms of Service | FetchDocs',
  description: 'Terms of Service governing use of the FetchDocs platform by UK accounting practices.',
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link href="/" aria-label="FetchDocs Home">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-5 text-xs font-semibold text-slate-600">
            <Link href="/privacy" className="hover:text-slate-900">Privacy</Link>
            <Link href="/dpa" className="hover:text-slate-900">UK GDPR DPA</Link>
            <Link href="/login" className="rounded-lg bg-slate-900 px-3.5 py-2 text-white hover:bg-slate-800">
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Subscription Agreement
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated: 30 November 2026 · Contact: support@fetchdocs.co.uk
          </p>

          <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">1. Scope & Business Use</h2>
              <p>
                These Terms govern access to and use of FetchDocs (<strong>fetchdocs.co.uk</strong>). FetchDocs is a business-to-business software service designed for accounting practices, bookkeepers, and tax advisers. By creating an account, you confirm that you are acting on behalf of a business or professional practice.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">2. Subscriptions, Free Trial & Plan Limits</h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>14-Day Free Trial:</strong> New practices receive a 14-day trial period before paid billing commences. You may cancel before the trial ends with no charge.
                </li>
                <li>
                  <strong>Monthly Plans:</strong> Subscriptions are billed monthly in GBP (£9.99/mo Starter, £19.99/mo Practice, £39.99/mo Firm) via Stripe and renew automatically unless cancelled through your Billing dashboard.
                </li>
                <li>
                  <strong>Tier Allocations:</strong> Each plan includes specific monthly document request quotas, encrypted storage limits (10 GB, 50 GB, or 250 GB), team seat limits (1 or 5 seats), and feature entitlements as published on our pricing page.
                </li>
                <li>
                  <strong>Cancellation & Refunds:</strong> You may cancel or downgrade at any time. Cancellations take effect at the end of the current monthly billing cycle; partial-month refunds are not issued except where required by UK law.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">3. Practice Responsibilities & Acceptable Use</h2>
              <p>
                Your practice is responsible for ensuring you have an appropriate lawful basis to send document requests and automated reminder emails to your clients, maintaining the confidentiality of staff login credentials, and reviewing uploaded files before relying on them for statutory filings or HMRC submissions. You must not upload unlawful, malicious, or infringing material.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">4. Data Protection & Security</h2>
              <p>
                Where FetchDocs processes personal data contained within client requests and uploaded files on behalf of your practice, the terms of our{' '}
                <Link href="/dpa" className="font-semibold text-emerald-700 underline">
                  UK GDPR Data Processing Addendum
                </Link>{' '}
                are incorporated into these Terms by reference.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">5. Availability & Limitation of Liability</h2>
              <p>
                We aim to maintain high availability and regular encrypted backups, though uninterrupted operation cannot be guaranteed. Nothing in these Terms excludes liability for death or personal injury caused by negligence, fraud, or any liability that cannot be excluded under English law. Subject to the foregoing, FetchDocs' aggregate liability arising out of or in connection with the service is limited to the total subscription fees paid by your practice in the 12 months preceding the claim.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">6. Governing Law</h2>
              <p>
                These Terms and any dispute or claim arising out of them are governed by and construed in accordance with the laws of <strong>England and Wales</strong>, and the courts of England and Wales shall have exclusive jurisdiction.
              </p>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-6 text-xs text-slate-500 sm:flex-row">
          <span>© 2026 FetchDocs. All rights reserved.</span>
          <div className="flex gap-6 font-medium text-slate-600">
            <Link href="/" className="hover:text-slate-900">Home</Link>
            <Link href="/privacy" className="hover:text-slate-900">Privacy Policy</Link>
            <Link href="/terms" className="text-slate-900 font-semibold">Terms of Service</Link>
            <Link href="/dpa" className="hover:text-slate-900">UK GDPR DPA</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
