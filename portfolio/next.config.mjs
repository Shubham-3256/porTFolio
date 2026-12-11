import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isDev = process.env.NODE_ENV !== 'production';

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  isDev
    ? "img-src 'self' data: blob: http://localhost:* http://127.0.0.1:* https://avatars.githubusercontent.com https://*.supabase.co"
    : "img-src 'self' data: blob: https://avatars.githubusercontent.com https://*.supabase.co",
  "font-src 'self' data:",
  isDev
    ? "connect-src 'self' http://localhost:* http://127.0.0.1:* ws://localhost:* ws://127.0.0.1:* https://*.supabase.co wss://*.supabase.co"
    : "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  isDev
    ? "frame-src 'self' http://localhost:* http://127.0.0.1:* https://*.supabase.co"
    : "frame-src 'self' https://*.supabase.co",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: '**.supabase.co' },
    ],
  },
  experimental: {
    externalDir: true,
  },
  async headers() {
    const securityHeaders = [
      { key: 'Content-Security-Policy', value: CONTENT_SECURITY_POLICY },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
      },
    ];

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? '').trim();
    if (siteUrl.startsWith('https://') || process.env.VERCEL === '1') {
      securityHeaders.push({
        key: 'Strict-Transport-Security',
        value: 'max-age=63072000; includeSubDomains',
      });
    }

    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  webpack: (config, { isServer }) => {
    // Prefer portfolio/node_modules for external ../neural-engine files without overriding Next.js internal React
    config.resolve.modules = [
      path.resolve(__dirname, 'node_modules'),
      ...(config.resolve.modules || ['node_modules']),
    ];

    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        three: path.resolve(__dirname, 'node_modules/three'),
        '@react-three/fiber': path.resolve(
          __dirname,
          'node_modules/@react-three/fiber',
        ),
        '@react-three/drei': path.resolve(
          __dirname,
          'node_modules/@react-three/drei',
        ),
      };
    }
    return config;
  },
};

export default nextConfig;
