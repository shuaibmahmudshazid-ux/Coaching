import { NextRequest, NextResponse } from 'next/server';
import {
  createStudyMaterial,
  getStudentPortalData,
  listStudyMaterials,
} from '@/lib/db-service';
import { getCurrentSession } from '@/lib/auth';
import { isAdminRole } from '@/lib/utils';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const courseId = request.nextUrl.searchParams.get('courseId') || undefined;
    const publicOnly = request.nextUrl.searchParams.get('publicOnly') === 'true';
    const session = await getCurrentSession();

    const materials = await listStudyMaterials({ courseId, publicOnly });

    if (isAdminRole(session?.role) || publicOnly) {
      return NextResponse.json({ materials });
    }

    if (session?.role === 'student') {
      const portal = await getStudentPortalData(session.userId);
      const enrolledIds = new Set((portal?.myCourses ?? []).map((c) => c._id));
      return NextResponse.json({
        materials: materials.filter((m) => m.isPublicSample || enrolledIds.has(m.courseId)),
      });
    }

    return NextResponse.json({
      materials: materials.filter((m) => m.isPublicSample),
    });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : 'Failed to load study materials',
      500
    );
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('materials');
  if (error) return error;

  try {
    const body = await request.json();
    const material = await createStudyMaterial(body);
    return NextResponse.json({ material }, { status: 201 });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : 'Failed to create study material',
      400
    );
  }
}
