'use client';

import React, { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Users,
  Layers,
  FileVideo,
  Award,
  Megaphone,
  Mail,
  Settings,
  ShieldAlert,
  Check,
  X,
  Plus,
  Trash2,
  Edit3,
  Upload,
  UserPlus,
} from 'lucide-react';
import type {
  AdminSector,
  AdminUserRow,
  BannerRecord,
  BatchRecord,
  ContactInquiryRecord,
  CourseRecord,
  EnrollmentRecord,
  ExamRecord,
  LessonRecord,
  NoticeRecord,
  ResultRecord,
  SessionUser,
  SiteSettingsRecord,
  StudentRecord,
  StudyMaterialRecord,
  TestimonialRecord,
} from '@/types';
import { cn, formatBDT, formatDate } from '@/lib/utils';
import { AdminAcademicTabs } from '@/components/admin/AdminAcademicTabs';
import { SuperAdminTabs } from '@/components/admin/SuperAdminTabs';

interface StudentRow extends StudentRecord {
  name: string;
  email: string;
  phone: string;
}

interface AdminStats {
  totalStudents: number;
  activeStudents: number;
  totalCourses: number;
  pendingEnrollments: number;
  approvedEnrollments: number;
  totalExams: number;
  totalResultsSubmitted: number;
  averageExamAccuracy: number;
  unreadInquiries?: number;
  totalAdmins?: number;
  recentAdmissions: EnrollmentRecord[];
}

interface SystemOverview {
  storageMode: string;
  readiness?: Record<string, boolean>;
  counts: Record<string, number>;
}

interface AdminDashboardProps {
  currentUser: SessionUser;
  adminPermissions: string[];
  initialStats: AdminStats;
  initialCourses: CourseRecord[];
  initialBatches: BatchRecord[];
  initialEnrollments: EnrollmentRecord[];
  initialStudents: StudentRow[];
  initialLessons: LessonRecord[];
  initialMaterials: StudyMaterialRecord[];
  initialExams: ExamRecord[];
  initialResults: ResultRecord[];
  initialNotices: NoticeRecord[];
  initialTestimonials: TestimonialRecord[];
  initialBanners: BannerRecord[];
  initialInquiries: ContactInquiryRecord[];
  initialSettings: SiteSettingsRecord;
  initialAdmins: AdminUserRow[];
  initialSystemOverview: SystemOverview;
}

type AdminTab =
  | 'overview'
  | 'enrollments'
  | 'courses'
  | 'batches'
  | 'students'
  | 'content'
  | 'exams'
  | 'cms'
  | 'inquiries'
  | 'settings'
  | 'super_admin';

