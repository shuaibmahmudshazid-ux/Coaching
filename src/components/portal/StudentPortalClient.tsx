'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CalendarDays,
  PlaySquare,
  FileText,
  ClipboardCheck,
  Award,
  BarChart3,
  Bell,
  Settings,
  Lock,
  Play,
  Download,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import type {
  BatchRecord,
  CourseRecord,
  EnrollmentRecord,
  ExamRecord,
  LessonRecord,
  NoticeRecord,
  ResultRecord,
  StudentRecord,
  StudyMaterialRecord,
} from '@/types';
import { cn, formatDate } from '@/lib/utils';

type PortalTab =
  | 'courses'
  | 'classes'
  | 'lectures'
  | 'materials'
  | 'exams'
  | 'results'
  | 'analysis'
  | 'notices'
  | 'profile';

interface PortalPayload {
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  student: StudentRecord | null;
  myCourses: CourseRecord[];
  myBatches: BatchRecord[];
  myEnrollments: EnrollmentRecord[];
  myLessons: LessonRecord[];
  myMaterials: StudyMaterialRecord[];
  myExams: ExamRecord[];
  myResults: ResultRecord[];
  notices: NoticeRecord[];
  allCourses: CourseRecord[];
}

const TABS: { id: PortalTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'courses', label: 'My Courses', Icon: BookOpen },
  { id: 'classes', label: 'My Classes', Icon: CalendarDays },
  { id: 'lectures', label: 'Recorded Lectures', Icon: PlaySquare },
  { id: 'materials', label: 'Study Materials', Icon: FileText },
  { id: 'exams', label: 'Exam Dashboard', Icon: ClipboardCheck },
  { id: 'results', label: 'My Results', Icon: Award },
  { id: 'analysis', label: 'Performance Analysis', Icon: BarChart3 },
  { id: 'notices', label: 'Notices', Icon: Bell },
  { id: 'profile', label: 'Profile Settings', Icon: Settings },
];

