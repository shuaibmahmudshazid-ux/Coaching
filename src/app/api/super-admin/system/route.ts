import { NextRequest, NextResponse } from 'next/server';
import {
  exportSanitizedDatabase,
  getSystemOverview,
  markAllCourseFeesOfficial,
  syncYouTubeSeedLessons,
  updateAdminAccount,
} from '@/lib/db-service';
import { jsonError, requireSuperAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  try {
    if (request.nextUrl.searchParams.get('export') === 'true') {
      const dump = await exportSanitizedDatabase();
      return new NextResponse(JSON.stringify(dump, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="physicsphere-backup-${new Date()
            .toISOString()
            .slice(0, 10)}.json"`,
        },
      });
    }

    const overview = await getSystemOverview();
    return NextResponse.json({ overview });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to fetch system status', 500);
  }
}

export async function POST(request: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error) return error;

  try {
    const body = await request.json();
    const action = String(body.action || '');

    if (action === 'sync_youtube_lessons') {
      const res = await syncYouTubeSeedLessons();
      return NextResponse.json({ success: true, ...res });
    }

    if (action === 'mark_fees_official') {
      const res = await markAllCourseFeesOfficial();
      return NextResponse.json({ success: true, ...res });
    }

    if (action === 'update_own_credentials') {
      if (body.password && String(body.password).length < 6) {
        return jsonError('New password must be at least 6 characters.', 400);
      }
      const updated = await updateAdminAccount(
        session.userId,
        {
          name: body.name,
          email: body.email,
          phone: body.phone,
          password: body.password || undefined,
        },
        session.userId
      );
      return NextResponse.json({ success: true, admin: updated });
    }

    return jsonError('Unsupported Super Admin system action.', 400);
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'System action failed', 400);
  }
}
