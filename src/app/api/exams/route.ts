import { NextRequest, NextResponse } from 'next/server';
import { createExam, listExams } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const courseId = request.nextUrl.searchParams.get('courseId') || undefined;
    const exams = await listExams(courseId);
    return NextResponse.json({ exams });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load exams', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('exams');
  if (error) return error;

  try {
    const body = await request.json();
    const exam = await createExam(body);
    return NextResponse.json({ exam }, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to create exam', 400);
  }
}
