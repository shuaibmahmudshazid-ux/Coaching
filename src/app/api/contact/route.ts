import { NextRequest, NextResponse } from 'next/server';
import {
  createContactInquiry,
  deleteContactInquiry,
  listContactInquiries,
  updateContactInquiry,
} from '@/lib/db-service';
import { isValidBDPhone } from '@/lib/utils';
import { jsonError, requireAdmin } from '@/lib/api-helpers';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function GET() {
  const { error } = await requireAdmin('inquiries');
  if (error) return error;

  try {
    const inquiries = await listContactInquiries();
    return NextResponse.json({ inquiries });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to load inquiries', 500);
  }
}

export async function POST(request: NextRequest) {
  const limited = enforceRateLimit(request, 'contact-post', 15, 60_000);
  if (limited) return limited;

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !phone || !subject || !message) {
      return jsonError('Name, phone, subject, and message are required.', 400);
    }
    if (!isValidBDPhone(phone)) {
      return jsonError('Please enter a valid 11-digit Bangladeshi phone number.', 400);
    }

    const inquiry = await createContactInquiry({
      name,
      phone,
      email,
      subject,
      message,
    });
    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Failed to submit inquiry', 500);
  }
}

export async function PATCH(request: NextRequest) {
  const { error } = await requireAdmin('inquiries');
  if (error) return error;

  try {
    const body = await request.json();
    const id = String(body.id || '');
    if (!id) return jsonError('id is required', 400);
    const updated = await updateContactInquiry(id, {
      status: body.status,
      adminNote: body.adminNote,
    });
    if (!updated) return jsonError('Inquiry not found', 404);
    return NextResponse.json({ inquiry: updated });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to update inquiry', 400);
  }
}

export async function DELETE(request: NextRequest) {
  const { error } = await requireAdmin('inquiries');
  if (error) return error;

  try {
    const id = request.nextUrl.searchParams.get('id') || '';
    if (!id) return jsonError('id is required', 400);
    const ok = await deleteContactInquiry(id);
    if (!ok) return jsonError('Inquiry not found', 404);
    return NextResponse.json({ success: true });
  } catch (err) {
    return jsonError(err instanceof Error ? err.message : 'Failed to delete inquiry', 500);
  }
}
