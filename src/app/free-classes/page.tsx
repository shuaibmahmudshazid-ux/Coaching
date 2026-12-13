import React from 'react';
import type { Metadata } from 'next';
import { listCourses, listLessons } from '@/lib/db-service';
import { FreeTrialSection } from '@/components/home/FreeTrialSection';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Free Physics Classes & Trial Registration',
  description:
    "Watch all @Sakibsphysicsphere YouTube physics classes on গতি, পদার্থের অবস্থা ও চাপ, তরঙ্গ ও শব্দ, স্থির তড়িৎ, and কপিকল, and register for a live trial session.",
};

export default async function FreeClassesPage() {
  const [freeLessons, courses] = await Promise.all([
    listLessons({ freeOnly: true }),
    listCourses(false),
  ]);

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-aurora-dark border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
            @Sakibsphysicsphere Official Archive
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Free YouTube Physics Classes &amp; Chapter Playlists
          </h1>
          <p className="mt-2 max-w-3xl text-sm sm:text-base text-slate-300">
            <span className="font-bangla text-amber-300 font-semibold">
              মুখস্থ নয়, ফিজিক্স শিখো বুঝে।
            </span>{' '}
            — Browse all {freeLessons.length} classes from{' '}
            <span className="font-bangla">
              গতি, পদার্থের অবস্থা ও চাপ, তরঙ্গ ও শব্দ, স্থির তড়িৎ ও কপিকলের অঙ্ক
            </span>{' '}
            series.
          </p>
        </div>
      </section>

      <FreeTrialSection freeLessons={freeLessons} courses={courses} showAll />
    </div>
  );
}
