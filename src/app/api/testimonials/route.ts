import { NextRequest, NextResponse } from 'next/server';
import { createTestimonial, listTestimonials } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const includeAll = request.nextUrl.searchParams.get('all') === 'true';
    const testimonials = await listTestimonials(includeAll);
    return NextResponse.json({ testimonials });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : 'Failed to load testimonials',
      500
    );
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('testimonials');
  if (error) return error;

  try {
    const body = await request.json();
    const testimonial = await createTestimonial(body);
    return NextResponse.json({ testimonial }, { status: 201 });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : 'Failed to add testimonial',
      400
    );
  }
}
