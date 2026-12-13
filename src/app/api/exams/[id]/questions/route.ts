import { NextRequest, NextResponse } from 'next/server';
import {
  createQuestion,
  deleteQuestion,
  getExamById,
  getStudentPortalData,
  listQuestionsByExam,
  updateQuestion,
} from '@/lib/db-service';
import { getCurrentSession } from '@/lib/auth';
import { isAdminRole } from '@/lib/utils';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const exam = await getExamById(id);
    if (!exam) return jsonError('Exam not found', 404);

    const session = await getCurrentSession();
    const isAdmin = isAdminRole(session?.role);

    if (!exam.isFreeSample && !isAdmin) {
      if (!session) {
        return jsonError('Please log in to access this course exam.', 401);
      }
      const portal = await getStudentPortalData(session.userId);
      const enrolledIds = new Set((portal?.myCourses ?? []).map((c) => c._id));
      if (!enrolledIds.has(exam.courseId)) {
        return jsonError('You must be enrolled in this course to take this exam.', 403);
      }
    }

    const questions = await listQuestionsByExam(id, isAdmin);
    return NextResponse.json({ exam, questions });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load questions', 500);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin('exams');
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const question = await createQuestion({ ...body, examId: id });
    return NextResponse.json({ question }, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to create question', 400);
  }
}

export async function PATCH(request: NextRequest) {
  const { error } = await requireAdmin('exams');
  if (error) return error;

  try {
    const body = await request.json();
    const questionId = String(body.questionId || '');
    if (!questionId) return jsonError('questionId is required', 400);
    const updated = await updateQuestion(questionId, {
      chapterTag: body.chapterTag,
      questionText: body.questionText,
      formulaHint: body.formulaHint,
      options: body.options,
      correctOptionIndex:
        body.correctOptionIndex !== undefined ? Number(body.correctOptionIndex) : undefined,
      marks: body.marks !== undefined ? Number(body.marks) : undefined,
      explanation: body.explanation,
    });
    if (!updated) return jsonError('Question not found', 404);
    return NextResponse.json({ question: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update question', 400);
  }
}

export async function DELETE(request: NextRequest) {
  const { error } = await requireAdmin('exams');
  if (error) return error;

  try {
    const questionId = request.nextUrl.searchParams.get('questionId') || '';
    if (!questionId) return jsonError('questionId is required', 400);
    const ok = await deleteQuestion(questionId);
    if (!ok) return jsonError('Question not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete question', 500);
  }
}
