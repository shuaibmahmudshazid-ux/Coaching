import { NextRequest, NextResponse } from 'next/server';
import { createCourse, listCourses } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const includeAll = request.nextUrl.searchParams.get('all') === 'true';
    const courses = await listCourses(includeAll);
    return NextResponse.json({ courses });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load courses', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('courses');
  if (error) return error;

  try {
    const body = await request.json();
    const course = await createCourse(body);
    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to create course', 400);
  }
}
