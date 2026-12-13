import { NextRequest, NextResponse } from 'next/server';
import { updateStudentProfile } from '@/lib/db-service';
import { jsonError, requireSession } from '@/lib/api-helpers';

export async function PUT(request: NextRequest) {
  const { session, error } = await requireSession();
  if (error) return error;

  try {
    const body = await request.json();
    if (body.newPassword && String(body.newPassword).length < 6) {
      return jsonError('New password must be at least 6 characters.', 400);
    }

    await updateStudentProfile(session.userId, {
      name: body.name,
      classLevel: body.classLevel,
      institution: body.institution,
      guardianPhone: body.guardianPhone,
      newPassword: body.newPassword || undefined,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to update profile', 400);
  }
}
