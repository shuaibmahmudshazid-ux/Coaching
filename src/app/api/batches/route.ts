import { NextRequest, NextResponse } from 'next/server';
import { createBatch, listBatches } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const courseId = request.nextUrl.searchParams.get('courseId') || undefined;
    const batches = await listBatches(courseId);
    return NextResponse.json({ batches });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load batches', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('batches');
  if (error) return error;

  try {
    const body = await request.json();
    const batch = await createBatch(body);
    return NextResponse.json({ batch }, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to create batch', 400);
  }
}
