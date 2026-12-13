import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/auth';
import { getAdminPermissionsByUserId } from '@/lib/db-service';
import { isAdminRole } from '@/lib/utils';
import type { AdminSector, SessionUser } from '@/types';

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function requireSession(): Promise<
  { session: SessionUser; error: null } | { session: null; error: NextResponse }
> {
  const session = await getCurrentSession();
  if (!session) {
    return { session: null, error: jsonError('Authentication required.', 401) };
  }
  return { session, error: null };
}

export async function requireAdmin(
  sector?: AdminSector
): Promise<
  { session: SessionUser; error: null } | { session: null; error: NextResponse }
> {
  const session = await getCurrentSession();
  if (!session) {
    return { session: null, error: jsonError('Authentication required.', 401) };
  }
  if (!isAdminRole(session.role)) {
    return { session: null, error: jsonError('Administrator permission required.', 403) };
  }

  // Super Admin bypasses all sector restrictions and controls every sector
  if (session.role === 'super_admin' || !sector) {
    return { session, error: null };
  }

  const permissions = await getAdminPermissionsByUserId(session.userId);
  if (!permissions.includes('all') && !permissions.includes(sector)) {
    return {
      session: null,
      error: jsonError(
        `Access denied: your admin account does not have permission for the "${sector}" sector.`,
        403
      ),
    };
  }

  return { session, error: null };
}

export async function requireSuperAdmin(): Promise<
  { session: SessionUser; error: null } | { session: null; error: NextResponse }
> {
  const session = await getCurrentSession();
  if (!session) {
    return { session: null, error: jsonError('Authentication required.', 401) };
  }
  if (session.role !== 'super_admin') {
    return {
      session: null,
      error: jsonError('Super Admin privilege is required for this operation.', 403),
    };
  }
  return { session, error: null };
}
