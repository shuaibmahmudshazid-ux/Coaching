import { NextRequest, NextResponse } from 'next/server';
import { findUserByIdentifier } from '@/lib/db-service';
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth';
import { jsonError } from '@/lib/api-helpers';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, 'auth-login', 25, 60_000);
  if (limited) return limited;

  try {
    const body = await request.json();
    const identifier = String(body.identifier || body.email || body.phone || '').trim();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return jsonError('Phone/email and password are required.', 400);
    }

    const user = await findUserByIdentifier(identifier);
    if (!user || !user.isActive) {
      return jsonError('Invalid credentials or inactive account.', 401);
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return jsonError('Invalid credentials. Please check your password.', 401);
    }

    const sessionUser = {
      userId: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    const token = await signSessionToken(sessionUser);
    const response = NextResponse.json({ user: sessionUser }, { status: 200 });
    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    return jsonError(message, 500);
  }
}
