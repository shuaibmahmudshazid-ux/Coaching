import React from 'react';
import type { Metadata } from 'next';
import { listBatches, listCourses } from '@/lib/db-service';
import { EnrollmentForm } from '@/components/enrollment/EnrollmentForm';
import { CheckCircle2, ClipboardCheck, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Online Course Enrollment',
  description:
    "Submit your admission request for Sakib's Physicsphere SSC, HSC, Model Test, or Admission Physics programs.",
};

export default async function EnrollPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const { course } = await searchParams;
  const [courses, batches] = await Promise.all([
    listCourses(false),
    listBatches(),
  ]);

  return (
    <div className="bg-slate-50 py-12 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-block rounded-full bg-electric-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-electric-700">
              Admission Desk
            </span>
            <h1 className="font-heading text-3xl font-extrabold text-navy-900">
              Enroll at Sakib&apos;s Physicsphere
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Complete the admission request form with accurate student and guardian contact
              information. Once reviewed and approved by an administrator, your Student Portal
              unlocks full lectures, study sheets, and course exams.
            </p>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <h2 className="font-heading text-sm font-bold text-navy-900 uppercase tracking-wider">
                Enrollment Workflow
              </h2>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Submit your course &amp; batch selection online to receive a tracking code.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" />
                  <span>Academic Admin verifies your request inside the Admin Dashboard.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ClipboardCheck className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>Log in with your phone/email to access unlocked lectures and exams.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnrollmentForm
              courses={courses}
              batches={batches}
              defaultCourseId={course}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
