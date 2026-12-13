'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import type { BatchRecord, CourseRecord } from '@/types';

interface EnrollmentFormProps {
  courses: CourseRecord[];
  batches?: BatchRecord[];
  defaultCourseId?: string;
  compact?: boolean;
}

export function EnrollmentForm({
  courses,
  batches = [],
  defaultCourseId,
  compact = false,
}: EnrollmentFormProps) {
  const initialCourse =
    courses.find((c) => c._id === defaultCourseId || c.slug === defaultCourseId) ||
    courses[0];

  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [classLevel, setClassLevel] = useState(initialCourse?.classLevel || 'HSC 1st Year');
  const [courseId, setCourseId] = useState(initialCourse?._id || '');
  const [academicBatch, setAcademicBatch] = useState(
    initialCourse?.batchName || 'Upcoming Batch'
  );
  const [institution, setInstitution] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<{
    trackingCode: string;
    courseTitle: string;
    studentName: string;
  } | null>(null);

  useEffect(() => {
    const selected = courses.find((c) => c._id === courseId);
    if (selected) {
      setAcademicBatch(selected.batchName);
    }
  }, [courseId, courses]);

  const matchingBatches = batches.filter((b) => b.courseId === courseId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setReceipt(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'course_enrollment',
          studentName,
          phone,
          email,
          classLevel,
          academicBatch,
          courseId,
          institution,
          guardianPhone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Enrollment request failed. Please verify your details.');
      } else {
        setReceipt({
          trackingCode: data.enrollment.trackingCode,
          courseTitle: data.enrollment.courseTitle,
          studentName: data.enrollment.studentName,
        });
        setStudentName('');
        setPhone('');
        setEmail('');
        setInstitution('');
        setGuardianPhone('');
      }
    } catch {
      setErrorMsg('Network error: Unable to reach the enrollment server.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-elevated">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-50 px-3 py-1 text-xs font-bold text-electric-700">
          <ShieldCheck className="h-3.5 w-3.5" /> Official Admission Request
        </span>
        <h3 className="mt-2 font-heading text-xl font-extrabold text-navy-900">
          Course Enrollment Form
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          Your request is saved directly to our academic registry for admin verification and
          Student Portal activation.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs sm:text-sm font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {receipt && (
        <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 space-y-1.5">
          <div className="flex items-center gap-2 font-heading font-bold text-sm sm:text-base">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <span>Enrollment Request Submitted Successfully!</span>
          </div>
          <p className="text-xs sm:text-sm">
            Thank you, <strong>{receipt.studentName}</strong>. Your admission request for{' '}
            <strong>{receipt.courseTitle}</strong> is now pending admin approval.
          </p>
          <p className="text-xs">
            Tracking Reference:{' '}
            <span className="font-mono-physics rounded bg-white px-2 py-0.5 font-bold border border-emerald-200">
              {receipt.trackingCode}
            </span>
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={compact ? 'space-y-3.5' : 'grid gap-4 sm:grid-cols-2'}
      >
        <div className={compact ? '' : 'sm:col-span-1'}>
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            Student Name *
          </label>
          <input
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Full Name"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20"
          />
        </div>

        <div className={compact ? '' : 'sm:col-span-1'}>
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            Phone Number *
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

        <div className={compact ? '' : 'sm:col-span-1'}>
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20"
          />
        </div>

        <div className={compact ? '' : 'sm:col-span-1'}>
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            Class / Level *
          </label>
          <select
            value={classLevel}
            onChange={(e) => setClassLevel(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
          >
            <option>Class 7</option>
            <option>Class 8</option>
            <option>Class 9</option>
            <option>Class 10 / SSC</option>
            <option>SSC Candidate</option>
            <option>HSC 1st Year</option>
            <option>HSC 2nd Year</option>
            <option>HSC Examinee</option>
            <option>Admission Candidate</option>
          </select>
        </div>

        <div className={compact ? '' : 'sm:col-span-1'}>
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            Selected Course *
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

        <div className={compact ? '' : 'sm:col-span-1'}>
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            Academic Batch *
          </label>
          {matchingBatches.length > 0 ? (
            <select
              value={academicBatch}
              onChange={(e) => setAcademicBatch(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
            >
              {matchingBatches.map((b) => (
                <option key={b._id} value={b.name}>
                  {b.name} ({b.scheduleDays})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              required
              value={academicBatch}
              onChange={(e) => setAcademicBatch(e.target.value)}
              placeholder="e.g. Evening Combo Batch"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none"
            />
          )}
        </div>

        <div className={compact ? '' : 'sm:col-span-1'}>
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            School / College (Institution) *
          </label>
          <input
            type="text"
            required
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="e.g. Dhaka College / Viqarunnisa Noon"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20"
          />
        </div>

        <div className={compact ? '' : 'sm:col-span-1'}>
          <label className="block text-xs font-semibold text-navy-900 mb-1.5">
            Guardian Phone Number *
          </label>
          <input
            type="tel"
            required
            value={guardianPhone}
            onChange={(e) => setGuardianPhone(e.target.value)}
            placeholder="01XXXXXXXXX"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20"
          />
        </div>

        <div className={compact ? 'pt-1' : 'sm:col-span-2 pt-2'}>
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-navy-900 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition-all"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitting ? 'Submitting Enrollment...' : 'Submit Enrollment Request'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
