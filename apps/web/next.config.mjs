import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/**
 * Report-only CSP. Enforced headers below are the baseline; this policy is
 * extended only for origins the browser client actually calls:
 * - Supabase (auth/API, realtime, storage PDF preview iframes)
 * - PostHog EU ingestion and asset host (posthog-js request router)
 * - Sentry ingest (DSN is env-configured; official ingest regions only)
 * - blob workers used by Sentry Session Replay
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "img-src 'self' data: https:",
  "script-src 'self' 'unsafe-inline' https://eu-assets.i.posthog.com",
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://eu.posthog.com https://eu.i.posthog.com https://eu-assets.i.posthog.com https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io",
  "frame-src 'self' https://*.supabase.co",
  "frame-ancestors 'self'",
  "worker-src 'self' blob:",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicy },
        ],
      },
    ];
  },
  transpilePackages: [
    '@yapiops/ai',
    '@yapiops/audit',
    '@yapiops/auth',
    '@yapiops/billing',
    '@yapiops/db',
    '@yapiops/ui',
  ],
  // typedRoutes Next.js 15'te stable; experimental'den root'a taşındı.
  typedRoutes: true,
  images: {
    remotePatterns: [
      // Supabase storage public URLs (e.g. brand assets, signed URLs).
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
  },
};

export default withNextIntl(nextConfig);
