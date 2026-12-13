import { NextRequest, NextResponse } from 'next/server';
import { createNotice, listNotices } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const includeAll = request.nextUrl.searchParams.get('all') === 'true';
    const notices = await listNotices(includeAll);
    return NextResponse.json({ notices });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load notices', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('notices');
  if (error) return error;

  try {
    const body = await request.json();
    const notice = await createNotice(body);
    return NextResponse.json({ notice }, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to publish notice', 400);
  }
}
