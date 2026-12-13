import { NextRequest, NextResponse } from 'next/server';
import { deleteBatch, updateBatch } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('batches');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const batch = await updateBatch(id, body);
    if (!batch) return jsonError('Batch not found', 404);
    return NextResponse.json({ batch });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update batch', 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('batches');
  if (error) return error;

  try {
    const { id } = await context.params;
    const ok = await deleteBatch(id);
    if (!ok) return jsonError('Batch not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete batch', 500);
  }
}
