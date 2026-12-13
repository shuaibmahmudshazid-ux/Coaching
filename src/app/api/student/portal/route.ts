import { NextResponse } from 'next/server';
import { getStudentPortalData } from '@/lib/db-service';
import { jsonError, requireSession } from '@/lib/api-helpers';

export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;

  try {
    const data = await getStudentPortalData(session.userId);
    if (!data) return jsonError('Student profile not found', 404);
    return NextResponse.json(data);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to load student portal', 500);
  }
}
