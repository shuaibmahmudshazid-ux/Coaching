import React from 'react';
import type { Metadata } from 'next';
import { listExams, listResults } from '@/lib/db-service';
import { ExamSystemSection } from '@/components/home/ExamSystemSection';
import { ExamArenaClient } from '@/components/exams/ExamArenaClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Exam System & Results Analytics',
  description:
    "Attempt Daily MCQ, Chapter-Wise, Weekly, Monthly, and Model Test Physics exams with instant chapter-level accuracy diagnostics.",
};

export default async function ExamsPage({
  searchParams,
}: {
  searchParams: Promise<{ attempt?: string }>;
}) {
  const { attempt } = await searchParams;
  const [exams, results] = await Promise.all([
    listExams(),
    listResults({ publishedOnly: true }),
  ]);

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-aurora-dark border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-electric-600/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300">
            Assessment &amp; Analytics
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Examination System &amp; Performance Results
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Attempt open sample Physics MCQ exams right now or sign in to access your enrolled
            batch assessments and historical analytics.
          </p>
        </div>
      </section>

      <ExamSystemSection exams={exams} results={results} />

      <ExamArenaClient
        exams={exams}
        initialResults={results}
        initialAttemptId={attempt}
      />
    </div>
  );
}
