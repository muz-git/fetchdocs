import Link from 'next/link'
import { Logo } from '@/components/Logo'

export const metadata = {
  title: 'UK GDPR Data Processing Addendum (DPA) | FetchDocs',
  description: 'Article 28 UK GDPR Data Processing Addendum for accounting practices using FetchDocs.',
}

export default function DpaPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link href="/" aria-label="FetchDocs Home">
            <Logo size="sm" />
          </Link>
          <div className="flex items-center gap-5 text-xs font-semibold text-slate-600">
            <Link href="/privacy" className="hover:text-slate-900">Privacy</Link>
            <Link href="/terms" className="hover:text-slate-900">Terms</Link>
            <Link href="/login" className="rounded-lg bg-slate-900 px-3.5 py-2 text-white hover:bg-slate-800">
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            UK GDPR Article 28 Compliance
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Data Processing Addendum (DPA)
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Effective Date: 30 November 2026 · Incorporated into the FetchDocs Terms of Service
          </p>

          <div className="mt-8 space-y-6 text-sm leading-7 text-slate-700">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">1. Roles & Scope of Processing</h2>
              <p>
                This Data Processing Addendum (“DPA”) forms part of the Terms of Service between the subscribing accounting practice (“Controller”) and FetchDocs (“Processor”) pursuant to Article 28 of the UK General Data Protection Regulation (“UK GDPR”) and the Data Protection Act 2018.
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li><strong>Subject Matter & Purpose:</strong> Secure collection, storage, review, and export of client tax, bookkeeping, and financial verification documents requested by the Controller.</li>
                <li><strong>Duration:</strong> For the duration of the Controller's active subscription plus up to 30 days following termination for secure deletion.</li>
                <li><strong>Categories of Data Subjects:</strong> Clients, directors, sole traders, employees, and authorised representatives of the Controller's clients.</li>
                <li><strong>Types of Personal Data:</strong> Names, email addresses, bank statements, P60/P45/P11D forms, tax returns, invoices, receipts, and identification or payroll records uploaded by data subjects.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">2. Processor Obligations</h2>
              <p>FetchDocs shall:</p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>Process Personal Data only on documented instructions from the Controller (including via configuration of checklists, reminders, and exports within the application).</li>
                <li>Ensure all personnel authorised to process Personal Data are bound by strict contractual or statutory confidentiality obligations.</li>
                <li>Assist the Controller in responding to Data Subject Rights requests (access, rectification, erasure, portability) and DPIAs where reasonably required.</li>
                <li>Notify the Controller without undue delay (and within 48 hours of confirmation) upon becoming aware of a Personal Data Breach affecting Controller data.</li>
                <li>Delete or return all Personal Data within 30 days of subscription termination unless retention is required by UK law.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">3. Technical & Organisational Security Measures</h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li><strong>Encryption in Transit & at Rest:</strong> All portal and dashboard traffic is encrypted using TLS 1.3; stored documents and database volumes are encrypted at rest using AES-256.</li>
                <li><strong>Tenant Isolation (Row-Level Security):</strong> Strict organisation-level access policies isolate every accounting practice's clients, requests, and storage paths.</li>
                <li><strong>Cryptographic Magic Links:</strong> Client upload portals use 256-bit cryptographically random tokens stored exclusively as SHA-256 hashes with automatic 30-day expiration.</li>
                <li><strong>Time-Limited Signed Downloads:</strong> Practice file previews and downloads use short-lived signed URLs rather than public object URLs.</li>
                <li><strong>Audit Logging:</strong> Initial dispatches, automated/manual chase reminders, and document upload timestamps are recorded per request.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900">4. Authorised Sub-Processors</h2>
              <p>
                The Controller provides general authorisation for FetchDocs to engage the following sub-processors, each bound by written data protection obligations equivalent to this DPA:
              </p>
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700">
                    <tr>
                      <th className="px-4 py-2.5">Sub-Processor</th>
                      <th className="px-4 py-2.5">Service Provided</th>
                      <th className="px-4 py-2.5">Hosting / Processing Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-600">
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">Supabase</td>
                      <td className="px-4 py-2.5">Database, Authentication & Encrypted File Storage</td>
                      <td className="px-4 py-2.5">EU / UK Region</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">Resend</td>
                      <td className="px-4 py-2.5">Transactional Request & Reminder Email Delivery</td>
                      <td className="px-4 py-2.5">EU / US (UK IDTA / SCCs)</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">Vercel</td>
                      <td className="px-4 py-2.5">Application Hosting & Edge Delivery</td>
                      <td className="px-4 py-2.5">UK / EU Edge Network</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">Stripe</td>
                      <td className="px-4 py-2.5">Practice Subscription Billing (Controller metadata only)</td>
                      <td className="px-4 py-2.5">UK / EU / US (UK IDTA / SCCs)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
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
            <Link href="/terms" className="hover:text-slate-900">Terms of Service</Link>
            <Link href="/dpa" className="text-slate-900 font-semibold">UK GDPR DPA</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
