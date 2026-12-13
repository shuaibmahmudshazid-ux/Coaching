import React from 'react';
import type { Metadata } from 'next';
import { listCourses } from '@/lib/db-service';
import { AcademicPrograms } from '@/components/home/AcademicPrograms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All Academic Physics Courses',
  description:
    "Explore Class 7–8 Foundation, Class 9–10 Academic, SSC Complete Prep, HSC 1st & 2nd Paper, Model Tests, and Admission Physics programs at Sakib's Physicsphere.",
};

export default async function CoursesPage() {
  const courses = await listCourses(false);

  return (
    <div className="bg-slate-50 min-h-screen">
      <section className="bg-aurora-dark border-b border-white/10 py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-electric-600/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300">
            Academic Catalog
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Sakib&apos;s Physicsphere Course Directory
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Choose from structured academic tracks built for Bangladeshi NCTB SSC, HSC, and
            University Admission success.
          </p>
        </div>
      </section>

      <AcademicPrograms courses={courses} />
    </div>
  );
}
