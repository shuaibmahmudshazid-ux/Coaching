import { NextRequest, NextResponse } from 'next/server';
import { deleteNotice, updateNotice } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('notices');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateNotice(id, body);
    if (!updated) return jsonError('Notice not found', 404);
    return NextResponse.json({ notice: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update notice', 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('notices');
  if (error) return error;

  try {
    const { id } = await context.params;
    const ok = await deleteNotice(id);
    if (!ok) return jsonError('Notice not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete notice', 500);
  }
}
