import { NextRequest, NextResponse } from 'next/server';
import { registerStudentAccount } from '@/lib/db-service';
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  signSessionToken,
} from '@/lib/auth';
import { isValidBDPhone } from '@/lib/utils';
import { jsonError } from '@/lib/api-helpers';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, 'auth-register', 15, 60_000);
  if (limited) return limited;

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    const classLevel = String(body.classLevel || 'HSC 1st Year').trim();
    const academicBatch = String(body.academicBatch || 'General Batch').trim();
    const institution = String(body.institution || '').trim();
    const guardianPhone = String(body.guardianPhone || '').trim();

    if (!name || !email || !phone || password.length < 6) {
      return jsonError(
        'Name, email, valid phone number, and password (min 6 characters) are required.',
        400
      );
    }

    if (!isValidBDPhone(phone)) {
      return jsonError('Please enter a valid 11-digit Bangladeshi phone number (01XXXXXXXXX).', 400);
    }

    const { user } = await registerStudentAccount({
      name,
      email,
      phone,
      password,
      classLevel,
      academicBatch,
      institution,
      guardianPhone,
    });

    const sessionUser = {
      userId: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    const token = await signSessionToken(sessionUser);
    const response = NextResponse.json({ user: sessionUser }, { status: 201 });
    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    return jsonError(message, 400);
  }
}
