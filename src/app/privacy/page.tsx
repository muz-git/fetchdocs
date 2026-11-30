import Link from 'next/link'
import { Logo } from '@/components/Logo'

export const metadata = {
  title: 'Privacy Policy | FetchDocs',
  description: 'UK GDPR Privacy Notice for FetchDocs accounting practice users and client portal uploaders.',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link href="/" aria-label="FetchDocs Home">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-5 text-xs font-semibold text-slate-600">
            <Link href="/terms" className="hover:text-slate-900">Terms</Link>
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
            UK GDPR & Data Protection Act 2018
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated: 30 November 2026 · Contact: privacy@fetchdocs.co.uk
          </p>

          <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">1. Who We Are & Our Data Roles</h2>
              <p>
                FetchDocs (<strong>fetchdocs.co.uk</strong>) provides secure document collection software for UK accounting practices, bookkeepers, and tax advisers.
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Practice Account Data (Data Controller):</strong> When an accounting practice creates an account, manages team seats, or subscribes to a plan, FetchDocs acts as Data Controller for practice staff names, work email addresses, firm branding, and billing records.
                </li>
                <li>
                  <strong>Client Portal Records (Data Processor):</strong> When an accounting practice creates a document checklist and a client uploads bank statements, P60s, receipts, or tax records via a magic link, the accounting practice is the Data Controller and FetchDocs acts strictly as Data Processor under our{' '}
                  <Link href="/dpa" className="font-semibold text-emerald-700 underline">
                    Data Processing Addendum
                  </Link>.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">2. Information We Collect</h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Practice & Team Information:</strong> Firm name, practice branding assets, work email addresses, role permissions, and hashed authentication credentials.
                </li>
                <li>
                  <strong>Client Contact & Request Metadata:</strong> Client names, email addresses, requested checklist titles, due dates, and timestamped reminder/upload audit logs entered by your practice.
                </li>
                <li>
                  <strong>Uploaded Documents:</strong> Files uploaded by clients through encrypted magic-link portals, stored in private, tenant-isolated UK/EU storage buckets.
                </li>
                <li>
                  <strong>Billing Information:</strong> Subscription tier and Stripe customer identifiers. Card details are processed directly by Stripe and never touch FetchDocs servers.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">3. Lawful Bases Under UK GDPR</h2>
              <p>
                We process practice account data under <strong>Contractual Necessity</strong> (Article 6(1)(b)) to deliver the FetchDocs service, <strong>Legal Obligation</strong> (Article 6(1)(c)) for UK accounting and tax record-keeping, and <strong>Legitimate Interests</strong> (Article 6(1)(f)) to maintain platform security, prevent abuse, and generate audit trails.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">4. UK/EU Data Residency & Sub-Processors</h2>
              <p>
                Primary database records and encrypted client documents are hosted within UK/EU data centres. We engage vetted sub-processors under UK GDPR-compliant data processing terms:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li><strong>Supabase:</strong> Managed PostgreSQL database, authentication, and private encrypted file storage (EU/UK region).</li>
                <li><strong>Stripe:</strong> PCI-DSS Level 1 subscription billing and payment processing.</li>
                <li><strong>Resend:</strong> Transactional document request, reminder, and team invitation emails.</li>
                <li><strong>Vercel:</strong> Application hosting and edge network delivery.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">5. Data Retention & Deletion</h2>
              <p>
                Accounting practices control their client records and may delete requests, uploaded files, or client profiles at any time. Upon subscription cancellation or account closure, practice data and stored client files are scheduled for permanent deletion within 30 days unless retention is required by law.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">6. Your Rights & ICO Complaints</h2>
              <p>
                Under UK GDPR, individuals have rights of access, rectification, erasure, restriction, portability, and objection. Clients who uploaded documents through a practice portal should direct data subject requests to their accounting practice as Data Controller. Practice users may contact{' '}
                <a href="mailto:privacy@fetchdocs.co.uk" className="font-semibold text-emerald-700 underline">
                  privacy@fetchdocs.co.uk
                </a>{' '}
                at any time, and also have the right to lodge a complaint with the UK Information Commissioner's Office (ICO) at <strong>ico.org.uk</strong>.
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
            <Link href="/privacy" className="text-slate-900 font-semibold">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-900">Terms of Service</Link>
            <Link href="/dpa" className="hover:text-slate-900">UK GDPR DPA</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
