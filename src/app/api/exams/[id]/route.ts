import { NextRequest, NextResponse } from 'next/server';
import { deleteExam, getExamById, updateExam } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const exam = await getExamById(id);
    if (!exam) return jsonError('Exam not found', 404);
    return NextResponse.json({ exam });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load exam', 500);
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('exams');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateExam(id, body);
    if (!updated) return jsonError('Exam not found', 404);
    return NextResponse.json({ exam: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update exam', 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('exams');
  if (error) return error;

  try {
    const { id } = await context.params;
    const ok = await deleteExam(id);
    if (!ok) return jsonError('Exam not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete exam', 500);
  }
}
