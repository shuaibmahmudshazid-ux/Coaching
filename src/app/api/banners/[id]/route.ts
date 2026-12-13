import { NextRequest, NextResponse } from 'next/server';
import { deleteBanner, updateBanner } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('banners');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateBanner(id, body);
    if (!updated) return jsonError('Banner not found', 404);
    return NextResponse.json({ banner: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update banner', 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('banners');
  if (error) return error;

  try {
    const { id } = await context.params;
    const ok = await deleteBanner(id);
    if (!ok) return jsonError('Banner not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete banner', 500);
  }
}
