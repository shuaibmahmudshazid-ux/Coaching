'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  ShieldCheck,
  Eye,
  EyeOff,
  Edit3,
} from 'lucide-react';
import type {
  AdminSector,
  BannerRecord,
  CourseRecord,
  ExamRecord,
  LessonRecord,
  NoticeRecord,
  QuestionRecord,
  ResultRecord,
  StudyMaterialRecord,
  TestimonialRecord,
} from '@/types';
import { cn, formatDate } from '@/lib/utils';

interface AdminAcademicTabsProps {
  tab: 'content' | 'exams' | 'cms';
  canAccess: (sector: AdminSector) => boolean;
  courses: CourseRecord[];
  lessons: LessonRecord[];
  materials: StudyMaterialRecord[];
  exams: ExamRecord[];
  results: ResultRecord[];
  notices: NoticeRecord[];
  testimonials: TestimonialRecord[];
  banners: BannerRecord[];
  onRefresh: () => Promise<void>;
  onFeedback: (msg: string) => void;
}

export function AdminAcademicTabs({
  tab,
  canAccess,
  courses,
  lessons,
  materials,
  exams,
  results,
  notices,
  testimonials,
  banners,
  onRefresh,
  onFeedback,
}: AdminAcademicTabsProps) {
  const defaultCourseId = courses[0]?._id || '';

  // Lesson Form (Create + Edit)
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonCourseId, setLessonCourseId] = useState(defaultCourseId);
  const [lessonChapter, setLessonChapter] = useState('অধ্যায় ০২: গতি (Motion)');
  const [lessonVideoUrl, setLessonVideoUrl] = useState(
    'https://www.youtube.com/watch?v=hoA_7TtY07s'
  );
  const [lessonFree, setLessonFree] = useState(false);

  // Material Form (Create + Edit)
  const [editingMaterialId, setEditingMaterialId] = useState<string | null>(null);
  const [matTitle, setMatTitle] = useState('');
  const [matCourseId, setMatCourseId] = useState(defaultCourseId);
  const [matChapter, setMatChapter] = useState('Chapter Notes');
  const [matType, setMatType] =
    useState<StudyMaterialRecord['materialType']>('Lecture Sheet');
  const [matFileUrl, setMatFileUrl] = useState('/api/materials/sample-doc?topic=vectors');
  const [matPublic, setMatPublic] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Exam Form (Create + Edit)
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examTitle, setExamTitle] = useState('');
  const [examCourseId, setExamCourseId] = useState(defaultCourseId);
  const [examType, setExamType] = useState<ExamRecord['examType']>('Daily MCQ');
  const [examChapter, setExamChapter] = useState('Mechanics');
  const [examDuration, setExamDuration] = useState(15);
  const [examMarks, setExamMarks] = useState(10);

  // MCQ Question Bank (Create + Edit + List per Exam)
  const [qExamId, setQExamId] = useState(exams[0]?._id || '');
  const [examQuestions, setExamQuestions] = useState<QuestionRecord[]>([]);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qChapterTag, setQChapterTag] = useState('Vectors');
  const [qText, setQText] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplanation, setQExplanation] = useState('');

  // Result Score Edit
  const [editingResultId, setEditingResultId] = useState<string | null>(null);
  const [editResultScore, setEditResultScore] = useState(0);

  // Notice, Testimonial, Banner Forms (Create + Edit)
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCat, setNoticeCat] =
    useState<NoticeRecord['category']>('New Batch Announcements');
  const [noticeSummary, setNoticeSummary] = useState('');

  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [testName, setTestName] = useState('');
  const [testBatch, setTestBatch] = useState('HSC Physics Batch');
  const [testFeedback, setTestFeedback] = useState('');
  const [testAchievement, setTestAchievement] = useState('');
  const [testVerified, setTestVerified] = useState(false);

  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerBadge, setBannerBadge] = useState('ACADEMIC UPDATE');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerCta, setBannerCta] = useState('Explore Courses');
  const [bannerHref, setBannerHref] = useState('/courses');

  async function loadExamQuestions(examId: string) {
    if (!examId) return;
    const res = await fetch(`/api/exams/${examId}/questions`);
    const data = await res.json();
    if (res.ok && Array.isArray(data.questions)) {
      setExamQuestions(data.questions);
    }
  }

  useEffect(() => {
    if (tab === 'exams' && canAccess('exams') && qExamId) {
      void loadExamQuestions(qExamId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, qExamId]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setMatFileUrl(data.url);
        onFeedback(`Uploaded via ${data.provider}: ${data.url}`);
      } else {
        onFeedback(data.error || 'Upload failed.');
      }
    } finally {
      setUploadingFile(false);
    }
  }

  async function saveLesson(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: lessonTitle,
      courseId: lessonCourseId || defaultCourseId,
      chapterTitle: lessonChapter,
      videoUrl: lessonVideoUrl,
      isFreeTrial: lessonFree,
    };
    const res = editingLessonId
      ? await fetch(`/api/lessons/${editingLessonId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/lessons', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
    if (res.ok) {
      setEditingLessonId(null);
      setLessonTitle('');
      onFeedback(editingLessonId ? 'Recorded lesson updated.' : 'Recorded lesson added.');
      await onRefresh();
    } else {
      const d = await res.json();
      onFeedback(d.error || 'Failed to save lesson.');
    }
  }

  async function saveMaterial(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: matTitle,
      courseId: matCourseId || defaultCourseId,
      chapterTitle: matChapter,
      materialType: matType,
      fileUrl: matFileUrl,
      isPublicSample: matPublic,
    };
    const res = editingMaterialId
      ? await fetch(`/api/materials/${editingMaterialId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/materials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
    if (res.ok) {
      setEditingMaterialId(null);
      setMatTitle('');
      onFeedback(editingMaterialId ? 'Study material updated.' : 'Study material published.');
      await onRefresh();
    } else {
      const d = await res.json();
      onFeedback(d.error || 'Failed to save material.');
    }
  }

  async function saveExam(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: examTitle,
      courseId: examCourseId || defaultCourseId,
      examType,
      chapterTitle: examChapter,
      durationMinutes: examDuration,
      totalMarks: examMarks,
    };
    const res = editingExamId
      ? await fetch(`/api/exams/${editingExamId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/exams', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
    if (res.ok) {
      setEditingExamId(null);
      setExamTitle('');
      onFeedback(editingExamId ? 'Exam updated.' : 'New exam created.');
      await onRefresh();
    }
  }

  async function saveQuestion(e: React.FormEvent) {
    e.preventDefault();
    const targetExam = qExamId || exams[0]?._id;
    if (!targetExam) return;

    const res = editingQuestionId
      ? await fetch(`/api/exams/${targetExam}/questions`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: editingQuestionId,
            chapterTag: qChapterTag,
            questionText: qText,
            options: [qOptA, qOptB, qOptC, qOptD],
            correctOptionIndex: qCorrect,
            explanation: qExplanation,
          }),
        })
      : await fetch(`/api/exams/${targetExam}/questions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chapterTag: qChapterTag,
            questionText: qText,
            options: [qOptA, qOptB, qOptC, qOptD],
            correctOptionIndex: qCorrect,
            explanation: qExplanation,
          }),
        });

    if (res.ok) {
      setEditingQuestionId(null);
      setQText('');
      setQOptA('');
      setQOptB('');
      setQOptC('');
      setQOptD('');
      setQExplanation('');
      onFeedback(editingQuestionId ? 'MCQ question updated.' : 'MCQ question added to exam.');
      await loadExamQuestions(targetExam);
    }
  }

  async function toggleResultPublish(r: ResultRecord) {
    await fetch('/api/results', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: r._id, isPublished: !r.isPublished }),
    });
    onFeedback('Result visibility updated.');
    await onRefresh();
  }

  async function saveNotice(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: noticeTitle,
      category: noticeCat,
      summary: noticeSummary,
      content: noticeSummary,
      isPinned: true,
    };
    const res = editingNoticeId
      ? await fetch(`/api/notices/${editingNoticeId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/notices', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
    if (res.ok) {
      setEditingNoticeId(null);
      setNoticeTitle('');
      setNoticeSummary('');
      onFeedback(editingNoticeId ? 'Notice updated.' : 'Notice published.');
      await onRefresh();
    }
  }

  async function saveTestimonial(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      studentName: testName,
      classBatch: testBatch,
      feedback: testFeedback,
      achievement: testAchievement,
      isAchievementVerified: testVerified,
      isSampleDemo: false,
    };
    const res = editingTestimonialId
      ? await fetch(`/api/testimonials/${editingTestimonialId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/testimonials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
    if (res.ok) {
      setEditingTestimonialId(null);
      setTestName('');
      setTestFeedback('');
      setTestAchievement('');
      onFeedback(editingTestimonialId ? 'Testimonial updated.' : 'Testimonial added.');
      await onRefresh();
    }
  }

  async function saveBanner(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      badge: bannerBadge,
      title: bannerTitle,
      subtitle: bannerSubtitle,
      ctaText: bannerCta,
      ctaHref: bannerHref,
      order: banners.length + 1,
    };
    const res = editingBannerId
      ? await fetch(`/api/banners/${editingBannerId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/banners', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
    if (res.ok) {
      setEditingBannerId(null);
      setBannerTitle('');
      setBannerSubtitle('');
      onFeedback(editingBannerId ? 'Banner updated.' : 'Promotional banner added.');
      await onRefresh();
    }
  }

  if (tab === 'content') {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        {canAccess('lessons') && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <h3 className="font-heading text-lg font-bold text-navy-900">
              {editingLessonId ? 'Edit Recorded Class' : `Recorded Classes (${lessons.length})`}
            </h3>
            <form onSubmit={saveLesson} className="space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Lesson Title"
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
              <select
                value={lessonCourseId}
                onChange={(e) => setLessonCourseId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Chapter Title"
                value={lessonChapter}
                onChange={(e) => setLessonChapter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="url"
                required
                placeholder="YouTube Video URL (watch?v= or embed)"
                value={lessonVideoUrl}
                onChange={(e) => setLessonVideoUrl(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={lessonFree}
                  onChange={(e) => setLessonFree(e.target.checked)}
                />
                Mark as Free Trial Sample Class
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-4 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" />
                  <span>{editingLessonId ? 'Update Lesson' : 'Add Lesson'}</span>
                </button>
                {editingLessonId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingLessonId(null);
                      setLessonTitle('');
                    }}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 pt-2 text-xs">
              {lessons.map((l) => (
                <div key={l._id} className="flex items-center justify-between py-2.5 gap-2">
                  <div>
                    <p className="font-bangla font-bold text-navy-900">{l.title}</p>
                    <p className="font-bangla text-slate-500">
                      {l.chapterTitle} • {l.durationLabel || `${l.durationMinutes}m`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLessonId(l._id);
                        setLessonTitle(l.title);
                        setLessonCourseId(l.courseId);
                        setLessonChapter(l.chapterTitle);
                        setLessonVideoUrl(l.videoUrl);
                        setLessonFree(l.isFreeTrial);
                      }}
                      className="text-electric-600 hover:bg-electric-50 p-1.5 rounded"
                      aria-label="Edit lesson"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/lessons/${l._id}`, { method: 'DELETE' });
                        await onRefresh();
                      }}
                      className="text-rose-600 hover:bg-rose-50 p-1.5 rounded"
                      aria-label="Delete lesson"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {canAccess('materials') && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <h3 className="font-heading text-lg font-bold text-navy-900">
              {editingMaterialId
                ? 'Edit Study Material'
                : `Study Materials (${materials.length})`}
            </h3>
            <form onSubmit={saveMaterial} className="space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Material Title"
                value={matTitle}
                onChange={(e) => setMatTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={matCourseId}
                  onChange={(e) => setMatCourseId(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2"
                >
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <select
                  value={matType}
                  onChange={(e) =>
                    setMatType(e.target.value as StudyMaterialRecord['materialType'])
                  }
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2"
                >
                  <option>Lecture Sheet</option>
                  <option>Formula Guide</option>
                  <option>CQ & MCQ Bank</option>
                  <option>Practice Sheet</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Chapter Title"
                value={matChapter}
                onChange={(e) => setMatChapter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder="File URL"
                  value={matFileUrl}
                  onChange={(e) => setMatFileUrl(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2"
                />
                <label className="cursor-pointer inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-100">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingFile ? 'Uploading...' : 'Upload'}</span>
                  <input type="file" className="hidden" onChange={handleFileUpload} />
                </label>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={matPublic}
                  onChange={(e) => setMatPublic(e.target.checked)}
                />
                Public Sample Material
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" />
                  <span>{editingMaterialId ? 'Update Material' : 'Save Material'}</span>
                </button>
                {editingMaterialId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMaterialId(null);
                      setMatTitle('');
                    }}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="divide-y divide-slate-100 pt-2 text-xs">
              {materials.map((m) => (
                <div key={m._id} className="flex items-center justify-between py-2.5 gap-2">
                  <div>
                    <p className="font-bold text-navy-900">{m.title}</p>
                    <p className="text-slate-500">
                      {m.materialType} • {m.chapterTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMaterialId(m._id);
                        setMatTitle(m.title);
                        setMatCourseId(m.courseId);
                        setMatChapter(m.chapterTitle);
                        setMatType(m.materialType);
                        setMatFileUrl(m.fileUrl);
                        setMatPublic(m.isPublicSample);
                      }}
                      className="text-electric-600 hover:bg-electric-50 p-1.5 rounded"
                      aria-label="Edit material"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/materials/${m._id}`, { method: 'DELETE' });
                        await onRefresh();
                      }}
                      className="text-rose-600 hover:bg-rose-50 p-1.5 rounded"
                      aria-label="Delete material"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'exams') {
    return (
      <div className="space-y-6">
        {canAccess('exams') && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Create / Edit Exam */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <h3 className="font-heading text-lg font-bold text-navy-900">
                {editingExamId ? 'Edit Exam' : `Exams (${exams.length})`}
              </h3>
              <form onSubmit={saveExam} className="space-y-3 text-sm">
                <input
                  type="text"
                  required
                  placeholder="Exam Title"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={examCourseId}
                    onChange={(e) => setExamCourseId(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2"
                  >
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value as ExamRecord['examType'])}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2"
                  >
                    <option>Daily MCQ</option>
                    <option>Chapter-Wise</option>
                    <option>Weekly</option>
                    <option>Monthly</option>
                    <option>Model Test</option>
                    <option>CQ Practice</option>
                    <option>MCQ Practice</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Chapter"
                    value={examChapter}
                    onChange={(e) => setExamChapter(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="number"
                    placeholder="Mins"
                    value={examDuration}
                    onChange={(e) => setExamDuration(Number(e.target.value))}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="number"
                    placeholder="Marks"
                    value={examMarks}
                    onChange={(e) => setExamMarks(Number(e.target.value))}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{editingExamId ? 'Update Exam' : 'Create Exam'}</span>
                  </button>
                  {editingExamId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExamId(null);
                        setExamTitle('');
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="divide-y divide-slate-100 text-xs">
                {exams.map((ex) => (
                  <div key={ex._id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-bold text-navy-900">{ex.title}</p>
                      <p className="text-slate-500">
                        {ex.examType} • {ex.totalMarks} Marks
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingExamId(ex._id);
                          setExamTitle(ex.title);
                          setExamCourseId(ex.courseId);
                          setExamType(ex.examType);
                          setExamChapter(ex.chapterTitle);
                          setExamDuration(ex.durationMinutes);
                          setExamMarks(ex.totalMarks);
                        }}
                        className="text-electric-600 p-1"
                        aria-label="Edit exam"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/exams/${ex._id}`, { method: 'DELETE' });
                          await onRefresh();
                        }}
                        className="text-rose-600 p-1"
                        aria-label="Delete exam"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Manage MCQ Questions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <h3 className="font-heading text-lg font-bold text-navy-900">
                {editingQuestionId
                  ? 'Edit MCQ Question'
                  : `MCQ Question Bank (${examQuestions.length})`}
              </h3>
              <form onSubmit={saveQuestion} className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={qExamId}
                    onChange={(e) => setQExamId(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2"
                  >
                    {exams.map((ex) => (
                      <option key={ex._id} value={ex._id}>
                        {ex.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Chapter Tag"
                    value={qChapterTag}
                    onChange={(e) => setQChapterTag(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Question Text"
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Option A"
                    value={qOptA}
                    onChange={(e) => setQOptA(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Option B"
                    value={qOptB}
                    onChange={(e) => setQOptB(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Option C"
                    value={qOptC}
                    onChange={(e) => setQOptC(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Option D"
                    value={qOptD}
                    onChange={(e) => setQOptD(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={qCorrect}
                    onChange={(e) => setQCorrect(Number(e.target.value))}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2"
                  >
                    <option value={0}>Correct: Option A</option>
                    <option value={1}>Correct: Option B</option>
                    <option value={2}>Correct: Option C</option>
                    <option value={3}>Correct: Option D</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Solution Explanation"
                    value={qExplanation}
                    onChange={(e) => setQExplanation(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{editingQuestionId ? 'Update Question' : 'Add MCQ Question'}</span>
                  </button>
                  {editingQuestionId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuestionId(null);
                        setQText('');
                        setQOptA('');
                        setQOptB('');
                        setQOptC('');
                        setQOptD('');
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
                {examQuestions.map((q, idx) => (
                  <div key={q._id} className="flex items-start justify-between gap-2 py-2">
                    <div>
                      <p className="font-semibold text-navy-900">
                        Q{idx + 1}. {q.questionText}
                      </p>
                      <p className="text-slate-500">
                        {q.chapterTag} • Ans: {String.fromCharCode(65 + q.correctOptionIndex)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingQuestionId(q._id);
                          setQChapterTag(q.chapterTag);
                          setQText(q.questionText);
                          setQOptA(q.options[0] || '');
                          setQOptB(q.options[1] || '');
                          setQOptC(q.options[2] || '');
                          setQOptD(q.options[3] || '');
                          setQCorrect(q.correctOptionIndex);
                          setQExplanation(q.explanation || '');
                        }}
                        className="text-electric-600 p-1"
                        aria-label="Edit question"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(
                            `/api/exams/${qExamId}/questions?questionId=${q._id}`,
                            { method: 'DELETE' }
                          );
                          await loadExamQuestions(qExamId);
                        }}
                        className="text-rose-600 p-1"
                        aria-label="Delete question"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Publish & Edit Results Table */}
        {canAccess('results') && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h3 className="font-heading text-lg font-bold text-navy-900 mb-3">
              Submitted Results &amp; Publishing ({results.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4">Student</th>
                    <th className="py-2 pr-4">Exam</th>
                    <th className="py-2 pr-4">Score</th>
                    <th className="py-2 pr-4">Accuracy</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {results.map((r) => (
                    <tr key={r._id}>
                      <td className="py-2.5 pr-4 font-semibold text-navy-900">
                        {r.studentName}
                      </td>
                      <td className="py-2.5 pr-4">{r.examTitle}</td>
                      <td className="py-2.5 pr-4 font-mono-physics">
                        {editingResultId === r._id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={editResultScore}
                              onChange={(e) => setEditResultScore(Number(e.target.value))}
                              className="w-16 rounded border border-slate-300 px-1.5 py-0.5 text-xs"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch('/api/results', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    id: r._id,
                                    obtainedMarks: editResultScore,
                                  }),
                                });
                                setEditingResultId(null);
                                onFeedback('Result score updated.');
                                await onRefresh();
                              }}
                              className="rounded bg-electric-600 px-2 py-0.5 text-[11px] font-bold text-white"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          `${r.obtainedMarks}/${r.totalMarks}`
                        )}
                      </td>
                      <td className="py-2.5 pr-4">{r.accuracyPercentage}%</td>
                      <td className="py-2.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleResultPublish(r)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold',
                            r.isPublished
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          )}
                        >
                          {r.isPublished ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                          <span>{r.isPublished ? 'Published' : 'Hidden'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingResultId(r._id);
                            setEditResultScore(r.obtainedMarks);
                          }}
                          className="text-electric-600 p-1"
                          aria-label="Edit score"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/results?id=${r._id}`, {
                              method: 'DELETE',
                            });
                            await onRefresh();
                          }}
                          className="text-rose-600 p-1"
                          aria-label="Delete result"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  // CMS TAB: Notices, Testimonials, Banners
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {canAccess('notices') && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <h3 className="font-heading text-base font-bold text-navy-900">
            {editingNoticeId ? 'Edit Notice' : `Publish Notices (${notices.length})`}
          </h3>
          <form onSubmit={saveNotice} className="space-y-2.5 text-xs sm:text-sm">
            <input
              type="text"
              required
              placeholder="Notice Title"
              value={noticeTitle}
              onChange={(e) => setNoticeTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <select
              value={noticeCat}
              onChange={(e) => setNoticeCat(e.target.value as NoticeRecord['category'])}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
            >
              <option>New Batch Announcements</option>
              <option>Exam Schedules</option>
              <option>Class Routine Updates</option>
              <option>Admission Notices</option>
              <option>Important Announcements</option>
            </select>
            <textarea
              rows={2}
              required
              placeholder="Notice Details"
              value={noticeSummary}
              onChange={(e) => setNoticeSummary(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-electric-600 py-2 text-xs font-bold text-white"
              >
                {editingNoticeId ? 'Update Notice' : 'Publish Notice'}
              </button>
              {editingNoticeId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNoticeId(null);
                    setNoticeTitle('');
                    setNoticeSummary('');
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          <div className="divide-y divide-slate-100 text-xs">
            {notices.map((n) => (
              <div key={n._id} className="flex items-start justify-between py-2 gap-2">
                <div>
                  <p className="font-bold text-navy-900">{n.title}</p>
                  <p className="text-slate-500">
                    {n.category} • {formatDate(n.publishedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoticeId(n._id);
                      setNoticeTitle(n.title);
                      setNoticeCat(n.category);
                      setNoticeSummary(n.content);
                    }}
                    className="text-electric-600 p-1"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/notices/${n._id}`, { method: 'DELETE' });
                      await onRefresh();
                    }}
                    className="text-rose-600 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {canAccess('testimonials') && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <h3 className="font-heading text-base font-bold text-navy-900">
            {editingTestimonialId
              ? 'Edit Testimonial'
              : `Manage Testimonials (${testimonials.length})`}
          </h3>
          <form onSubmit={saveTestimonial} className="space-y-2.5 text-xs sm:text-sm">
            <input
              type="text"
              required
              placeholder="Student Name"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Class / Batch"
              value={testBatch}
              onChange={(e) => setTestBatch(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <textarea
              rows={2}
              required
              placeholder="Student Feedback"
              value={testFeedback}
              onChange={(e) => setTestFeedback(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              placeholder="Achievement (only shown if verified)"
              value={testAchievement}
              onChange={(e) => setTestAchievement(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={testVerified}
                onChange={(e) => setTestVerified(e.target.checked)}
              />
              Verified Achievement
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-navy-900 py-2 text-xs font-bold text-white"
              >
                {editingTestimonialId ? 'Update Testimonial' : 'Add Testimonial'}
              </button>
              {editingTestimonialId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTestimonialId(null);
                    setTestName('');
                    setTestFeedback('');
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          <div className="divide-y divide-slate-100 text-xs">
            {testimonials.map((t) => (
              <div key={t._id} className="flex items-start justify-between py-2 gap-2">
                <div>
                  <p className="font-bold text-navy-900">{t.studentName}</p>
                  <p className="text-slate-500 line-clamp-2">{t.feedback}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/testimonials/${t._id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          isAchievementVerified: !t.isAchievementVerified,
                        }),
                      });
                      await onRefresh();
                    }}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-electric-600"
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {t.isAchievementVerified ? 'Achievement Verified' : 'Unverified'}
                  </button>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTestimonialId(t._id);
                      setTestName(t.studentName);
                      setTestBatch(t.classBatch);
                      setTestFeedback(t.feedback);
                      setTestAchievement(t.achievement || '');
                      setTestVerified(t.isAchievementVerified);
                    }}
                    className="text-electric-600 p-1"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/testimonials/${t._id}`, { method: 'DELETE' });
                      await onRefresh();
                    }}
                    className="text-rose-600 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {canAccess('banners') && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
          <h3 className="font-heading text-base font-bold text-navy-900">
            {editingBannerId ? 'Edit Banner' : `Promotional Banners (${banners.length})`}
          </h3>
          <form onSubmit={saveBanner} className="space-y-2.5 text-xs sm:text-sm">
            <input
              type="text"
              required
              placeholder="Badge Text"
              value={bannerBadge}
              onChange={(e) => setBannerBadge(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Banner Headline"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <textarea
              rows={2}
              required
              placeholder="Subtitle"
              value={bannerSubtitle}
              onChange={(e) => setBannerSubtitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="CTA Label"
                value={bannerCta}
                onChange={(e) => setBannerCta(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="text"
                required
                placeholder="CTA Link"
                value={bannerHref}
                onChange={(e) => setBannerHref(e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-amber-500 py-2 text-xs font-bold text-navy-950"
              >
                {editingBannerId ? 'Update Banner' : 'Add Homepage Banner'}
              </button>
              {editingBannerId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingBannerId(null);
                    setBannerTitle('');
                    setBannerSubtitle('');
                  }}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
          <div className="divide-y divide-slate-100 text-xs">
            {banners.map((b) => (
              <div key={b._id} className="flex items-start justify-between py-2 gap-2">
                <div>
                  <p className="font-bold text-navy-900">{b.title}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/banners/${b._id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ isActive: !b.isActive }),
                      });
                      await onRefresh();
                    }}
                    className={cn(
                      'mt-1 inline-flex items-center gap-1 font-semibold',
                      b.isActive ? 'text-emerald-700' : 'text-slate-500'
                    )}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {b.isActive ? 'Active on Homepage' : 'Hidden'}
                  </button>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBannerId(b._id);
                      setBannerBadge(b.badge);
                      setBannerTitle(b.title);
                      setBannerSubtitle(b.subtitle);
                      setBannerCta(b.ctaText);
                      setBannerHref(b.ctaHref);
                    }}
                    className="text-electric-600 p-1"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/banners/${b._id}`, { method: 'DELETE' });
                      await onRefresh();
                    }}
                    className="text-rose-600 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
