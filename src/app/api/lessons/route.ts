import { NextRequest, NextResponse } from 'next/server';
import { createLesson, getStudentPortalData, listLessons } from '@/lib/db-service';
import { getCurrentSession } from '@/lib/auth';
import { isAdminRole } from '@/lib/utils';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const courseId = request.nextUrl.searchParams.get('courseId') || undefined;
    const freeOnly = request.nextUrl.searchParams.get('freeOnly') === 'true';
    const session = await getCurrentSession();

    const allLessons = await listLessons({ courseId, freeOnly });
    if (isAdminRole(session?.role) || freeOnly) {
      return NextResponse.json({ lessons: allLessons });
    }

    if (session?.role === 'student') {
      const portal = await getStudentPortalData(session.userId);
      const enrolledIds = new Set((portal?.myCourses ?? []).map((c) => c._id));
      const allowed = allLessons.filter((l) => l.isFreeTrial || enrolledIds.has(l.courseId));
      return NextResponse.json({ lessons: allowed });
    }

    // Unauthenticated visitors only see free trial lessons
    return NextResponse.json({ lessons: allLessons.filter((l) => l.isFreeTrial) });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load lessons', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('lessons');
  if (error) return error;

  try {
    const body = await request.json();
    const lesson = await createLesson(body);
    return NextResponse.json({ lesson }, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to create lesson', 400);
  }
}
