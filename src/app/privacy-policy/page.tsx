import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { getSiteSettings } from '@/lib/db-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    "How Sakib's Physicsphere collects, protects, and uses student and guardian data across admissions, exams, and the Student Portal.",
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      <section className="bg-aurora-dark border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-600/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Legal &amp; Data Protection</span>
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Sakib&apos;s Physicsphere — Academic Coaching &amp; Student Portal Privacy Commitment
          </p>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card space-y-6 text-sm text-slate-600 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              1. Information We Collect
            </h2>
            <p>
              When you register for a Student Portal account, submit a course enrollment or free
              trial request, attempt online Physics examinations, or message our Support Desk,
              Sakib&apos;s Physicsphere collects the information you voluntarily provide: student
              full name, mobile phone number, email address, current academic class/batch, school
              or college name, guardian phone number, and assessment performance metrics.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              2. How Student Data Is Used
            </h2>
            <p>
              Collected information is used strictly for batch coordination, guardian progress
              updates, verifying admission requests, unlocking enrolled course lectures and PDF
              lecture sheets inside the Student Portal, and publishing chapter-level accuracy
              analytics. We never sell or rent student or guardian contact information to
              third-party advertisers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              3. Account &amp; Session Security
            </h2>
            <p>
              Student and administrator passwords are stored exclusively as salted cryptographic
              bcrypt hashes. Portal sessions are authenticated via signed HTTP-only cookies with
              SameSite protection to safeguard unauthorized access to personal exam results and
              academic records.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              4. Third-Party Media &amp; Educational Services
            </h2>
            <p>
              Publicly accessible Physics video lessons may be embedded or linked via YouTube (
              <span className="font-semibold text-navy-900">@Sakibsphysicsphere</span>), and
              uploaded course thumbnails or study sheets may be delivered through Cloudinary CDN.
              Interacting with external links is governed by the respective service&apos;s privacy
              terms.
            </p>
          </section>

          <section className="space-y-2 border-t border-slate-100 pt-5">
            <h2 className="font-heading text-lg font-bold text-navy-900">
              5. Contact &amp; Data Correction Requests
            </h2>
            <p>
              Students or guardians may request profile updates, enrollment corrections, or account
              removal by contacting our Academic Support Desk at{' '}
              <span className="font-semibold text-navy-900">{settings.supportEmail}</span>, calling{' '}
              <span className="font-semibold text-navy-900">{settings.helplinePhone}</span>, or
              submitting an inquiry through the{' '}
              <Link href="/contact" className="font-bold text-electric-600 hover:underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
