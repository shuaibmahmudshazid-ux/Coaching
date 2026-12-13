import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FileCheck2 } from 'lucide-react';
import { getSiteSettings } from '@/lib/db-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    "Academic enrollment, Student Portal access, intellectual property, and examination terms for Sakib's Physicsphere.",
};

export default async function TermsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      <section className="bg-aurora-dark border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>Academic Policies</span>
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Guidelines governing course admissions, Student Portal usage, and assessments.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card space-y-6 text-sm text-slate-600 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              1. Course Enrollment &amp; Batch Confirmation
            </h2>
            <p>
              Submitting an online enrollment form creates a pending admission request identified
              by a unique tracking code. Course seats, class schedules, and confirmed program fees
              become active upon administrative review and approval inside our Academic Control
              Center.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              2. Student Portal License
            </h2>
            <p>
              Access to enrolled course lectures, recorded review sessions, downloadable formula
              sheets, and batch-restricted exams inside the Sakib&apos;s Physicsphere Student
              Portal is granted exclusively to the individual registered student. Account sharing
              is prohibited and may result in suspension of portal access.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              3. Intellectual Property Protection
            </h2>
            <p>
              All chapter lecture sheets, CQ/MCQ question banks, recorded explanations, diagrams,
              and curriculum notes provided on Sakib&apos;s Physicsphere remain the intellectual
              property of Sakib&apos;s Physicsphere. Unauthorized commercial redistribution or
              re-uploading of paid batch materials is strictly prohibited.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              4. Examination &amp; Assessment Conduct
            </h2>
            <p>
              Students are expected to attempt Daily MCQ, Chapter-Wise, Weekly, Monthly, and Model
              Test assessments honestly so that chapter accuracy diagnostics reflect genuine
              learning progress. Verified achievement honors published on our website reflect
              documented academic milestones reviewed by administration.
            </p>
          </section>

          <section className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              5. Updates &amp; Inquiries
            </h2>
            <p>
              Academic routines, exam windows, and course structures may be adjusted prior to
              batch commencement with advance notice on the{' '}
              <Link href="/notices" className="font-bold text-electric-600 hover:underline">
                Notice Board
              </Link>
              . Questions regarding these terms may be directed to{' '}
              <span className="font-semibold text-navy-900">{settings.supportEmail}</span> ({' '}
              <span className="font-semibold text-navy-900">{settings.campusAddress}</span>).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
