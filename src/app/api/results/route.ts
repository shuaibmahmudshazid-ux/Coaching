import { NextRequest, NextResponse } from 'next/server';
import { deleteResult, listResults, updateResultByAdmin } from '@/lib/db-service';
import { getCurrentSession } from '@/lib/auth';
import { isAdminRole } from '@/lib/utils';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const session = await getCurrentSession();
    const mine = request.nextUrl.searchParams.get('mine') === 'true';

    if (mine) {
      if (!session) return jsonError('Authentication required.', 401);
      const results = await listResults({ studentUserId: session.userId });
      return NextResponse.json({ results });
    }

    const publishedOnly = !isAdminRole(session?.role);
    const results = await listResults({ publishedOnly });
    return NextResponse.json({ results });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load results', 500);
  }
}

export async function PATCH(request: NextRequest) {
  const { error } = await requireAdmin('results');
  if (error) return error;

  try {
    const body = await request.json();
    const id = String(body.id || '');
    if (!id) return jsonError('id is required', 400);
    const updated = await updateResultByAdmin(id, {
      isPublished:
        body.isPublished !== undefined ? Boolean(body.isPublished) : undefined,
      obtainedMarks:
        body.obtainedMarks !== undefined ? Number(body.obtainedMarks) : undefined,
      totalMarks:
        body.totalMarks !== undefined ? Number(body.totalMarks) : undefined,
    });
    if (!updated) return jsonError('Result not found', 404);
    return NextResponse.json({ result: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update result', 400);
  }
}

export async function DELETE(request: NextRequest) {
  const { error } = await requireAdmin('results');
  if (error) return error;

  try {
    const id = request.nextUrl.searchParams.get('id') || '';
    if (!id) return jsonError('id is required', 400);
    const ok = await deleteResult(id);
    if (!ok) return jsonError('Result not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete result', 500);
  }
}
