const LOCAL_FALLBACK_URL = 'http://localhost:3000';

export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL?.trim(),
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim(),
    process.env.VERCEL_URL?.trim(),
    LOCAL_FALLBACK_URL,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const isLocal = raw.startsWith('localhost') || raw.startsWith('127.0.0.1');
    const withProtocol =
      raw.startsWith('http://') || raw.startsWith('https://')
        ? raw
        : `${isLocal ? 'http' : 'https'}://${raw}`;
    const cleaned = withProtocol.replace(/\/+$/, '');
    try {
      new URL(cleaned);
      return cleaned;
    } catch {
      continue;
    }
  }

  return LOCAL_FALLBACK_URL;
}

export function isCustomSiteUrlConfigured(): boolean {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || '';
  return Boolean(
    siteUrl && !siteUrl.includes('localhost') && !siteUrl.includes('127.0.0.1')
  );
}

export function isServerlessRuntime(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}
