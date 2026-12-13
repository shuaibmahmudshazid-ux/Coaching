import { NextRequest, NextResponse } from 'next/server';
import { deleteStudyMaterial, updateStudyMaterial } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('materials');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateStudyMaterial(id, body);
    if (!updated) return jsonError('Study material not found', 404);
    return NextResponse.json({ material: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update material', 400);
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
  const { error } = await requireAdmin('materials');
  if (error) return error;

  try {
    const { id } = await context.params;
    const ok = await deleteStudyMaterial(id);
    if (!ok) return jsonError('Study material not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete material', 500);
  }
}
