import { NextRequest, NextResponse } from 'next/server';
import { deleteEnrollment, reviewEnrollment } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('enrollments');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const status = body.status;
    if (status !== 'approved' && status !== 'rejected') {
      return jsonError('Status must be approved or rejected.', 400);
    }
    const enrollment = await reviewEnrollment(id, status, String(body.adminNote || ''));
    if (!enrollment) return jsonError('Enrollment request not found', 404);
    return NextResponse.json({ enrollment });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update enrollment', 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('enrollments');
  if (error) return error;

  try {
    const { id } = await context.params;
    const ok = await deleteEnrollment(id);
    if (!ok) return jsonError('Enrollment not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete enrollment', 500);
  }
}
