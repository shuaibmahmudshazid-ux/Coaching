import { NextRequest, NextResponse } from 'next/server';
import { deleteCourse, getCourseBySlugOrId, updateCourse } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const course = await getCourseBySlugOrId(id);
    if (!course) return jsonError('Course not found', 404);
    return NextResponse.json({ course });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to fetch course', 500);
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('courses');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateCourse(id, body);
    if (!updated) return jsonError('Course not found', 404);
    return NextResponse.json({ course: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update course', 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('courses');
  if (error) return error;

  try {
    const { id } = await context.params;
    const deleted = await deleteCourse(id);
    if (!deleted) return jsonError('Course not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete course', 500);
  }
}
