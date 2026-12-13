import { NextRequest, NextResponse } from 'next/server';
import { createBanner, listBanners } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const includeInactive = request.nextUrl.searchParams.get('all') === 'true';
    const banners = await listBanners(includeInactive);
    return NextResponse.json({ banners });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load banners', 500);
  }
}

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin('banners');
  if (error) return error;

  try {
    const body = await request.json();
    const banner = await createBanner(body);
    return NextResponse.json({ banner }, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to create banner', 400);
  }
}
