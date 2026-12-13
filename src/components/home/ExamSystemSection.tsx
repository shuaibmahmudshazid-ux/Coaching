import React from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  CheckCircle,
  XCircle,
  BarChart3,
  Calendar,
  ArrowRight,
  Award,
} from 'lucide-react';
import type { ExamRecord, ResultRecord } from '@/types';

const EXAM_CATEGORIES = [
  'Daily MCQ Exams',
  'Chapter-Wise Exams',
  'Weekly Exams',
  'Monthly Exams',
  'Model Tests',
  'CQ Practice',
  'MCQ Practice',
];

interface ExamSystemSectionProps {
  exams: ExamRecord[];
  results: ResultRecord[];
}

export function ExamSystemSection({ exams, results }: ExamSystemSectionProps) {
  const sampleResult = results[0] ?? {
    _id: 'preview',
    examId: '',
    examTitle: 'Sample Exam Diagnostic Preview',
    studentName: 'Sample Analysis Preview',
    studentPhone: '',
    totalMarks: 5,
    obtainedMarks: 4,
    correctAnswers: 4,
    incorrectAnswers: 1,
    unattempted: 0,
    accuracyPercentage: 80,
    chapterPerformance: [
      { chapter: 'Vectors', total: 4, obtained: 3, accuracy: 75 },
      { chapter: 'Relative Motion', total: 1, obtained: 1, accuracy: 100 },
    ],
    isPublished: true,
    submittedAt: '',
    createdAt: '',
    updatedAt: '',
  };

  const accuracy = Math.max(0, Math.min(100, sampleResult.accuracyPercentage));
  const circumference = 2 * Math.PI * 32;
  const strokeDashoffset = circumference - (accuracy / 100) * circumference;

  return (
    <section className="bg-aurora-dark py-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-600/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300 border border-cyan-400/30">
              <ClipboardList className="h-3.5 w-3.5" /> Examination &amp; Analytics System
            </span>
            <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">
              Continuous Evaluation &amp; Instant Result Analysis
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              From Daily MCQ drills to full Board-Standard Model Tests, every exam generates an
              accurate chapter-level performance breakdown.
            </p>
          </div>
          <Link
            href="/exams"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-5 py-3 text-sm font-bold text-navy-950 shadow-glow-amber hover:-translate-y-0.5 transition-all self-start"
          >
            <span>Open Exam &amp; Results Arena</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 7 Required Exam Format Pills */}
        <div className="mt-7 flex flex-wrap gap-2">
          {EXAM_CATEGORIES.map((type) => (
            <span
              key={type}
              className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-cyan-200 backdrop-blur-sm"
            >
              {type}
            </span>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Left: Schedule & Published Results */}
          <div className="lg:col-span-6 space-y-5">
            <div className="glass-panel-dark rounded-3xl p-6 shadow-xl">
              <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-white">
                <Calendar className="h-5 w-5 text-amber-400" />
                <span>Active Examination Schedule</span>
              </h3>
              <div className="mt-4 divide-y divide-white/10">
                {exams.slice(0, 5).map((exam) => (
                  <div key={exam._id} className="flex items-center justify-between gap-4 py-3.5">
                    <div>
                      <span className="inline-block rounded-md bg-electric-600/30 px-2.5 py-0.5 text-[10px] font-bold uppercase text-cyan-200 ring-1 ring-cyan-400/25">
                        {exam.examType}
                      </span>
                      <p className="mt-1.5 text-sm font-bold text-white">{exam.title}</p>
                      <p className="text-xs text-slate-300/80 mt-0.5">
                        {exam.windowText} • {exam.durationMinutes} mins • {exam.totalMarks} Marks
                      </p>
                    </div>
                    <Link
                      href={`/exams?attempt=${exam._id}`}
                      className="shrink-0 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-bold text-cyan-200 hover:bg-electric-600 hover:border-electric-500 hover:text-white transition-all"
                    >
                      Take Test
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Exam Analysis Interface with Radial Gauge */}
          <div className="lg:col-span-6">
            <div className="glass-panel-dark rounded-3xl border border-cyan-400/25 p-6 shadow-2xl">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <Award className="h-3.5 w-3.5" /> Exam Analysis Interface
                  </span>
                  <h3 className="mt-1 font-heading text-lg font-bold text-white">
                    {sampleResult.examTitle}
                  </h3>
                </div>

                {/* Circular Accuracy Gauge */}
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
                  <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="7"
                      fill="none"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      stroke="url(#accGrad)"
                      strokeWidth="7"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                    <defs>
                      <linearGradient id="accGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#22D3EE" />
                        <stop offset="100%" stopColor="#FBBF24" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute text-center">
                    <span className="font-heading text-base font-extrabold text-white block leading-none">
                      {accuracy}%
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-slate-300">
                      Score
                    </span>
                  </div>
                </div>
              </div>

              {/* Required Metrics Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-2xl bg-white/5 p-3 border border-white/10">
                  <p className="text-[11px] text-slate-400">Total Marks</p>
                  <p className="mt-1 font-heading text-xl font-extrabold text-white">
                    {sampleResult.totalMarks}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3 border border-white/10">
                  <p className="text-[11px] text-slate-400">Obtained Marks</p>
                  <p className="mt-1 font-heading text-xl font-extrabold text-cyan-300">
                    {sampleResult.obtainedMarks}
                  </p>
                </div>
                <div className="rounded-2xl bg-emerald-500/10 p-3 border border-emerald-400/20">
                  <p className="text-[11px] text-emerald-200 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3 text-emerald-400" /> Correct
                  </p>
                  <p className="mt-1 font-heading text-xl font-extrabold text-emerald-400">
                    {sampleResult.correctAnswers}
                  </p>
                </div>
                <div className="rounded-2xl bg-rose-500/10 p-3 border border-rose-400/20">
                  <p className="text-[11px] text-rose-200 flex items-center gap-1">
                    <XCircle className="h-3 w-3 text-rose-400" /> Incorrect
                  </p>
                  <p className="mt-1 font-heading text-xl font-extrabold text-rose-400">
                    {sampleResult.incorrectAnswers}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-2xl bg-amber-500/15 p-3 border border-amber-400/30">
                  <p className="text-[11px] text-amber-200">Accuracy</p>
                  <p className="mt-1 font-heading text-xl font-extrabold text-amber-300">
                    {sampleResult.accuracyPercentage}%
                  </p>
                </div>
              </div>

              {/* Subject / Chapter Performance Breakdown */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <BarChart3 className="h-4 w-4 text-cyan-400" />
                  <span>Subject / Chapter Performance</span>
                </div>
                {sampleResult.chapterPerformance.map((cp) => (
                  <div key={cp.chapter} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-100">{cp.chapter}</span>
                      <span className="font-mono-physics text-cyan-300 font-bold">
                        {cp.obtained}/{cp.total} ({cp.accuracy}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-electric-500 to-amber-400"
                        style={{ width: `${cp.accuracy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
