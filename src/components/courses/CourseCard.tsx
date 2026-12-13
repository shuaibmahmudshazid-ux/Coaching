import React from 'react';
import Link from 'next/link';
import {
  Clock,
  PlaySquare,
  ClipboardCheck,
  CheckCircle2,
  ArrowRight,
  Info,
} from 'lucide-react';
import { PhysicsThumbnail } from '@/components/ui/PhysicsThumbnail';
import { formatBDT } from '@/lib/utils';
import type { CourseRecord } from '@/types';

export function CourseCard({ course }: { course: CourseRecord }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-electric-400/60 hover:shadow-elevated">
      {/* Course Thumbnail */}
      <PhysicsThumbnail
        slug={course.slug}
        category={course.category}
        deliveryMode={course.deliveryMode}
        thumbnailUrl={course.thumbnailUrl}
        className="h-44"
      />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Class / Batch Tag */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="rounded-lg bg-electric-50 px-2.5 py-1 font-bold text-electric-700 ring-1 ring-electric-600/15">
            {course.classLevel}
          </span>
          <span className="text-slate-500 font-medium">{course.batchName}</span>
        </div>

        {/* Title */}
        <h3 className="mt-3 font-heading text-lg font-extrabold text-navy-900 group-hover:text-electric-600 transition-colors leading-snug">
          <Link href={`/courses/${course.slug}`}>{course.title}</Link>
        </h3>

        <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {course.shortDescription}
        </p>

        {/* Key Metrics Row */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-slate-50/90 p-3 text-xs text-slate-700 border border-slate-200/70">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-electric-600 shrink-0" />
            <span className="truncate font-semibold">{course.duration}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <PlaySquare className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
            <span className="truncate font-semibold">{course.lectureCount} Lectures</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ClipboardCheck className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span className="truncate font-semibold">{course.examCount} Exams</span>
          </div>
        </div>

        {/* Highlights */}
        <ul className="mt-4 space-y-2 text-xs text-slate-600 flex-1">
          {course.highlights.slice(0, 3).map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Fee & Actions */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="flex items-baseline justify-between mb-3.5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                Course Fee
              </span>
              <span className="font-heading text-2xl font-extrabold text-navy-900">
                {formatBDT(course.fee)}
              </span>
            </div>
            {course.isSampleFee && (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 border border-amber-200/80"
                title="Editable demo fee managed from Admin Dashboard"
              >
                <Info className="h-3 w-3" />
                Sample Fee (Demo)
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href={`/courses/${course.slug}`}
              className="flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-navy-900 hover:border-navy-900 hover:bg-slate-50 transition-all"
            >
              Details
            </Link>
            <Link
              href={`/enroll?course=${course.slug}`}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-electric-600 to-indigo-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm hover:shadow-glow-blue hover:from-electric-500 hover:to-indigo-500 transition-all"
            >
              <span>Enroll Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
