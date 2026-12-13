import { NextRequest, NextResponse } from 'next/server';
import {
  deleteStudentAccount,
  listStudentsWithUsers,
  registerStudentAccount,
  updateStudentByAdmin,
} from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET() {
  const { error } = await requireAdmin('students');
  if (error) return error;

  try {
    const students = await listStudentsWithUsers();
    return NextResponse.json({ students });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load students', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('students');
  if (error) return error;

  try {
    const body = await request.json();
    const created = await registerStudentAccount(body);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to add student', 400);
  }
}

export async function PATCH(request: NextRequest) {
  const { error } = await requireAdmin('students');
  if (error) return error;

  try {
    const body = await request.json();
    const id = String(body.studentId || '');
    if (!id) return jsonError('studentId is required', 400);
    if (body.newPassword && String(body.newPassword).length < 6) {
      return jsonError('New password must be at least 6 characters.', 400);
    }
    const updated = await updateStudentByAdmin(id, {
      status: body.status,
      enrolledCourseIds: body.enrolledCourseIds,
      name: body.name,
      email: body.email,
      phone: body.phone,
      classLevel: body.classLevel,
      academicBatch: body.academicBatch,
      institution: body.institution,
      guardianPhone: body.guardianPhone,
      newPassword: body.newPassword || undefined,
    });
    if (!updated) return jsonError('Student not found', 404);
    return NextResponse.json({ student: updated });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update student', 400);
  }
}

export async function DELETE(request: NextRequest) {
  const { error } = await requireAdmin('students');
  if (error) return error;

  try {
    const studentId = request.nextUrl.searchParams.get('studentId') || '';
    if (!studentId) return jsonError('studentId is required', 400);
    const ok = await deleteStudentAccount(studentId);
    if (!ok) return jsonError('Student not found', 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to delete student', 500);
  }
}
