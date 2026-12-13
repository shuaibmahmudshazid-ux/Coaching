import { NextRequest, NextResponse } from 'next/server';
import { createEnrollment, getSiteSettings, listEnrollments } from '@/lib/db-service';
import { getCurrentSession } from '@/lib/auth';
import { isValidBDPhone } from '@/lib/utils';
import { jsonError, requireAdmin } from '@/lib/api-helpers';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function GET() {
  const { error } = await requireAdmin('enrollments');
  if (error) return error;

  try {
    const enrollments = await listEnrollments();
    return NextResponse.json({ enrollments });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load enrollments', 500);
  }
}

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, 'enrollments-post', 25, 60_000);
  if (limited) return limited;

  try {
    const body = await request.json();
    const session = await getCurrentSession();

    const type = body.type === 'free_trial' ? 'free_trial' : 'course_enrollment';
    const settings = await getSiteSettings();
    if (type === 'course_enrollment' && !settings.enrollmentOpen) {
      return jsonError(
        'Course admissions are currently paused by administration. Please check back soon or contact support.',
        403
      );
    }
    if (type === 'free_trial' && !settings.freeTrialOpen) {
      return jsonError(
        'Free trial registration is currently closed by administration.',
        403
      );
    }
    const studentName = String(body.studentName || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const classLevel = String(body.classLevel || '').trim();
    const academicBatch = String(body.academicBatch || '').trim();
    const courseId = String(body.courseId || '').trim();
    const batchId = body.batchId ? String(body.batchId) : undefined;
    const institution = String(body.institution || '').trim();
    const guardianPhone = String(body.guardianPhone || '').trim();

    if (!studentName || !phone || !classLevel || !courseId) {
      return jsonError('Student name, phone number, class, and selected course are required.', 400);
    }

    if (!isValidBDPhone(phone)) {
      return jsonError('Please enter a valid 11-digit Bangladeshi mobile number (01XXXXXXXXX).', 400);
    }

    if (type === 'course_enrollment') {
      if (!email || !institution || !guardianPhone || !academicBatch) {
        return jsonError(
          'Please complete all enrollment fields including email, batch, institution, and guardian phone.',
          400
        );
      }
      if (!isValidBDPhone(guardianPhone)) {
        return jsonError('Please enter a valid 11-digit guardian mobile number.', 400);
      }
    }

    const enrollment = await createEnrollment({
      type,
      userId: session?.userId,
      studentName,
      phone,
      email,
      classLevel,
      academicBatch: academicBatch || 'Free Trial Session',
      courseId,
      batchId,
      institution: institution || 'Prospective Student',
      guardianPhone: guardianPhone || phone,
    });

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : 'Unable to save enrollment request',
      500
    );
  }
}
