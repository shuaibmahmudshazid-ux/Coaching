import React from 'react';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getCurrentSession } from '@/lib/auth';
import { getStudentPortalData } from '@/lib/db-service';
import { isAdminRole } from '@/lib/utils';
import { StudentPortalClient } from '@/components/portal/StudentPortalClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Student Portal',
};

export default async function StudentPortalPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect('/login?next=/portal');
  }
  if (isAdminRole(session.role)) {
    redirect('/admin');
  }

  const portalData = await getStudentPortalData(session.userId);
  if (!portalData) {
    redirect('/login');
  }

  return <StudentPortalClient initialData={portalData} />;
}
