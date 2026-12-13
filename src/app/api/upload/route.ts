import { NextRequest, NextResponse } from 'next/server';
import { uploadAsset } from '@/lib/cloudinary';
import { jsonError, requireAdmin } from '@/lib/api-helpers';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
]);

export async function POST(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return jsonError('A valid file is required.', 400);
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return jsonError('File size exceeds the 10 MB limit.', 400);
    }

    const mimeType = file.type || 'application/octet-stream';
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return jsonError(
        'Only JPG, PNG, WebP, GIF, SVG images and PDF documents are supported.',
        400
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploaded = await uploadAsset(buffer, file.name, mimeType);

    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : 'Upload failed', 500);
  }
}