export function AdminDashboardClient(props: AdminDashboardProps) {
  const isSuperAdmin = props.currentUser.role === 'super_admin';

  function canAccess(sector: AdminSector): boolean {
    return (
      isSuperAdmin ||
      props.adminPermissions.includes('all') ||
      props.adminPermissions.includes(sector)
    );
  }

  const [tab, setTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState(props.initialStats);
  const [courses, setCourses] = useState(props.initialCourses);
  const [batches, setBatches] = useState(props.initialBatches);
  const [enrollments, setEnrollments] = useState(props.initialEnrollments);
  const [students, setStudents] = useState(props.initialStudents);
  const [lessons, setLessons] = useState(props.initialLessons);
  const [materials, setMaterials] = useState(props.initialMaterials);
  const [exams, setExams] = useState(props.initialExams);
  const [results, setResults] = useState(props.initialResults);
  const [notices, setNotices] = useState(props.initialNotices);
  const [testimonials, setTestimonials] = useState(props.initialTestimonials);
  const [banners, setBanners] = useState(props.initialBanners);
  const [inquiries, setInquiries] = useState(props.initialInquiries);
  const [settings, setSettings] = useState(props.initialSettings);
  const [admins, setAdmins] = useState(props.initialAdmins);
  const [systemOverview, setSystemOverview] = useState(props.initialSystemOverview);
  const [feedback, setFeedback] = useState('');

  // Course Create/Edit state
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] =
    useState<CourseRecord['category']>('HSC');
  const [courseClass, setCourseClass] = useState('HSC 1st Year');
  const [courseBatchName, setCourseBatchName] = useState('New Physics Batch');
  const [courseDuration, setCourseDuration] = useState('6 Months');
  const [courseLectures, setCourseLectures] = useState(40);
  const [courseExams, setCourseExams] = useState(20);
  const [courseFee, setCourseFee] = useState(5000);
  const [courseDesc, setCourseDesc] = useState('');
  const [courseThumbnail, setCourseThumbnail] = useState('');
  const [coursePublished, setCoursePublished] = useState(true);
  const [courseIsSampleFee, setCourseIsSampleFee] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  // Batch Create/Edit state
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [batchName, setBatchName] = useState('');
  const [batchCode, setBatchCode] = useState('');
  const [batchCourseId, setBatchCourseId] = useState(courses[0]?._id || '');
  const [batchDays, setBatchDays] = useState('Sun • Tue • Thu');
  const [batchTime, setBatchTime] = useState('7:00 PM – 8:30 PM');

  // Enrollment Filter & Note
  const [enrFilter, setEnrFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  // Student Add/Edit state
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [stuName, setStuName] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuClass, setStuClass] = useState('HSC 1st Year');
  const [stuInstitution, setStuInstitution] = useState('');
  const [stuGuardian, setStuGuardian] = useState('');
  const [stuPassword, setStuPassword] = useState('');
  const [stuCourses, setStuCourses] = useState<string[]>([]);

  async function refreshAll() {
    const safeFetch = async (url: string, allowed = true) => {
      if (!allowed) return {};
      const r = await fetch(url);
      return r.ok ? r.json() : {};
    };

    const [st, co, ba, en, stu, le, ma, ex, re, no, te, ban, inq, setRes, admRes, sysRes] =
      await Promise.all([
        safeFetch('/api/admin/stats'),
        safeFetch('/api/courses?all=true'),
        safeFetch('/api/batches'),
        safeFetch('/api/enrollments', canAccess('enrollments')),
        safeFetch('/api/admin/students', canAccess('students')),
        safeFetch('/api/lessons'),
        safeFetch('/api/materials'),
        safeFetch('/api/exams'),
        safeFetch('/api/results'),
        safeFetch('/api/notices?all=true'),
        safeFetch('/api/testimonials?all=true'),
        safeFetch('/api/banners?all=true'),
        safeFetch('/api/contact', canAccess('inquiries')),
        safeFetch('/api/settings'),
        safeFetch('/api/super-admin/admins', isSuperAdmin),
        safeFetch('/api/super-admin/system', isSuperAdmin),
      ]);

    if (st.stats) setStats(st.stats);
    if (co.courses) setCourses(co.courses);
    if (ba.batches) setBatches(ba.batches);
    if (en.enrollments) setEnrollments(en.enrollments);
    if (stu.students) setStudents(stu.students);
    if (le.lessons) setLessons(le.lessons);
    if (ma.materials) setMaterials(ma.materials);
    if (ex.exams) setExams(ex.exams);
    if (re.results) setResults(re.results);
    if (no.notices) setNotices(no.notices);
    if (te.testimonials) setTestimonials(te.testimonials);
    if (ban.banners) setBanners(ban.banners);
    if (inq.inquiries) setInquiries(inq.inquiries);
    if (setRes.settings) setSettings(setRes.settings);
    if (admRes.admins) setAdmins(admRes.admins);
    if (sysRes.overview) setSystemOverview(sysRes.overview);
  }

  const visibleTabs: {
    id: AdminTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Analytics Overview', Icon: LayoutDashboard },
    ...(canAccess('enrollments')
      ? [{ id: 'enrollments' as const, label: 'Enrollment Requests', Icon: ClipboardList }]
      : []),
    ...(canAccess('courses')
      ? [{ id: 'courses' as const, label: 'Courses & Fees', Icon: BookOpen }]
      : []),
    ...(canAccess('batches')
      ? [{ id: 'batches' as const, label: 'Batches & Routines', Icon: Layers }]
      : []),
    ...(canAccess('students')
      ? [{ id: 'students' as const, label: 'Manage Students', Icon: Users }]
      : []),
    ...(canAccess('lessons') || canAccess('materials')
      ? [{ id: 'content' as const, label: 'Classes & Materials', Icon: FileVideo }]
      : []),
    ...(canAccess('exams') || canAccess('results')
      ? [{ id: 'exams' as const, label: 'Exams & Results', Icon: Award }]
      : []),
    ...(canAccess('notices') || canAccess('testimonials') || canAccess('banners')
      ? [{ id: 'cms' as const, label: 'Notices, Banners & Reviews', Icon: Megaphone }]
      : []),
    ...(canAccess('inquiries')
      ? [{ id: 'inquiries' as const, label: 'Support Inbox', Icon: Mail }]
      : []),
    ...(canAccess('settings')
      ? [{ id: 'settings' as const, label: 'Site Settings', Icon: Settings }]
      : []),
    ...(isSuperAdmin
      ? [{ id: 'super_admin' as const, label: 'Super Admin Control', Icon: ShieldAlert }]
      : []),
  ];

  async function handleReviewEnrollment(id: string, status: 'approved' | 'rejected') {
    const res = await fetch(`/api/enrollments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFeedback(`Enrollment marked as ${status}.`);
      await refreshAll();
    }
  }

  async function handleSaveCourse(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      title: courseTitle,
      category: courseCategory,
      classLevel: courseClass,
      batchName: courseBatchName,
      duration: courseDuration,
      lectureCount: courseLectures,
      examCount: courseExams,
      fee: courseFee,
      isSampleFee: courseIsSampleFee,
      isPublished: coursePublished,
      thumbnailUrl: courseThumbnail || undefined,
      shortDescription: courseDesc || courseTitle,
      overview: courseDesc || courseTitle,
    };

    const res = editingCourseId
      ? await fetch(`/api/courses/${editingCourseId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      setFeedback(editingCourseId ? 'Course updated.' : 'New course created.');
      setEditingCourseId(null);
      setCourseTitle('');
      setCourseDesc('');
      setCourseThumbnail('');
      setCourseIsSampleFee(false);
      await refreshAll();
    }
  }

  function startEditCourse(c: CourseRecord) {
    setEditingCourseId(c._id);
    setCourseTitle(c.title);
    setCourseCategory(c.category);
    setCourseClass(c.classLevel);
    setCourseBatchName(c.batchName);
    setCourseDuration(c.duration);
    setCourseLectures(c.lectureCount);
    setCourseExams(c.examCount);
    setCourseFee(c.fee);
    setCourseIsSampleFee(Boolean(c.isSampleFee));
    setCoursePublished(c.isPublished);
    setCourseDesc(c.shortDescription);
    setCourseThumbnail(c.thumbnailUrl || '');
  }

  async function handleThumbnailUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setCourseThumbnail(data.url);
        setFeedback(`Course thumbnail uploaded (${data.provider}).`);
      }
    } finally {
      setUploadingThumb(false);
    }
  }

  async function handleSaveBatch(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: batchName,
      code: batchCode,
      courseId: batchCourseId || courses[0]?._id,
      scheduleDays: batchDays,
      timeSlot: batchTime,
    };
    const res = editingBatchId
      ? await fetch(`/api/batches/${editingBatchId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/batches', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
    if (res.ok) {
      setEditingBatchId(null);
      setBatchName('');
      setBatchCode('');
      setFeedback(editingBatchId ? 'Batch updated.' : 'Batch created.');
      await refreshAll();
    }
  }

  async function handleSaveStudent(e: React.FormEvent) {
    e.preventDefault();
    const res = editingStudentId
      ? await fetch('/api/admin/students', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: editingStudentId,
            name: stuName,
            phone: stuPhone,
            email: stuEmail,
            classLevel: stuClass,
            institution: stuInstitution,
            guardianPhone: stuGuardian,
            enrolledCourseIds: stuCourses,
            newPassword: stuPassword || undefined,
          }),
        })
      : await fetch('/api/admin/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: stuName,
            phone: stuPhone,
            email: stuEmail,
            classLevel: stuClass,
            institution: stuInstitution,
            guardianPhone: stuGuardian,
            password: stuPassword,
          }),
        });

    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || 'Failed to save student.');
      return;
    }

    setFeedback(editingStudentId ? 'Student profile & courses updated.' : 'Student added.');
    setEditingStudentId(null);
    setStuName('');
    setStuPhone('');
    setStuEmail('');
    setStuInstitution('');
    setStuGuardian('');
    setStuPassword('');
    setStuCourses([]);
    await refreshAll();
  }

  const filteredEnrollments = enrollments.filter(
    (e) => enrFilter === 'all' || e.status === enrFilter
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <section className="bg-navy-950 py-8 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                  isSuperAdmin
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                    : 'bg-electric-600/25 text-sky-300'
                )}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                {isSuperAdmin
                  ? 'SUPER ADMIN • ALL 13 SECTORS UNLOCKED'
                  : `DELEGATED ADMIN (${props.adminPermissions.join(', ') || 'LIMITED'})`}
              </span>
            </div>
            <h1 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
              Sakib&apos;s Physicsphere Control Center
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Signed in as <strong>{props.currentUser.name}</strong> ({props.currentUser.phone})
            </p>
          </div>
          {feedback && (
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 px-4 py-2 text-xs font-semibold text-emerald-200">
              {feedback}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Horizontal Tab Bar */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          {visibleTabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors',
                tab === id
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {id === 'enrollments' && stats.pendingEnrollments > 0 && (
                <span className="rounded-full bg-amber-500 px-1.5 py-0.2 text-[10px] text-navy-950">
                  {stats.pendingEnrollments}
                </span>
              )}
              {id === 'inquiries' && (stats.unreadInquiries ?? 0) > 0 && (
                <span className="rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] text-white">
                  {stats.unreadInquiries}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* 1. OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <p className="text-xs font-semibold text-slate-500">Total Students</p>
                <p className="mt-1 font-heading text-3xl font-extrabold text-navy-900">
                  {stats.totalStudents}
                </p>
                <p className="text-xs text-emerald-600 mt-1">
                  {stats.activeStudents} Active Accounts
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <p className="text-xs font-semibold text-slate-500">Total Courses</p>
                <p className="mt-1 font-heading text-3xl font-extrabold text-electric-700">
                  {stats.totalCourses}
                </p>
                <p className="text-xs text-slate-500 mt-1">Published &amp; Drafts</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <p className="text-xs font-semibold text-slate-500">Pending Enrollments</p>
                <p className="mt-1 font-heading text-3xl font-extrabold text-amber-600">
                  {stats.pendingEnrollments}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {stats.approvedEnrollments} Approved Total
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <p className="text-xs font-semibold text-slate-500">Examination Stats</p>
                <p className="mt-1 font-heading text-3xl font-extrabold text-navy-900">
                  {stats.averageExamAccuracy}%
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Avg Accuracy ({stats.totalResultsSubmitted} submissions / {stats.totalExams}{' '}
                  exams)
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-heading text-lg font-bold text-navy-900 mb-4">
                Recent Admission &amp; Trial Requests
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4">Applicant</th>
                      <th className="py-2 pr-4">Course</th>
                      <th className="py-2 pr-4">Type</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.recentAdmissions.map((enr) => (
                      <tr key={enr._id}>
                        <td className="py-2.5 pr-4 font-semibold text-navy-900">
                          {enr.studentName} ({enr.phone})
                        </td>
                        <td className="py-2.5 pr-4">{enr.courseTitle}</td>
                        <td className="py-2.5 pr-4 capitalize">
                          {enr.type.replace('_', ' ')}
                        </td>
                        <td className="py-2.5 pr-4 capitalize font-bold">{enr.status}</td>
                        <td className="py-2.5 text-slate-500">
                          {formatDate(enr.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. ENROLLMENT REQUESTS */}
        {tab === 'enrollments' && canAccess('enrollments') && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-heading text-xl font-extrabold text-navy-900">
                Enrollment &amp; Trial Requests ({filteredEnrollments.length})
              </h2>
              <div className="flex gap-1.5 text-xs">
                {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setEnrFilter(f)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 font-bold capitalize',
                      enrFilter === f
                        ? 'bg-navy-900 text-white'
                        : 'bg-slate-100 text-slate-700'
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4">Student &amp; Guardian</th>
                    <th className="py-2.5 pr-4">Course &amp; Batch</th>
                    <th className="py-2.5 pr-4">Institution</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEnrollments.map((enr) => (
                    <tr key={enr._id}>
                      <td className="py-3 pr-4">
                        <p className="font-bold text-navy-900">{enr.studentName}</p>
                        <p className="text-xs text-slate-500">
                          Phone: {enr.phone} | Guardian: {enr.guardianPhone}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-navy-900">{enr.courseTitle}</p>
                        <p className="text-xs text-slate-500">
                          {enr.classLevel} • {enr.academicBatch}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">{enr.institution}</td>
                      <td className="py-3 pr-4">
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
                      </td>
                      <td className="py-3 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleReviewEnrollment(enr._id, 'approved')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewEnrollment(enr._id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/enrollments/${enr._id}`, {
                              method: 'DELETE',
                            });
                            await refreshAll();
                          }}
                          className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          aria-label="Delete enrollment"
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

        {/* 3. COURSES & FEES */}
        {tab === 'courses' && canAccess('courses') && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-heading text-lg font-bold text-navy-900 mb-4">
                {editingCourseId ? 'Edit Course & Fee' : 'Add New Course'}
              </h2>
              <form onSubmit={handleSaveCourse} className="space-y-3 text-sm">
                <input
                  type="text"
                  required
                  placeholder="Course Title"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={courseCategory}
                    onChange={(e) =>
                      setCourseCategory(e.target.value as CourseRecord['category'])
                    }
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2"
                  >
                    <option>Class 7–8</option>
                    <option>Class 9–10 / SSC</option>
                    <option>HSC</option>
                    <option>Model Test</option>
                    <option>Admission</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Class Level"
                    value={courseClass}
                    onChange={(e) => setCourseClass(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Batch Name"
                    value={courseBatchName}
                    onChange={(e) => setCourseBatchName(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Duration"
                    value={courseDuration}
                    onChange={(e) => setCourseDuration(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-500">Lectures</label>
                    <input
                      type="number"
                      value={courseLectures}
                      onChange={(e) => setCourseLectures(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Exams</label>
                    <input
                      type="number"
                      value={courseExams}
                      onChange={(e) => setCourseExams(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500">Fee (BDT)</label>
                    <input
                      type="number"
                      value={courseFee}
                      onChange={(e) => setCourseFee(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Thumbnail URL (optional)"
                    value={courseThumbnail}
                    onChange={(e) => setCourseThumbnail(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-navy-900 hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingThumb ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleThumbnailUpload}
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  placeholder="Short Description"
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={courseIsSampleFee}
                    onChange={(e) => setCourseIsSampleFee(e.target.checked)}
                  />
                  Display &lsquo;Sample Fee&rsquo; badge (uncheck for official confirmed course fee)
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={coursePublished}
                    onChange={(e) => setCoursePublished(e.target.checked)}
                  />
                  Published on Public Catalog
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{editingCourseId ? 'Update Course' : 'Add Course'}</span>
                  </button>
                  {editingCourseId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourseId(null);
                        setCourseTitle('');
                        setCourseIsSampleFee(false);
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-heading text-lg font-bold text-navy-900 mb-4">
                All Courses ({courses.length})
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                {courses.map((c) => (
                  <div
                    key={c._id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <div>
                      <p className="font-bold text-navy-900">{c.title}</p>
                      <p className="text-xs text-slate-500">
                        {c.category} • {c.duration} • Fee: {formatBDT(c.fee)} •{' '}
                        {c.isPublished ? 'Published' : 'Hidden'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditCourse(c)}
                        className="rounded-lg border border-slate-200 p-1.5 text-electric-600 hover:bg-electric-50"
                        aria-label="Edit course"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/courses/${c._id}`, { method: 'DELETE' });
                          await refreshAll();
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        aria-label="Delete course"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. BATCHES */}
        {tab === 'batches' && canAccess('batches') && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-heading text-lg font-bold text-navy-900 mb-4">
                {editingBatchId ? 'Edit Academic Batch' : 'Create Academic Batch'}
              </h2>
              <form onSubmit={handleSaveBatch} className="space-y-3 text-sm">
                <input
                  type="text"
                  required
                  placeholder="Batch Name"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <input
                  type="text"
                  required
                  placeholder="Batch Code (e.g. HSC-B3)"
                  value={batchCode}
                  onChange={(e) => setBatchCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <select
                  value={batchCourseId}
                  onChange={(e) => setBatchCourseId(e.target.value)}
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
                  placeholder="Days (e.g. Sun • Tue • Thu)"
                  value={batchDays}
                  onChange={(e) => setBatchDays(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <input
                  type="text"
                  required
                  placeholder="Time Slot"
                  value={batchTime}
                  onChange={(e) => setBatchTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-electric-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    {editingBatchId ? 'Update Batch' : 'Add Batch'}
                  </button>
                  {editingBatchId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBatchId(null);
                        setBatchName('');
                        setBatchCode('');
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-heading text-lg font-bold text-navy-900 mb-4">
                Active Batches ({batches.length})
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                {batches.map((b) => (
                  <div key={b._id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-bold text-navy-900">
                        {b.name} <span className="text-electric-600">({b.code})</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {b.scheduleDays} • {b.timeSlot} • {b.mode}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBatchId(b._id);
                          setBatchName(b.name);
                          setBatchCode(b.code);
                          setBatchCourseId(b.courseId);
                          setBatchDays(b.scheduleDays);
                          setBatchTime(b.timeSlot);
                        }}
                        className="text-electric-600 p-1.5"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/batches/${b._id}`, { method: 'DELETE' });
                          await refreshAll();
                        }}
                        className="text-rose-600 p-1.5"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. MANAGE STUDENTS */}
        {tab === 'students' && canAccess('students') && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-heading text-lg font-bold text-navy-900 mb-4">
                {editingStudentId ? 'Edit Student & Course Access' : 'Add Student'}
              </h2>
              <form onSubmit={handleSaveStudent} className="space-y-3 text-sm">
                <input
                  type="text"
                  required
                  placeholder="Student Name"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone (01XXXXXXXXX)"
                  value={stuPhone}
                  onChange={(e) => setStuPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={stuEmail}
                  onChange={(e) => setStuEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Class Level"
                  value={stuClass}
                  onChange={(e) => setStuClass(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="School / College"
                  value={stuInstitution}
                  onChange={(e) => setStuInstitution(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <input
                  type="tel"
                  placeholder="Guardian Phone"
                  value={stuGuardian}
                  onChange={(e) => setStuGuardian(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
                <input
                  type="password"
                  required={!editingStudentId}
                  minLength={6}
                  placeholder={
                    editingStudentId ? 'Reset Password (optional)' : 'Password (min 6)'
                  }
                  value={stuPassword}
                  onChange={(e) => setStuPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />

                {editingStudentId && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5 max-h-44 overflow-y-auto text-xs">
                    <p className="font-bold text-navy-900">Unlocked Courses</p>
                    {courses.map((c) => (
                      <label key={c._id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={stuCourses.includes(c._id)}
                          onChange={() =>
                            setStuCourses((prev) =>
                              prev.includes(c._id)
                                ? prev.filter((id) => id !== c._id)
                                : [...prev, c._id]
                            )
                          }
                        />
                        <span>{c.title}</span>
                      </label>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>{editingStudentId ? 'Save Student' : 'Add Student'}</span>
                  </button>
                  {editingStudentId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStudentId(null);
                        setStuName('');
                        setStuPhone('');
                        setStuEmail('');
                      }}
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-heading text-xl font-extrabold text-navy-900 mb-4">
                Registered Students ({students.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2.5 pr-4">Student</th>
                      <th className="py-2.5 pr-4">Code &amp; Class</th>
                      <th className="py-2.5 pr-4">Enrolled Courses</th>
                      <th className="py-2.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {students.map((st) => (
                      <tr key={st._id}>
                        <td className="py-3 pr-4">
                          <p className="font-bold text-navy-900">{st.name}</p>
                          <p className="text-xs text-slate-500">
                            {st.phone} • {st.email}
                          </p>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-mono-physics text-xs font-bold text-electric-700">
                            {st.studentCode}
                          </p>
                          <p className="text-xs text-slate-500">{st.classLevel}</p>
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {st.enrolledCourseIds.length} unlocked course(s)
                        </td>
                        <td className="py-3 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch('/api/admin/students', {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  studentId: st._id,
                                  status: st.status === 'active' ? 'inactive' : 'active',
                                }),
                              });
                              await refreshAll();
                            }}
                            className={cn(
                              'rounded-full px-2.5 py-1 text-xs font-bold capitalize',
                              st.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                            )}
                          >
                            {st.status}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStudentId(st._id);
                              setStuName(st.name);
                              setStuPhone(st.phone);
                              setStuEmail(st.email);
                              setStuClass(st.classLevel);
                              setStuInstitution(st.institution);
                              setStuGuardian(st.guardianPhone);
                              setStuCourses(st.enrolledCourseIds);
                            }}
                            className="rounded-lg border border-slate-200 p-1.5 text-electric-600"
                            aria-label="Edit student"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/students?studentId=${st._id}`, {
                                method: 'DELETE',
                              });
                              await refreshAll();
                            }}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600"
                            aria-label="Delete student"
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
          </div>
        )}

        {/* 6, 7, 8: CONTENT, EXAMS, CMS */}
        {(tab === 'content' || tab === 'exams' || tab === 'cms') && (
          <AdminAcademicTabs
            tab={tab}
            canAccess={canAccess}
            courses={courses}
            lessons={lessons}
            materials={materials}
            exams={exams}
            results={results}
            notices={notices}
            testimonials={testimonials}
            banners={banners}
            onRefresh={refreshAll}
            onFeedback={setFeedback}
          />
        )}

        {/* 9, 10, 11: INQUIRIES, SITE SETTINGS, SUPER ADMIN CONTROL */}
        {(tab === 'inquiries' || tab === 'settings' || tab === 'super_admin') && (
          <SuperAdminTabs
            tab={tab}
            currentUser={props.currentUser}
            inquiries={inquiries}
            settings={settings}
            admins={admins}
            systemOverview={systemOverview}
            onRefresh={refreshAll}
            onFeedback={setFeedback}
          />
        )}
      </div>
    </div>
  );
}
