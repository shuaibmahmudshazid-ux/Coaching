import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  Clock,
  PlaySquare,
  ClipboardCheck,
  CheckCircle2,
  CalendarDays,
  FileText,
  GraduationCap,
  ArrowLeft,
  Info,
  Lock,
  Youtube,
  Play,
} from 'lucide-react';
import {
  getCourseBySlugOrId,
  listBatches,
  listCourses,
  listExams,
  listLessons,
  listStudyMaterials,
} from '@/lib/db-service';
import { formatBDT } from '@/lib/utils';
import { PhysicsThumbnail } from '@/components/ui/PhysicsThumbnail';
import {
  FaqAccordion,
  SyllabusAccordion,
} from '@/components/courses/CourseDetailsClient';
import { EnrollmentForm } from '@/components/enrollment/EnrollmentForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlugOrId(slug);
  if (!course) {
    return { title: 'Course Not Found' };
  }
  return {
    title: course.title,
    description: course.shortDescription,
  };
}

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseBySlugOrId(slug);
  if (!course) {
    notFound();
  }

  const [allCourses, batches, materials, exams, courseLessons] = await Promise.all([
    listCourses(false),
    listBatches(course._id),
    listStudyMaterials({ courseId: course._id }),
    listExams(course._id),
    listLessons({ courseId: course._id }),
  ]);

  return (
    <div className="bg-slate-50 pb-16">
      {/* Top Banner Header */}
      <section className="bg-aurora-dark border-b border-white/10 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-white mb-5"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Courses</span>
          </Link>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-electric-600/30 px-3 py-1 text-xs font-bold text-sky-200 border border-electric-400/30">
                  {course.category}
                </span>
                <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
                  {course.classLevel} • {course.batchName}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
                  {course.deliveryMode} Mode
                </span>
              </div>

              <h1 className="font-heading text-3xl font-extrabold sm:text-4xl">
                {course.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
                {course.overview}
              </p>

              <div className="flex flex-wrap gap-6 pt-2 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-400" />
                  <span>Duration: <strong>{course.duration}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <PlaySquare className="h-4 w-4 text-sky-400" />
                  <span><strong>{course.lectureCount}</strong> Lectures</span>
                </div>
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-emerald-400" />
                  <span><strong>{course.examCount}</strong> Practice &amp; Live Exams</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-navy-900 shadow-2xl">
                <PhysicsThumbnail
                  slug={course.slug}
                  category={course.category}
                  deliveryMode={course.deliveryMode}
                  thumbnailUrl={course.thumbnailUrl}
                  className="h-36"
                />
                <div className="p-5 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-slate-400 block">Program Fee</span>
                      <span className="font-heading text-2xl font-extrabold text-white">
                        {formatBDT(course.fee)}
                      </span>
                    </div>
                    {course.isSampleFee && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                        <Info className="h-3 w-3" /> Sample Fee (Demo)
                      </span>
                    )}
                  </div>
                  <a
                    href="#enroll-section"
                    className="block w-full rounded-xl bg-amber-500 py-3 text-center text-sm font-bold text-navy-950 hover:bg-amber-400 transition-colors"
                  >
                    Enroll in This Program
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="mx-auto mt-10 grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Details Column */}
        <div className="lg:col-span-7 space-y-10">
          {/* Learning Outcomes */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="font-heading text-xl font-extrabold text-navy-900">
              Learning Outcomes
            </h2>
            <ul className="mt-4 space-y-2.5">
              {course.learningOutcomes.map((outcome, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Chapter-wise Syllabus */}
          <section>
            <h2 className="font-heading text-xl font-extrabold text-navy-900 mb-4">
              Chapter-Wise Syllabus
            </h2>
            <SyllabusAccordion syllabus={course.syllabus} />
          </section>

          {/* Class Routine */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-navy-900">
              <CalendarDays className="h-5 w-5 text-electric-600" />
              <span>Class Routine &amp; Batch Schedule</span>
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Day</th>
                    <th className="py-2.5 pr-4">Time</th>
                    <th className="py-2.5 pr-4">Activity</th>
                    <th className="py-2.5">Batch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {course.routine.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-3 pr-4 font-semibold text-navy-900">{row.day}</td>
                      <td className="py-3 pr-4 text-slate-600">{row.time}</td>
                      <td className="py-3 pr-4 text-slate-700">{row.activity}</td>
                      <td className="py-3">
                        <span className="rounded-md bg-electric-50 px-2 py-0.5 text-xs font-semibold text-electric-700">
                          {row.batchType}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Teacher Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-navy-900">
              <GraduationCap className="h-5 w-5 text-electric-600" />
              <span>Course Instructor</span>
            </h2>
            <div className="mt-4 flex flex-col sm:flex-row gap-4 sm:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-900 to-electric-600 font-heading text-xl font-extrabold text-white">
                MS
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-navy-900">
                  {course.teacher.name}
                </h3>
                <p className="text-xs font-semibold text-electric-600">
                  {course.teacher.designation} • {course.teacher.qualifications}
                </p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {course.teacher.bio}
                </p>
              </div>
            </div>
          </section>

          {/* Course Video Lectures (YouTube Series) */}
          {courseLessons.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-heading text-xl font-extrabold text-navy-900">
                  <Youtube className="h-5 w-5 text-rose-600" />
                  <span>Course Video Lectures (@Sakibsphysicsphere)</span>
                </h2>
                <Link
                  href="/free-classes"
                  className="text-xs font-bold text-electric-600 hover:underline"
                >
                  Open Full Video Library →
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {courseLessons.map((lesson) => {
                  const thumb =
                    lesson.thumbnailUrl ||
                    (lesson.youtubeVideoId
                      ? `https://i.ytimg.com/vi/${lesson.youtubeVideoId}/hqdefault.jpg`
                      : '');
                  const watchUrl = lesson.youtubeVideoId
                    ? `https://www.youtube.com/watch?v=${lesson.youtubeVideoId}`
                    : 'https://www.youtube.com/@Sakibsphysicsphere';
                  return (
                    <a
                      key={lesson._id}
                      href={watchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition-all hover:border-electric-400 hover:bg-white hover:shadow-sm"
                    >
                      {thumb && (
                        <div className="relative aspect-video bg-navy-950 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumb}
                            alt={lesson.title}
                            loading="lazy"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-navy-950/20 flex items-center justify-center">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-600/90 text-white shadow">
                              <Play className="h-4 w-4 fill-current ml-0.5" />
                            </span>
                          </div>
                          <span className="absolute bottom-2 right-2 rounded bg-navy-950/85 px-1.5 py-0.5 font-mono-physics text-[10px] font-bold text-white">
                            {lesson.durationLabel || `${lesson.durationMinutes}m`}
                          </span>
                        </div>
                      )}
                      <div className="p-3.5 space-y-1">
                        <span className="font-bangla text-[11px] font-semibold text-electric-700">
                          {lesson.chapterTitle}
                        </span>
                        <h3 className="font-bangla text-sm font-bold text-navy-900 line-clamp-2 group-hover:text-electric-600">
                          {lesson.title}
                        </h3>
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {/* Study Materials & Practice Exams Preview */}
          <div className="grid gap-6 sm:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <h3 className="flex items-center gap-2 font-heading text-base font-bold text-navy-900">
                <FileText className="h-4 w-4 text-electric-600" />
                <span>Available Study Materials</span>
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs">
                {materials.length === 0 ? (
                  <li className="text-slate-500">
                    Chapter lecture sheets &amp; formula guides unlock upon enrollment.
                  </li>
                ) : (
                  materials.map((m) => (
                    <li
                      key={m._id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2.5 border border-slate-100"
                    >
                      <span className="font-medium text-navy-900">{m.title}</span>
                      {m.isPublicSample ? (
                        <a
                          href={m.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 font-bold text-electric-600 hover:underline"
                        >
                          Sample
                        </a>
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      )}
                    </li>
                  ))
                )}
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <h3 className="flex items-center gap-2 font-heading text-base font-bold text-navy-900">
                <ClipboardCheck className="h-4 w-4 text-amber-600" />
                <span>Practice Exams</span>
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs">
                {exams.length === 0 ? (
                  <li className="text-slate-500">
                    Daily MCQ &amp; weekly evaluations unlock inside the Student Portal.
                  </li>
                ) : (
                  exams.map((ex) => (
                    <li
                      key={ex._id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2.5 border border-slate-100"
                    >
                      <div>
                        <p className="font-medium text-navy-900">{ex.title}</p>
                        <p className="text-slate-500">
                          {ex.examType} • {ex.totalMarks} Marks
                        </p>
                      </div>
                      <Link
                        href={`/exams?attempt=${ex._id}`}
                        className="shrink-0 font-bold text-electric-600 hover:underline"
                      >
                        Open
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </section>
          </div>

          {/* FAQs */}
          {course.faqs.length > 0 && (
            <section>
              <h2 className="font-heading text-xl font-extrabold text-navy-900 mb-4">
                Frequently Asked Questions
              </h2>
              <FaqAccordion faqs={course.faqs} />
            </section>
          )}
        </div>

        {/* Right Sticky Enrollment Form */}
        <div id="enroll-section" className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <EnrollmentForm
              courses={allCourses}
              batches={batches}
              defaultCourseId={course._id}
              compact
            />
          </div>
        </div>
      </div>
    </div>
  );
}
