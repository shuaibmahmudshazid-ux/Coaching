'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Play,
  Clock,
  CheckCircle2,
  X,
  Loader2,
  AlertCircle,
  Youtube,
  ExternalLink,
  ArrowRight,
  ListVideo,
} from 'lucide-react';
import type { CourseRecord, LessonRecord } from '@/types';
import { cn } from '@/lib/utils';

interface FreeTrialSectionProps {
  freeLessons: LessonRecord[];
  courses: CourseRecord[];
  showAll?: boolean;
}

const CHANNEL_URL = 'https://www.youtube.com/@Sakibsphysicsphere';
const OFFICIAL_PLAYLISTS = [
  {
    title: 'গাণিতিক পদার্থবিজ্ঞান ক্লাস (গতি)',
    href: 'https://www.youtube.com/playlist?list=PLFMdm7uyU7mI',
  },
  {
    title: 'পদার্থের অবস্থা ও চাপ',
    href: 'https://www.youtube.com/playlist?list=PLAlQh-6tnjp0',
  },
];

export function FreeTrialSection({
  freeLessons,
  courses,
  showAll = false,
}: FreeTrialSectionProps) {
  const [selectedTrack, setSelectedTrack] = useState<string>('All');
  const [activeLesson, setActiveLesson] = useState<LessonRecord | null>(null);
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [classLevel, setClassLevel] = useState('Class 9 / SSC');
  const [courseId, setCourseId] = useState(courses[1]?._id || courses[0]?._id || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successCode, setSuccessCode] = useState('');

  const tracks = useMemo(() => {
    const map = new Map<string, number>();
    for (const lesson of freeLessons) {
      const key = lesson.playlistTitle || lesson.chapterTitle || 'General Physics';
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [freeLessons]);

  const filteredLessons = useMemo(() => {
    if (selectedTrack === 'All') return freeLessons;
    return freeLessons.filter(
      (l) => (l.playlistTitle || l.chapterTitle || 'General Physics') === selectedTrack
    );
  }, [freeLessons, selectedTrack]);

  const displayedLessons = showAll ? filteredLessons : filteredLessons.slice(0, 6);

  async function handleTrialSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessCode('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'free_trial',
          studentName,
          phone,
          classLevel,
          courseId,
          academicBatch: 'Free Trial Session',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not submit trial registration.');
      } else {
        setSuccessCode(data.enrollment.trackingCode);
        setStudentName('');
        setPhone('');
      }
    } catch {
      setErrorMsg('Network error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="free-classes"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      {/* Header + Channel & Playlist Quick Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-800">
            <Youtube className="h-3.5 w-3.5" /> @Sakibsphysicsphere YouTube Classes
          </span>
          <h2 className="font-heading text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Chapter-Wise Free Physics Classes &amp; Playlists
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Organized directly from Mahmudul Hasan Sakib&apos;s official YouTube channel —{' '}
            <span className="font-bangla font-semibold text-navy-900">
              গতি, পদার্থের অবস্থা ও চাপ, তরঙ্গ ও শব্দ, স্থির তড়িৎ ও কপিকলের অঙ্ক।
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rose-700 transition-colors"
          >
            <Youtube className="h-4 w-4" />
            <span>Visit @Sakibsphysicsphere</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          {OFFICIAL_PLAYLISTS.map((pl) => (
            <a
              key={pl.href}
              href={pl.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 hover:border-electric-600 hover:text-electric-700 transition-colors"
            >
              <ListVideo className="h-3.5 w-3.5 text-electric-600" />
              <span className="font-bangla">{pl.title}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Playlist / Chapter Filter Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedTrack('All')}
          className={cn(
            'rounded-full px-4 py-2 text-xs font-bold border transition-all',
            selectedTrack === 'All'
              ? 'border-navy-900 bg-navy-900 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-electric-500'
          )}
        >
          All Classes ({freeLessons.length})
        </button>
        {tracks.map((tr) => (
          <button
            key={tr.name}
            type="button"
            onClick={() => setSelectedTrack(tr.name)}
            className={cn(
              'font-bangla rounded-full px-4 py-2 text-xs font-bold border transition-all',
              selectedTrack === tr.name
                ? 'border-electric-600 bg-electric-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-electric-500'
            )}
          >
            {tr.name} ({tr.count})
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Browse & Watch Channel Classes */}
        <div className="lg:col-span-8 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {displayedLessons.map((lesson) => {
              const thumbSrc =
                lesson.thumbnailUrl ||
                (lesson.youtubeVideoId
                  ? `https://i.ytimg.com/vi/${lesson.youtubeVideoId}/hqdefault.jpg`
                  : '');
              const watchHref = lesson.youtubeVideoId
                ? `https://www.youtube.com/watch?v=${lesson.youtubeVideoId}`
                : CHANNEL_URL;

              return (
                <article
                  key={lesson._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-electric-400 hover:shadow-card"
                >
                  {/* Thumbnail Header */}
                  <button
                    type="button"
                    onClick={() => setActiveLesson(lesson)}
                    className="relative aspect-video w-full overflow-hidden bg-navy-950 text-left"
                    aria-label={`Play ${lesson.title}`}
                  >
                    {thumbSrc && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumbSrc}
                        alt={lesson.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-navy-950/25 group-hover:bg-navy-950/15 transition-colors flex items-center justify-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600/95 text-white shadow-lg ring-4 ring-white/25 group-hover:scale-110 transition-transform">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 rounded-md bg-navy-950/85 px-2 py-0.5 font-mono-physics text-[11px] font-bold text-white">
                      {lesson.durationLabel || `${lesson.durationMinutes} min`}
                    </span>
                  </button>

                  {/* Body */}
                  <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bangla rounded-md bg-electric-50 px-2 py-0.5 font-semibold text-electric-700 truncate">
                          {lesson.chapterTitle}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-slate-500">
                          <Clock className="h-3 w-3" />{' '}
                          {lesson.durationLabel || `${lesson.durationMinutes}m`}
                        </span>
                      </div>
                      <h3 className="font-bangla mt-2 text-sm sm:text-base font-bold text-navy-900 line-clamp-2 leading-snug">
                        {lesson.title}
                      </h3>
                      <p className="font-bangla mt-1 text-xs text-slate-600 line-clamp-2">
                        {lesson.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => setActiveLesson(lesson)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-electric-600 transition-colors"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Watch Here</span>
                      </button>
                      <a
                        href={watchHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                      >
                        <Youtube className="h-3.5 w-3.5" />
                        <span>YouTube</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {!showAll && filteredLessons.length > 6 && (
            <div className="pt-2">
              <Link
                href="/free-classes"
                className="inline-flex items-center gap-2 rounded-xl border border-electric-600 bg-electric-50 px-5 py-3 text-sm font-bold text-electric-700 hover:bg-electric-600 hover:text-white transition-colors"
              >
                <span>
                  Browse All {freeLessons.length} Classes from @Sakibsphysicsphere
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>

                {/* Right: Trial Registration Form */}
        <div className="lg:col-span-4">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-elevated lg:sticky lg:top-24">
            <div className="bg-aurora-dark px-6 py-5 text-white border-b border-white/10">
              <span className="inline-block rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Free Live Orientation
              </span>
              <h3 className="mt-1.5 font-heading text-xl font-extrabold text-white">
                Register for a Free Trial Class
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Submit your details to reserve a seat in our upcoming trial physics clinic.
              </p>
            </div>
            <div className="p-6">

            {errorMsg && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successCode && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800 space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Trial Registration Confirmed!</span>
                </div>
                <p>
                  Your trial request has been saved. Reference ID:{' '}
                  <span className="font-mono-physics font-bold">{successCode}</span>
                </p>
              </div>
            )}

            <form onSubmit={handleTrialSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Student Name *
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Rafiqul Islam"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Phone Number (Bangladesh) *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Class / Academic Level *
                </label>
                <select
                  value={classLevel}
                  onChange={(e) => setClassLevel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                >
                  <option>Class 7</option>
                  <option>Class 8</option>
                  <option>Class 9 / SSC</option>
                  <option>Class 10 / SSC</option>
                  <option>HSC 1st Year</option>
                  <option>HSC 2nd Year</option>
                  <option>Admission Candidate</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Preferred Trial Program
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
                >
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-5 py-3 text-sm font-bold text-navy-950 shadow-sm hover:shadow-glow-amber hover:-translate-y-0.5 disabled:opacity-60 transition-all"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? 'Submitting...' : 'Register for Free Trial Class'}</span>
              </button>
            </form>
            </div>
          </div>
        </div>
      </div>

      {/* Video Player Modal */}
      {activeLesson && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <span className="font-bangla text-xs font-semibold text-electric-600">
                  {activeLesson.playlistTitle || activeLesson.chapterTitle}
                </span>
                <h4 className="font-bangla text-base font-bold text-navy-900">
                  {activeLesson.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveLesson(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close video modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <iframe
                src={activeLesson.videoUrl}
                title={activeLesson.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs text-slate-600 bg-slate-50">
              <span>
                Instructor: <strong>{activeLesson.instructorName}</strong> • Duration:{' '}
                <strong>
                  {activeLesson.durationLabel || `${activeLesson.durationMinutes} minutes`}
                </strong>
              </span>
              {activeLesson.youtubeVideoId && (
                <a
                  href={`https://www.youtube.com/watch?v=${activeLesson.youtubeVideoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-rose-600 hover:underline"
                >
                  <Youtube className="h-4 w-4" />
                  <span>Open on YouTube</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
