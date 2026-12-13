import { NextResponse } from 'next/server';
import { getSystemOverview } from '@/lib/db-service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const overview = await getSystemOverview();
    return NextResponse.json(
      {
        status: 'ok',
        service: "Sakib's Physicsphere",
        timestamp: new Date().toISOString(),
        storageMode: overview.storageMode,
        readiness: overview.readiness,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: 'degraded',
        service: "Sakib's Physicsphere",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Health check failed',
      },
      { status: 500 }
    );
  }
}
