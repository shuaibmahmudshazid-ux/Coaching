import { NextResponse } from 'next/server';
import { getAdminAnalytics } from '@/lib/db-service';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const stats = await getAdminAnalytics();
    return NextResponse.json({ stats });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load analytics', 500);
  }
}
