import { NextRequest, NextResponse } from 'next/server';
import { getSiteSettings, updateSiteSettings } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to load settings', 500);
  }
}

export async function PUT(request: NextRequest) {
  const { error } = await requireAdmin('settings');
  if (error) return error;

  try {
    const body = await request.json();
    const settings = await updateSiteSettings(body);
    return NextResponse.json({ settings });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to update settings', 400);
  }
}
