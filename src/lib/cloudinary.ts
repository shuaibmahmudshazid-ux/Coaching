import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import path from 'path';
import { isServerlessRuntime } from '@/lib/site-url';

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export async function uploadAsset(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<{ url: string; provider: 'cloudinary' | 'local' }> {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');

  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const isImage = mimeType.startsWith('image/');
    const dataUri = `data:${mimeType};base64,${buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'sakibs-physicsphere',
      resource_type: isImage ? 'image' : 'raw',
      public_id: `${Date.now()}-${path.parse(safeName).name}`,
    });

    return { url: result.secure_url, provider: 'cloudinary' };
  }

  if (isServerlessRuntime()) {
    throw new Error(
      'Cloudinary media storage is not configured in this serverless deployment. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET, or paste an external file URL.'
    );
  }

  // Local dev storage fallback when Cloudinary credentials are not provided
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  const finalName = `${Date.now()}-${safeName}`;
  const targetPath = path.join(uploadDir, finalName);
  await fs.writeFile(targetPath, buffer);

  return { url: `/uploads/${finalName}`, provider: 'local' };
}
