import React from 'react';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getCurrentSession } from '@/lib/auth';
import { isAdminRole } from '@/lib/utils';
import {
  getAdminAnalytics,
  getAdminPermissionsByUserId,
  getSiteSettings,
  getSystemOverview,
  listAdminsWithUsers,
  listBanners,
  listBatches,
  listContactInquiries,
  listCourses,
  listEnrollments,
  listExams,
  listLessons,
  listNotices,
  listResults,
  listStudentsWithUsers,
  listStudyMaterials,
  listTestimonials,
} from '@/lib/db-service';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Super Admin Control Center',
};

export default async function AdminPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect('/login?next=/admin');
  }
  if (!isAdminRole(session.role)) {
    redirect('/portal');
  }

  const isSuperAdmin = session.role === 'super_admin';

  const [
    permissions,
    stats,
    courses,
    batches,
    enrollments,
    students,
    lessons,
    materials,
    exams,
    results,
    notices,
    testimonials,
    banners,
    inquiries,
    settings,
    admins,
    systemOverview,
  ] = await Promise.all([
    isSuperAdmin ? Promise.resolve(['all']) : getAdminPermissionsByUserId(session.userId),
    getAdminAnalytics(),
    listCourses(true),
    listBatches(),
    listEnrollments(),
    listStudentsWithUsers(),
    listLessons(),
    listStudyMaterials(),
    listExams(),
    listResults(),
    listNotices(true),
    listTestimonials(true),
    listBanners(true),
    listContactInquiries(),
    getSiteSettings(),
    isSuperAdmin ? listAdminsWithUsers() : Promise.resolve([]),
    isSuperAdmin
      ? getSystemOverview()
      : Promise.resolve({ storageMode: 'restricted', counts: {} }),
  ]);

  return (
    <AdminDashboardClient
      currentUser={session}
      adminPermissions={permissions}
      initialStats={stats}
      initialCourses={courses}
      initialBatches={batches}
      initialEnrollments={enrollments}
      initialStudents={students}
      initialLessons={lessons}
      initialMaterials={materials}
      initialExams={exams}
      initialResults={results}
      initialNotices={notices}
      initialTestimonials={testimonials}
      initialBanners={banners}
      initialInquiries={inquiries}
      initialSettings={settings}
      initialAdmins={admins}
      initialSystemOverview={systemOverview}
    />
  );
}
