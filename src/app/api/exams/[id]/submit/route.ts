import { NextRequest, NextResponse } from 'next/server';
import {
  getExamById,
  getStudentPortalData,
  gradeAndSaveExamSubmission,
} from '@/lib/db-service';
import { getCurrentSession } from '@/lib/auth';
import { isAdminRole } from '@/lib/utils';
import { jsonError } from '@/lib/api-helpers';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const exam = await getExamById(id);
    if (!exam) return jsonError('Exam not found', 404);

    const session = await getCurrentSession();
    if (!exam.isFreeSample && !isAdminRole(session?.role)) {
      if (!session) {
        return jsonError('Please sign in to submit this exam.', 401);
      }
      const portal = await getStudentPortalData(session.userId);
      const enrolledIds = new Set((portal?.myCourses ?? []).map((c) => c._id));
      if (!enrolledIds.has(exam.courseId)) {
        return jsonError('Enrollment required to submit this exam.', 403);
      }
    }

    const body = await request.json();
    const answers = (body.answers ?? {}) as Record<string, number>;
    const studentName = session?.name || String(body.studentName || 'Guest Examinee');
    const studentPhone = session?.phone || String(body.studentPhone || '');

    const graded = await gradeAndSaveExamSubmission({
      examId: id,
      studentUserId: session?.userId,
      studentName,
      studentPhone,
      answers,
    });

    return NextResponse.json(graded, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to grade exam', 400);
  }
}