export function StudentPortalClient({ initialData }: { initialData: PortalPayload }) {
  const [data, setData] = useState<PortalPayload>(initialData);
  const [activeTab, setActiveTab] = useState<PortalTab>('courses');
  const [selectedLesson, setSelectedLesson] = useState<LessonRecord | null>(
    initialData.myLessons[0] ?? null
  );
  const [lessonTrack, setLessonTrack] = useState<string>('All');

  // Profile form state
  const [name, setName] = useState(initialData.user.name);
  const [classLevel, setClassLevel] = useState(
    initialData.student?.classLevel || 'HSC 1st Year'
  );
  const [institution, setInstitution] = useState(
    initialData.student?.institution || ''
  );
  const [guardianPhone, setGuardianPhone] = useState(
    initialData.student?.guardianPhone || ''
  );
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const enrolledIds = new Set(data.myCourses.map((c) => c._id));
  const lockedCourses = data.allCourses.filter((c) => !enrolledIds.has(c._id));

  // Aggregate Performance Analysis across all taken exams
  const totalMarks = data.myResults.reduce((acc, r) => acc + r.totalMarks, 0);
  const obtainedMarks = data.myResults.reduce((acc, r) => acc + r.obtainedMarks, 0);
  const totalCorrect = data.myResults.reduce((acc, r) => acc + r.correctAnswers, 0);
  const totalIncorrect = data.myResults.reduce((acc, r) => acc + r.incorrectAnswers, 0);
  const overallAccuracy =
    totalMarks > 0 ? Math.round((obtainedMarks / totalMarks) * 100) : 0;

  const chapterAggregation = new Map<string, { total: number; obtained: number }>();
  for (const r of data.myResults) {
    for (const cp of r.chapterPerformance) {
      const prev = chapterAggregation.get(cp.chapter) ?? { total: 0, obtained: 0 };
      chapterAggregation.set(cp.chapter, {
        total: prev.total + cp.total,
        obtained: prev.obtained + cp.obtained,
      });
    }
  }
  const aggregatedChapters = Array.from(chapterAggregation.entries()).map(
    ([chapter, stats]) => ({
      chapter,
      total: stats.total,
      obtained: stats.obtained,
      accuracy: stats.total > 0 ? Math.round((stats.obtained / stats.total) * 100) : 0,
    })
  );

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          classLevel,
          institution,
          guardianPhone,
          newPassword: newPassword || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setProfileMsg(json.error || 'Could not update profile.');
      } else {
        setProfileMsg('Profile settings saved successfully.');
        setNewPassword('');
        setData((prev) => ({
          ...prev,
          user: { ...prev.user, name },
        }));
      }
    } catch {
      setProfileMsg('Network error while saving profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Top Student Banner */}
      <section className="bg-navy-950 py-8 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <span className="inline-block rounded-full bg-electric-600/25 px-3 py-1 text-xs font-bold text-sky-300">
              Student Portal • {data.student?.studentCode || 'REGISTERED STUDENT'}
            </span>
            <h1 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
              Welcome, {data.user.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              {data.student?.classLevel} • {data.student?.institution || 'Sakib’s Physicsphere'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="rounded-xl bg-white/10 px-4 py-2.5 border border-white/10">
              <span className="text-slate-300 block">Enrolled Courses</span>
              <strong className="font-heading text-lg text-white">
                {data.myCourses.length}
              </strong>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 border border-white/10">
              <span className="text-slate-300 block">Exams Taken</span>
              <strong className="font-heading text-lg text-amber-300">
                {data.myResults.length}
              </strong>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 border border-white/10">
              <span className="text-slate-300 block">Avg Accuracy</span>
              <strong className="font-heading text-lg text-emerald-300">
                {overallAccuracy}%
              </strong>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-card">
            <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
              {TABS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold transition-colors',
                    activeTab === id
                      ? 'bg-electric-600 text-white shadow-sm'
                      : 'text-ink-700 hover:bg-slate-100'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* 1. MY COURSES */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                <h2 className="font-heading text-xl font-extrabold text-navy-900">
                  My Enrolled Courses ({data.myCourses.length})
                </h2>
                {data.myCourses.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                    You do not have any approved courses yet.{' '}
                    <Link href="/enroll" className="font-bold text-electric-600 hover:underline">
                      Submit an enrollment request
                    </Link>{' '}
                    and wait for admin approval.
                  </div>
                ) : (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {data.myCourses.map((c) => (
                      <div
                        key={c._id}
                        className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                            Active Access
                          </span>
                          <span className="text-slate-500">{c.duration}</span>
                        </div>
                        <h3 className="font-heading text-base font-bold text-navy-900">
                          {c.title}
                        </h3>
                        <p className="text-xs text-slate-600">{c.batchName}</p>
                        <div className="flex gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setActiveTab('lectures')}
                            className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Lectures
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('materials')}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-navy-900"
                          >
                            Materials
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pending / Past Enrollment Requests */}
              {data.myEnrollments.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <h3 className="font-heading text-base font-bold text-navy-900 mb-3">
                    My Enrollment Requests
                  </h3>
                  <div className="divide-y divide-slate-100 text-sm">
                    {data.myEnrollments.map((enr) => (
                      <div
                        key={enr._id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                      >
                        <div>
                          <p className="font-semibold text-navy-900">{enr.courseTitle}</p>
                          <p className="text-xs text-slate-500">
                            Ref: {enr.trackingCode} • {formatDate(enr.createdAt)}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-xs font-bold capitalize',
                            enr.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : enr.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                          )}
                        >
                          {enr.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Locked Courses */}
              {lockedCourses.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <h3 className="flex items-center gap-2 font-heading text-base font-bold text-navy-900 mb-3">
                    <Lock className="h-4 w-4 text-slate-400" />
                    <span>Other Programs (Enrollment Required)</span>
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {lockedCourses.slice(0, 4).map((c) => (
                      <div
                        key={c._id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-navy-900">{c.title}</p>
                          <p className="text-slate-500">{c.classLevel}</p>
                        </div>
                        <Link
                          href={`/enroll?course=${c.slug}`}
                          className="shrink-0 rounded-lg bg-electric-600 px-3 py-1.5 font-bold text-white"
                        >
                          Enroll
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. MY CLASSES */}
          {activeTab === 'classes' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-5">
              <h2 className="font-heading text-xl font-extrabold text-navy-900">
                My Class Routine &amp; Active Batches
              </h2>
              {data.myCourses.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Enroll in a course to view your batch class schedule.
                </p>
              ) : (
                <div className="space-y-6">
                  {data.myBatches.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {data.myBatches.map((b) => (
                        <div
                          key={b._id}
                          className="rounded-xl border border-electric-200 bg-electric-50/50 p-4 text-sm"
                        >
                          <span className="text-xs font-bold text-electric-700">{b.code}</span>
                          <p className="font-bold text-navy-900 mt-1">{b.name}</p>
                          <p className="text-xs text-slate-600 mt-1">
                            {b.scheduleDays} • {b.timeSlot} ({b.mode})
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  {data.myCourses.map((c) => (
                    <div key={c._id} className="space-y-2">
                      <h3 className="font-heading text-base font-bold text-navy-900">
                        {c.title} Routine
                      </h3>
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-slate-50 text-slate-500">
                            <tr>
                              <th className="px-4 py-2.5">Day</th>
                              <th className="px-4 py-2.5">Time</th>
                              <th className="px-4 py-2.5">Session</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {c.routine.map((r, i) => (
                              <tr key={i}>
                                <td className="px-4 py-2.5 font-semibold text-navy-900">{r.day}</td>
                                <td className="px-4 py-2.5 text-slate-600">{r.time}</td>
                                <td className="px-4 py-2.5 text-slate-700">{r.activity}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. RECORDED LECTURES */}
          {activeTab === 'lectures' && (() => {
            const trackSet = Array.from(
              new Set(
                data.myLessons.map(
                  (l) => l.playlistTitle || l.chapterTitle || 'General Physics'
                )
              )
            );
            const visibleLessons =
              lessonTrack === 'All'
                ? data.myLessons
                : data.myLessons.filter(
                    (l) =>
                      (l.playlistTitle || l.chapterTitle || 'General Physics') ===
                      lessonTrack
                  );

            return (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-heading text-xl font-extrabold text-navy-900">
                    Recorded Physics Lectures ({data.myLessons.length})
                  </h2>
                  <a
                    href="https://www.youtube.com/@Sakibsphysicsphere"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-rose-600 hover:underline"
                  >
                    @Sakibsphysicsphere Channel →
                  </a>
                </div>

                {data.myLessons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLessonTrack('All')}
                      className={cn(
                        'rounded-full px-3 py-1 text-xs font-bold border transition-colors',
                        lessonTrack === 'All'
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      )}
                    >
                      All ({data.myLessons.length})
                    </button>
                    {trackSet.map((tr) => (
                      <button
                        key={tr}
                        type="button"
                        onClick={() => setLessonTrack(tr)}
                        className={cn(
                          'font-bangla rounded-full px-3 py-1 text-xs font-bold border transition-colors',
                          lessonTrack === tr
                            ? 'border-electric-600 bg-electric-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        )}
                      >
                        {tr}
                      </button>
                    ))}
                  </div>
                )}

                {data.myLessons.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No enrolled recorded lessons are unlocked yet.
                  </p>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      {selectedLesson && (
                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-black">
                          <div className="aspect-video">
                            <iframe
                              src={selectedLesson.videoUrl}
                              title={selectedLesson.title}
                              className="h-full w-full"
                              allowFullScreen
                            />
                          </div>
                          <div className="bg-white p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bangla text-xs font-bold text-electric-600">
                                {selectedLesson.playlistTitle || selectedLesson.chapterTitle}
                              </span>
                              {selectedLesson.youtubeVideoId && (
                                <a
                                  href={`https://www.youtube.com/watch?v=${selectedLesson.youtubeVideoId}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs font-bold text-rose-600 hover:underline"
                                >
                                  Watch on YouTube
                                </a>
                              )}
                            </div>
                            <h3 className="font-bangla text-base font-bold text-navy-900">
                              {selectedLesson.title}
                            </h3>
                            <p className="font-bangla text-xs text-slate-600">
                              {selectedLesson.description}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="lg:col-span-5 max-h-[440px] overflow-y-auto space-y-2 pr-1">
                      {visibleLessons.map((l) => (
                        <button
                          key={l._id}
                          type="button"
                          onClick={() => setSelectedLesson(l)}
                          className={cn(
                            'flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors',
                            selectedLesson?._id === l._id
                              ? 'border-electric-600 bg-electric-50'
                              : 'border-slate-200 hover:bg-slate-50'
                          )}
                        >
                          <Play className="h-4 w-4 text-electric-600 shrink-0 mt-1" />
                          <div>
                            <p className="font-bangla text-xs font-bold text-navy-900">
                              {l.title}
                            </p>
                            <p className="font-bangla text-[11px] text-slate-500 mt-0.5">
                              {l.chapterTitle} • {l.durationLabel || `${l.durationMinutes} mins`}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* 4. STUDY MATERIALS */}
          {activeTab === 'materials' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <h2 className="font-heading text-xl font-extrabold text-navy-900">
                Enrolled Study Materials ({data.myMaterials.length})
              </h2>
              {data.myMaterials.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Study sheets for your approved courses will appear here.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.myMaterials.map((m) => (
                    <div
                      key={m._id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div>
                        <span className="rounded bg-electric-100 px-2 py-0.5 text-[11px] font-bold text-electric-800">
                          {m.materialType}
                        </span>
                        <h3 className="mt-2 font-heading text-sm font-bold text-navy-900">
                          {m.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">{m.chapterTitle}</p>
                      </div>
                      <a
                        href={m.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-electric-600 hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download / Open Material</span>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. EXAM DASHBOARD */}
          {activeTab === 'exams' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <h2 className="font-heading text-xl font-extrabold text-navy-900">
                My Course Exams ({data.myExams.length})
              </h2>
              {data.myExams.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No course-specific exams available yet. You can still try open drills on the{' '}
                  <Link href="/exams" className="font-bold text-electric-600 hover:underline">
                    Exam Arena
                  </Link>
                  .
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.myExams.map((ex) => (
                    <div
                      key={ex._id}
                      className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between"
                    >
                      <div>
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          {ex.examType}
                        </span>
                        <h3 className="mt-2 font-heading text-base font-bold text-navy-900">
                          {ex.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {ex.durationMinutes} mins • {ex.totalMarks} Marks • {ex.windowText}
                        </p>
                      </div>
                      <Link
                        href={`/exams?attempt=${ex._id}`}
                        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 py-2 text-xs font-bold text-white hover:bg-electric-600"
                      >
                        <span>Start Exam</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 6. MY RESULTS */}
          {activeTab === 'results' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <h2 className="font-heading text-xl font-extrabold text-navy-900">
                My Examination Results
              </h2>
              {data.myResults.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Take an exam from your Exam Dashboard to see your graded results here.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-2.5 pr-4">Exam</th>
                        <th className="py-2.5 pr-4">Marks</th>
                        <th className="py-2.5 pr-4">Correct</th>
                        <th className="py-2.5 pr-4">Wrong</th>
                        <th className="py-2.5 pr-4">Accuracy</th>
                        <th className="py-2.5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.myResults.map((r) => (
                        <tr key={r._id}>
                          <td className="py-3 pr-4 font-semibold text-navy-900">{r.examTitle}</td>
                          <td className="py-3 pr-4 font-mono-physics font-bold text-electric-700">
                            {r.obtainedMarks}/{r.totalMarks}
                          </td>
                          <td className="py-3 pr-4 text-emerald-700 font-semibold">
                            {r.correctAnswers}
                          </td>
                          <td className="py-3 pr-4 text-rose-600 font-semibold">
                            {r.incorrectAnswers}
                          </td>
                          <td className="py-3 pr-4 font-bold text-navy-900">
                            {r.accuracyPercentage}%
                          </td>
                          <td className="py-3 text-xs text-slate-500">
                            {formatDate(r.submittedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 7. PERFORMANCE ANALYSIS */}
          {activeTab === 'analysis' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-6">
              <h2 className="font-heading text-xl font-extrabold text-navy-900">
                Cumulative Performance Analysis
              </h2>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                  <p className="text-xs text-slate-500">Total Marks</p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-navy-900">
                    {totalMarks}
                  </p>
                </div>
                <div className="rounded-xl bg-electric-50 p-4 border border-electric-200">
                  <p className="text-xs text-electric-700">Obtained Marks</p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-electric-700">
                    {obtainedMarks}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-200">
                  <p className="text-xs text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-emerald-700">
                    {totalCorrect}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-50 p-4 border border-rose-200">
                  <p className="text-xs text-rose-700 flex items-center gap-1">
                    <XCircle className="h-3.5 w-3.5" /> Incorrect
                  </p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-rose-700">
                    {totalIncorrect}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl bg-amber-50 p-4 border border-amber-200">
                  <p className="text-xs text-amber-800">Accuracy</p>
                  <p className="mt-1 font-heading text-2xl font-extrabold text-amber-700">
                    {overallAccuracy}%
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-500">
                  Chapter-Wise Accuracy Breakdown
                </h3>
                {aggregatedChapters.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Submit at least one exam to visualize chapter mastery.
                  </p>
                ) : (
                  aggregatedChapters.map((cp) => (
                    <div key={cp.chapter} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-navy-900">{cp.chapter}</span>
                        <span className="font-mono-physics text-electric-700">
                          {cp.obtained}/{cp.total} ({cp.accuracy}%)
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-electric-600 to-amber-500"
                          style={{ width: `${cp.accuracy}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 8. NOTICES */}
          {activeTab === 'notices' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <h2 className="font-heading text-xl font-extrabold text-navy-900">
                Academic Notices
              </h2>
              <div className="divide-y divide-slate-100">
                {data.notices.map((n) => (
                  <div key={n._id} className="py-4 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="rounded bg-electric-50 px-2 py-0.5 font-semibold text-electric-700">
                        {n.category}
                      </span>
                      <span className="text-slate-500">{formatDate(n.publishedAt)}</span>
                    </div>
                    <h3 className="font-heading text-base font-bold text-navy-900">{n.title}</h3>
                    <p className="text-sm text-slate-600">{n.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. PROFILE SETTINGS */}
          {activeTab === 'profile' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-heading text-xl font-extrabold text-navy-900">
                Profile Settings
              </h2>
              {profileMsg && (
                <div className="mt-4 rounded-xl bg-electric-50 p-3 text-xs font-semibold text-electric-800">
                  {profileMsg}
                </div>
              )}
              <form onSubmit={handleSaveProfile} className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Class Level
                  </label>
                  <input
                    type="text"
                    value={classLevel}
                    onChange={(e) => setClassLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    School / College
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    Guardian Phone
                  </label>
                  <input
                    type="tel"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-navy-900 mb-1">
                    New Password (leave blank to keep current)
                  </label>
                  <input
                    type="password"
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full max-w-sm rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-electric-700 disabled:opacity-60"
                  >
                    {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Save Profile Changes</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
