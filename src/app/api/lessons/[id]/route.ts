import { NextRequest, NextResponse } from 'next/server';
import { deleteLesson, updateLesson } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('lessons');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateLesson(id, body);
    if (!updated) return jsonError('Lesson not found', 404);
    return NextResponse.json({ lesson: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update lesson', 400);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PUT(request, context);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('lessons');
  if (error) return error;

  try {
    const { id } = await context.params;
    const ok = await deleteLesson(id);
    if (!ok) return jsonError('Lesson not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete lesson', 500);
  }
}
