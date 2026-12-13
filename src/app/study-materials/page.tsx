import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { FileText, Download, Lock, ArrowRight } from 'lucide-react';
import { listCourses, listStudyMaterials } from '@/lib/db-service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Physics Study Materials & Formula Sheets',
  description:
    "Download sample Physics formula sheets, CQ/MCQ banks, and chapter lecture notes at Sakib's Physicsphere.",
};

export default async function StudyMaterialsPage() {
  const [materials, courses] = await Promise.all([
    listStudyMaterials(),
    listCourses(false),
  ]);
  const courseMap = new Map(courses.map((c) => [c._id, c.title]));

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      <section className="bg-aurora-dark border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-electric-600/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-300">
            Academic Library
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold sm:text-4xl">
            Physics Study Materials &amp; Formula Guides
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Open-access sample sheets are available for all learners. Full chapter lecture notes
            and CQ/MCQ banks unlock inside your Student Portal upon course enrollment.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {materials.map((m) => (
            <div
              key={m._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-electric-50 px-2.5 py-1 font-bold text-electric-700">
                    {m.materialType}
                  </span>
                  <span className="text-slate-500 font-medium">
                    {courseMap.get(m.courseId) || 'Physics Program'}
                  </span>
                </div>
                <h2 className="mt-3 font-heading text-lg font-bold text-navy-900">
                  {m.title}
                </h2>
                <p className="mt-1 text-xs font-semibold text-amber-700">
                  {m.chapterTitle}
                </p>
                <p className="mt-2 text-sm text-slate-600">{m.description}</p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between">
                {m.isPublicSample ? (
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-4 py-2 text-xs font-bold text-white hover:bg-electric-700 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>Open Sample Sheet</span>
                  </a>
                ) : (
                  <Link
                    href="/portal"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-navy-900 hover:bg-slate-100 transition-colors"
                  >
                    <Lock className="h-3.5 w-3.5 text-amber-600" />
                    <span>Enrolled Students Only — Open Portal</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
                <FileText className="h-5 w-5 text-slate-300" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
