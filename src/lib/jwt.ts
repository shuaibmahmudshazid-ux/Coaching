import { SignJWT, jwtVerify } from 'jose';
import type { SessionUser, UserRole } from '@/types';

export const AUTH_COOKIE_NAME = 'physicsphere_token';

const FALLBACK_DEV_SECRET = 'physicsphere-local-dev-secret-change-in-production-2026';
const PLACEHOLDER_SECRET = 'replace-with-a-strong-random-32-char-secret-key';

let warnedWeakJwtSecret = false;

export function isCustomJwtSecretConfigured(): boolean {
  const secret = process.env.JWT_SECRET?.trim() || '';
  return Boolean(
    secret &&
      secret.length >= 16 &&
      secret !== PLACEHOLDER_SECRET &&
      secret !== FALLBACK_DEV_SECRET
  );
}

function getJwtSecret(): Uint8Array {
  const raw = process.env.JWT_SECRET?.trim() || '';
  const effective =
    !raw || raw === PLACEHOLDER_SECRET ? FALLBACK_DEV_SECRET : raw;

  if (
    !isCustomJwtSecretConfigured() &&
    process.env.NODE_ENV === 'production' &&
    !warnedWeakJwtSecret
  ) {
    warnedWeakJwtSecret = true;
    console.warn(
      "[Sakib's Physicsphere] Security notice: set a strong 32+ character JWT_SECRET in your production environment variables."
    );
  }

  return new TextEncoder().encode(effective);
}

export async function signSessionToken(payload: SessionUser): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.userId || !payload.role) return null;
    return {
      userId: String(payload.userId),
      name: String(payload.name ?? ''),
      email: String(payload.email ?? ''),
      phone: String(payload.phone ?? ''),
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
}
