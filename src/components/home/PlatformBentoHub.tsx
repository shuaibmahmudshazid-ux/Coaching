import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BellRing,
  ClipboardCheck,
  ExternalLink,
  PlayCircle,
  Sparkles,
  Youtube,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { ExamRecord, LessonRecord, NoticeRecord } from '@/types';

const DEMO_ACCURACY = 86;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 36;

export function PlatformBentoHub({
  freeLessons,
  exams,
  notices,
}: {
  freeLessons: LessonRecord[];
  exams: ExamRecord[];
  notices: NoticeRecord[];
}) {
  const featuredLesson = freeLessons[0];
  const latestNotices = notices.slice(0, 2);
  const strokeDashoffset =
    CIRCLE_CIRCUMFERENCE - (DEMO_ACCURACY / 100) * CIRCLE_CIRCUMFERENCE;

  return (
    <section className="border-t border-slate-200/70 bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900/5 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy-900 ring-1 ring-navy-900/10">
              <Sparkles className="h-3.5 w-3.5 text-electric-600" />
              <span>Explore Physicsphere</span>
            </span>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Everything You Need in Dedicated Portals
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm text-slate-500">
            Jump straight into free YouTube lessons, live MCQ evaluations, official notices, or
            our concept-first philosophy.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-12">
          {/* Card 1: Free YouTube Classes (7 cols on lg) */}
          <div className="lg:col-span-7 flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-slate-50/70 p-6 shadow-card transition-all hover:border-electric-300 hover:shadow-card-hover">
            <div className="grid gap-5 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5">
                <Link
                  href="/free-classes"
                  className="group relative block aspect-video overflow-hidden rounded-2xl bg-navy-950 shadow-md"
                >
                  {featuredLesson ? (
                    <img
                      src={
                        featuredLesson.thumbnailUrl ||
                        `https://i.ytimg.com/vi/${featuredLesson.youtubeVideoId}/hqdefault.jpg`
                      }
                      alt={featuredLesson.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-aurora-dark text-white">
                      <Youtube className="h-10 w-10 text-red-500" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-navy-950/35 transition-colors group-hover:bg-navy-950/20" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-hover:scale-110">
                      <PlayCircle className="h-6 w-6 fill-current" />
                    </span>
                  </div>
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-navy-950/85 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                    {freeLessons.length} Free Video Classes
                  </span>
                </Link>
              </div>

              <div className="sm:col-span-7 space-y-2.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 ring-1 ring-red-200">
                  <Youtube className="h-3.5 w-3.5" />
                  <span>@Sakibsphysicsphere</span>
                </div>
                <h3 className="font-heading text-xl font-extrabold text-navy-900">
                  Free YouTube Video Library &amp; Trial Classes
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                  {featuredLesson
                    ? `Featured: ${featuredLesson.title} (${featuredLesson.durationLabel}). Watch playlist-organized SSC & HSC Physics classes free.`
                    : 'Watch playlist-organized SSC & HSC Physics trial classes and book your live session.'}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/free-classes"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-electric-600"
                  >
                    <span>Explore Free Classes</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href="https://www.youtube.com/@Sakibsphysicsphere"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                  >
                    <span>YouTube Channel</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Exam Arena & Accuracy Analytics (5 cols on lg) */}
          <div className="lg:col-span-5 flex flex-col justify-between overflow-hidden rounded-3xl bg-aurora-dark p-6 text-white shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-500/20 px-3 py-1 text-[11px] font-bold text-sky-300 ring-1 ring-sky-400/30">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  <span>Exam &amp; Results Arena</span>
                </span>
                <h3 className="font-heading text-xl font-extrabold">
                  7 Exam Formats &amp; Instant Diagnostics
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Daily MCQ, Chapter-Wise, Weekly, Monthly &amp; Model Tests with chapter accuracy
                  breakdowns.
                </p>
              </div>

              {/* Mini Circular Accuracy Visual */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="7"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={CIRCLE_CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="absolute text-center">
                  <p className="text-sm font-extrabold text-white">{DEMO_ACCURACY}%</p>
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-300">
                    Sample
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-white">
                  {exams.length} Active Tests
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-amber-300">
                  CQ + MCQ
                </span>
              </div>
              <Link
                href="/exams"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-navy-950 transition hover:bg-amber-400"
              >
                <span>Enter Exam Arena</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 3: Notice Board (6 cols on lg) */}
          <div className="lg:col-span-6 flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-50/70 p-6 shadow-card transition-all hover:border-electric-300 hover:shadow-card-hover">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800">
                  <BellRing className="h-3.5 w-3.5" />
                  <span>Notice Board</span>
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {notices.length} Announcements
                </span>
              </div>
              <h3 className="mt-3 font-heading text-lg font-extrabold text-navy-900">
                Latest Batch &amp; Exam Announcements
              </h3>

              <div className="mt-4 space-y-2.5">
                {latestNotices.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 text-xs text-slate-500">
                    No active notices right now. Check the full notice board for updates.
                  </p>
                ) : (
                  latestNotices.map((notice) => (
                    <div
                      key={notice._id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3"
                    >
                      <div className="min-w-0">
                        <span className="inline-block rounded-md bg-electric-50 px-2 py-0.5 text-[10px] font-bold text-electric-700">
                          {notice.category}
                        </span>
                        <p className="mt-1 truncate text-sm font-bold text-navy-900">
                          {notice.title}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium text-slate-500">
                        {formatDate(notice.publishedAt)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="mt-5 pt-2">
              <Link
                href="/notices"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-electric-600 hover:text-electric-700"
              >
                <span>Open Full Notice Board</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 4: Concept-First Philosophy & Reviews (6 cols on lg) */}
          <div className="lg:col-span-6 flex flex-col justify-between rounded-3xl border border-slate-200 bg-gradient-to-br from-electric-50/70 via-white to-amber-50/60 p-6 shadow-card transition-all hover:border-electric-300 hover:shadow-card-hover">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-100 px-3 py-1 text-[11px] font-bold text-electric-800">
                <Award className="h-3.5 w-3.5" />
                <span>Why Physicsphere &amp; Student Voices</span>
              </span>
              <h3 className="mt-3 font-heading text-lg font-extrabold text-navy-900">
                Concept-First Physics with Mahmudul Hasan Sakib
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Discover our 8 academic learning pillars—from visual derivations and CQ/MCQ drills
                to personal doubt-solving—and read verified student feedback.
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2.5">
                  <p className="font-heading text-sm font-extrabold text-navy-900">8+ Years</p>
                  <p className="text-[11px] text-slate-500">Teaching</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2.5">
                  <p className="font-heading text-sm font-extrabold text-navy-900">8 Pillars</p>
                  <p className="text-[11px] text-slate-500">Learning System</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2.5">
                  <p className="font-heading text-sm font-extrabold text-navy-900">CQ + MCQ</p>
                  <p className="text-[11px] text-slate-500">Full Analytics</p>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-electric-600 hover:text-electric-700"
              >
                <span>Explore Methodology &amp; Reviews</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
