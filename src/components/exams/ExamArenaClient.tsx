'use client';

import React, { useState, useEffect } from 'react';
import {
  PlayCircle,
  Clock,
  CheckCircle2,
  XCircle,
  BarChart3,
  Loader2,
  Award,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import type { ExamRecord, QuestionRecord, ResultRecord } from '@/types';
import { cn, formatDate } from '@/lib/utils';

const EXAM_TYPES = [
  'All',
  'Daily MCQ',
  'Chapter-Wise',
  'Weekly',
  'Monthly',
  'Model Test',
  'CQ Practice',
  'MCQ Practice',
] as const;

interface ExamArenaClientProps {
  exams: ExamRecord[];
  initialResults: ResultRecord[];
  initialAttemptId?: string;
}

export function ExamArenaClient({
  exams,
  initialResults,
  initialAttemptId,
}: ExamArenaClientProps) {
  const [selectedType, setSelectedType] = useState<string>('All');
  const [results, setResults] = useState<ResultRecord[]>(initialResults);

  // Active live exam runner state
  const [activeExam, setActiveExam] = useState<ExamRecord | null>(null);
  const [questions, setQuestions] = useState<QuestionRecord[]>([]);
  const [loadingExam, setLoadingExam] = useState(false);
  const [examError, setExamError] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [examineeName, setExamineeName] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [gradedResult, setGradedResult] = useState<{
    result: ResultRecord;
    breakdown: {
      questionId: string;
      selectedIndex: number;
      correctIndex: number;
      isCorrect: boolean;
      explanation: string;
    }[];
  } | null>(null);

  useEffect(() => {
    if (initialAttemptId) {
      const target = exams.find((e) => e._id === initialAttemptId);
      if (target) {
        void startExam(target);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAttemptId]);

  useEffect(() => {
    if (!activeExam || gradedResult || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, gradedResult, secondsLeft]);

  async function startExam(exam: ExamRecord) {
    setLoadingExam(true);
    setExamError('');
    setGradedResult(null);
    setAnswers({});
    try {
      const res = await fetch(`/api/exams/${exam._id}/questions`);
      const data = await res.json();
      if (!res.ok) {
        setExamError(data.error || 'Could not open this exam.');
        setActiveExam(null);
      } else {
        setActiveExam(exam);
        setQuestions(data.questions || []);
        setSecondsLeft((exam.durationMinutes || 15) * 60);
      }
    } catch {
      setExamError('Network error while loading exam questions.');
    } finally {
      setLoadingExam(false);
    }
  }

  async function handleSubmitExam(e: React.FormEvent) {
    e.preventDefault();
    if (!activeExam) return;
    setSubmitting(true);
    setExamError('');
    try {
      const res = await fetch(`/api/exams/${activeExam._id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers,
          studentName: examineeName || 'Guest Examinee',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExamError(data.error || 'Could not submit exam.');
      } else {
        setGradedResult(data);
        setResults((prev) => [data.result, ...prev]);
      }
    } catch {
      setExamError('Network error while submitting exam.');
    } finally {
      setSubmitting(false);
    }
  }

  const filteredExams = exams.filter(
    (ex) => selectedType === 'All' || ex.examType === selectedType
  );

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  if (loadingExam) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-electric-600" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Loading Physics Question Paper...
        </p>
      </div>
    );
  }

  // Active Exam Runner View
  if (activeExam) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setActiveExam(null);
            setGradedResult(null);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-electric-600 hover:underline mb-5"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Exam List
        </button>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-elevated">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="rounded-full bg-electric-50 px-3 py-1 text-xs font-bold text-electric-700">
                {activeExam.examType} • {activeExam.chapterTitle}
              </span>
              <h2 className="mt-2 font-heading text-xl sm:text-2xl font-extrabold text-navy-900">
                {activeExam.title}
              </h2>
            </div>
            {!gradedResult && (
              <div className="flex items-center gap-2 rounded-xl bg-navy-950 px-4 py-2 font-mono-physics text-sm font-bold text-amber-300">
                <Clock className="h-4 w-4" />
                <span>
                  {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>

          {examError && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4" />
              <span>{examError}</span>
            </div>
          )}

          {/* Graded Result Analysis Screen */}
          {gradedResult ? (
            <div className="mt-6 space-y-6">
              <div className="rounded-2xl bg-navy-950 p-6 text-white">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-lg font-bold">
                    Instant Exam Analysis Report
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                    <Award className="h-4 w-4" />
                    {gradedResult.result.accuracyPercentage}% Accuracy
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[11px] text-slate-300">Total Marks</p>
                    <p className="font-heading text-xl font-extrabold">
                      {gradedResult.result.totalMarks}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[11px] text-slate-300">Obtained</p>
                    <p className="font-heading text-xl font-extrabold text-sky-300">
                      {gradedResult.result.obtainedMarks}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[11px] text-slate-300">Correct</p>
                    <p className="font-heading text-xl font-extrabold text-emerald-400">
                      {gradedResult.result.correctAnswers}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[11px] text-slate-300">Incorrect</p>
                    <p className="font-heading text-xl font-extrabold text-rose-400">
                      {gradedResult.result.incorrectAnswers}
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-500/20 p-3">
                    <p className="text-[11px] text-amber-200">Accuracy</p>
                    <p className="font-heading text-xl font-extrabold text-amber-300">
                      {gradedResult.result.accuracyPercentage}%
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Chapter Performance
                  </p>
                  {gradedResult.result.chapterPerformance.map((cp) => (
                    <div key={cp.chapter} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>{cp.chapter}</span>
                        <span className="font-mono-physics text-sky-300">
                          {cp.obtained}/{cp.total} ({cp.accuracy}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-electric-500 to-amber-400"
                          style={{ width: `${cp.accuracy}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Question-by-Question Solution Review */}
              <div className="space-y-4">
                <h4 className="font-heading text-base font-bold text-navy-900">
                  Solution Review
                </h4>
                {questions.map((q, idx) => {
                  const item = gradedResult.breakdown.find(
                    (b) => b.questionId === q._id
                  );
                  return (
                    <div
                      key={q._id}
                      className="rounded-2xl border border-slate-200 p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-navy-900">
                          Q{idx + 1}. {q.questionText}
                        </p>
                        {item?.isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                        )}
                      </div>
                      <div className="grid gap-1.5 sm:grid-cols-2 text-xs">
                        {q.options.map((opt, optIdx) => {
                          const isCorrectOpt = item?.correctIndex === optIdx;
                          const isSelectedOpt = item?.selectedIndex === optIdx;
                          return (
                            <div
                              key={optIdx}
                              className={cn(
                                'rounded-lg border px-3 py-2',
                                isCorrectOpt
                                  ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900'
                                  : isSelectedOpt
                                    ? 'border-rose-300 bg-rose-50 text-rose-800'
                                    : 'border-slate-200 bg-slate-50 text-slate-600'
                              )}
                            >
                              {String.fromCharCode(65 + optIdx)}. {opt}
                            </div>
                          );
                        })}
                      </div>
                      {item?.explanation && (
                        <p className="text-xs text-slate-600 bg-sky-50/70 rounded-lg p-2.5 border border-sky-100">
                          <strong>Explanation:</strong> {item.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitExam} className="mt-6 space-y-6">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Examinee Name (Optional if logged in)
                </label>
                <input
                  type="text"
                  value={examineeName}
                  onChange={(e) => setExamineeName(e.target.value)}
                  placeholder="Enter your name for the scorecard"
                  className="w-full max-w-sm rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-electric-600 focus:outline-none"
                />
              </div>

              {questions.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No MCQ questions have been added to this exam yet.
                </p>
              ) : (
                <div className="space-y-5">
                  {questions.map((q, idx) => (
                    <div
                      key={q._id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-electric-700">
                          {q.chapterTag}
                        </span>
                        <span>{q.marks} Mark(s)</span>
                      </div>
                      <p className="font-heading text-sm sm:text-base font-bold text-navy-900">
                        {idx + 1}. {q.questionText}
                      </p>
                      {q.formulaHint && (
                        <p className="font-mono-physics text-xs text-slate-500 bg-white inline-block px-2.5 py-1 rounded border border-slate-200">
                          Hint: {q.formulaHint}
                        </p>
                      )}
                      <div className="grid gap-2 sm:grid-cols-2 pt-1">
                        {q.options.map((opt, optIdx) => {
                          const checked = answers[q._id] === optIdx;
                          return (
                            <label
                              key={optIdx}
                              className={cn(
                                'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition-colors',
                                checked
                                  ? 'border-electric-600 bg-electric-50 font-semibold text-navy-900'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-electric-300'
                              )}
                            >
                              <input
                                type="radio"
                                name={`q-${q._id}`}
                                checked={checked}
                                onChange={() =>
                                  setAnswers((prev) => ({ ...prev, [q._id]: optIdx }))
                                }
                                className="accent-electric-600"
                              />
                              <span>
                                {String.fromCharCode(65 + optIdx)}. {opt}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-electric-700 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Submit &amp; View Instant Analysis</span>
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      {examError && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-900">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
          <span>{examError}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div>
        <div className="flex flex-wrap gap-2 mb-6">
          {EXAM_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={cn(
                'rounded-full px-4 py-2 text-xs font-bold border transition-colors',
                selectedType === type
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-electric-500'
              )}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredExams.map((exam) => (
            <div
              key={exam._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-md bg-electric-50 px-2.5 py-0.5 font-bold text-electric-700">
                    {exam.examType}
                  </span>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 font-semibold',
                      exam.isFreeSample
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    )}
                  >
                    {exam.isFreeSample ? 'Open Sample' : 'Enrolled Only'}
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-lg font-bold text-navy-900">
                  {exam.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Topic: {exam.chapterTitle} • {exam.windowText}
                </p>
                <div className="mt-3 flex items-center gap-4 text-xs font-medium text-slate-600">
                  <span>{exam.durationMinutes} Minutes</span>
                  <span>•</span>
                  <span>{exam.totalMarks} Marks</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => startExam(exam)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 py-2.5 text-xs font-bold text-white hover:bg-electric-600 transition-colors"
              >
                <PlayCircle className="h-4 w-4" />
                <span>Start MCQ Exam</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Published Results & Performance History */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
        <div className="flex items-center gap-2 mb-5">
          <BarChart3 className="h-5 w-5 text-electric-600" />
          <h2 className="font-heading text-xl font-extrabold text-navy-900">
            Published Exam Results &amp; Accuracy Reports
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Examinee</th>
                <th className="py-3 pr-4">Exam Title</th>
                <th className="py-3 pr-4">Score</th>
                <th className="py-3 pr-4">Correct / Wrong</th>
                <th className="py-3 pr-4">Accuracy</th>
                <th className="py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.map((r) => (
                <tr key={r._id}>
                  <td className="py-3 pr-4 font-semibold text-navy-900">
                    {r.studentName}
                  </td>
                  <td className="py-3 pr-4 text-slate-700">{r.examTitle}</td>
                  <td className="py-3 pr-4 font-mono-physics font-bold text-electric-700">
                    {r.obtainedMarks} / {r.totalMarks}
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    <span className="text-emerald-700 font-semibold">
                      {r.correctAnswers} Correct
                    </span>{' '}
                    /{' '}
                    <span className="text-rose-600 font-semibold">
                      {r.incorrectAnswers} Wrong
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {r.accuracyPercentage}%
                    </span>
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {formatDate(r.submittedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
