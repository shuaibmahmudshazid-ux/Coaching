import React from 'react';
import type { Metadata } from 'next';
import { listNotices } from '@/lib/db-service';
import { NoticeBoardSection } from '@/components/home/NoticeBoardSection';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Notice Board & Announcements',
  description:
    "Stay updated with Sakib's Physicsphere batch admissions, exam schedules, class routine changes, and important academic notices.",
};

export default async function NoticesPage() {
  const notices = await listNotices(false);

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-aurora-dark border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            Official Announcements
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Notice Board &amp; Academic Updates
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            New batch launches, weekly exam dates, holiday adjustments, and special seminar
            announcements for SSC, HSC, and Admission batches.
          </p>
        </div>
      </section>

      <NoticeBoardSection notices={notices} />
    </div>
  );
}
