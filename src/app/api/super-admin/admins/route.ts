import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminAccount,
  deleteAdminAccount,
  listAdminsWithUsers,
  updateAdminAccount,
} from '@/lib/db-service';
import { isValidBDPhone } from '@/lib/utils';
import { jsonError, requireSuperAdmin } from '@/lib/api-helpers';

export async function GET() {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  try {
    const admins = await listAdminsWithUsers();
    return NextResponse.json({ admins });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to list admins', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    const role = body.role === 'super_admin' ? 'super_admin' : 'admin';
    const designation = String(body.designation || 'Sector Administrator').trim();
    const permissions = Array.isArray(body.permissions)
      ? body.permissions.map(String)
      : [];

    if (!name || !email || !phone || password.length < 6) {
      return jsonError(
        'Name, email, phone, and password (min 6 chars) are required.',
        400
      );
    }
    if (!isValidBDPhone(phone)) {
      return jsonError('Please provide a valid 11-digit BD phone number (01XXXXXXXXX).', 400);
    }

    const admin = await createAdminAccount({
      name,
      email,
      phone,
      password,
      role,
      designation,
      permissions,
    });
    return NextResponse.json({ admin }, { status: 201 });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to create admin', 400);
  }
}

export async function PATCH(request: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const userId = String(body.userId || '').trim();
    if (!userId) return jsonError('userId is required.', 400);

    if (body.password && String(body.password).length < 6) {
      return jsonError('Password must be at least 6 characters.', 400);
    }

    const updated = await updateAdminAccount(
      userId,
      {
        name: body.name,
        email: body.email,
        phone: body.phone,
        password: body.password || undefined,
        role: body.role,
        isActive: body.isActive,
        designation: body.designation,
        permissions: Array.isArray(body.permissions)
          ? body.permissions.map(String)
          : undefined,
      },
      session.userId
    );
    if (!updated) return jsonError('Admin account not found.', 404);
    return NextResponse.json({ admin: updated });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to update admin', 400);
  }
}

export async function DELETE(request: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error) return error;

  try {
    const userId = request.nextUrl.searchParams.get('userId') || '';
    if (!userId) return jsonError('userId query param is required.', 400);
    const ok = await deleteAdminAccount(userId, session.userId);
    if (!ok) return jsonError('Admin account not found.', 404);
    return NextResponse.json({ success: true });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to delete admin', 400);
  }
}
