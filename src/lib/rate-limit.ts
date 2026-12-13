import { NextRequest, NextResponse } from 'next/server';

const globalForRateLimit = globalThis as unknown as {
  physicsphereRateBuckets?: Map<string, number[]>;
};

const buckets =
  globalForRateLimit.physicsphereRateBuckets ?? new Map<string, number[]>();
if (!globalForRateLimit.physicsphereRateBuckets) {
  globalForRateLimit.physicsphereRateBuckets = buckets;
}

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || '127.0.0.1';
}

export function enforceRateLimit(
  request: NextRequest,
  bucket: string,
  limit: number,
  windowMs = 60_000
): NextResponse | null {
  const now = Date.now();
  const key = `${bucket}:${getClientIp(request)}`;
  const cutoff = now - windowMs;

  const existing = (buckets.get(key) || []).filter((ts) => ts > cutoff);
  if (existing.length >= limit) {
    buckets.set(key, existing);
    return NextResponse.json(
      { error: 'Too many requests. Please wait a moment and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil(windowMs / 1000))),
        },
      }
    );
  }

  existing.push(now);
  buckets.set(key, existing);

  // Prevent unbounded memory growth across long-lived processes
  if (buckets.size > 5000) {
    for (const [k, list] of buckets.entries()) {
      const fresh = list.filter((ts) => ts > cutoff);
      if (fresh.length === 0) buckets.delete(k);
    }
  }

  return null;
}
