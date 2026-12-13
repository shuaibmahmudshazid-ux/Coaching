import { NextRequest, NextResponse } from 'next/server';
import { deleteTestimonial, updateTestimonial } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('testimonials');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateTestimonial(id, body);
    if (!updated) return jsonError('Testimonial not found', 404);
    return NextResponse.json({ testimonial: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update testimonial', 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('testimonials');
  if (error) return error;

  try {
    const { id } = await context.params;
    const ok = await deleteTestimonial(id);
    if (!ok) return jsonError('Testimonial not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete testimonial', 500);
  }
}
