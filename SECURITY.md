# Security Policy & Architecture Overview

## Security Controls Implemented

1. **Single-Owner Authentication & Authorization**
   - Public registration is disabled at Supabase Auth level.
   - Administrative routes enforce defense-in-depth across three layers:
     1. Edge session check (`src/middleware.ts` -> `/admin/*` redirects unauthenticated users and sets `X-Robots-Tag: noindex, nofollow`).
     2. Server component verification (`requireOwnerSession()` in `src/app/admin/(dashboard)/layout.tsx`).
     3. Per-API-route owner assertion (`assertOwnerApiSession()` across all `/api/admin/*` handlers + PostgreSQL `public.is_portfolio_owner()` RLS policies).
   - Non-owner authenticated Supabase accounts are rejected cleanly with HTTP `403` / `?error=unauthorized`.

2. **Database & Storage Isolation (`supabase/migrations/`)**
   - Row Level Security (`RLS`) is enabled on all PostgreSQL tables.
   - Public `anon` clients can read only published rows. Drafts, archived records, `profile_private`, `admin_owners`, `contact_messages`, and `contact_rate_limits` are inaccessible to anonymous requests.
   - Storage separates public assets (`portfolio-public`) from private assets (`portfolio-private`). Private assets are served exclusively through short-lived server-generated signed URLs (`expiresInSeconds = 300`).

3. **Upload & URL Validation**
   - Uploads require owner authentication, check extension/MIME consistency, enforce file-size caps before full array allocation (`MAX_IMAGE_UPLOAD_BYTES` 8 MB, `MAX_PDF_UPLOAD_BYTES` 15 MB), and verify binary magic bytes (`PNG`, `JPEG`, `WebP`, `PDF`), blocking SVGs and executables.
   - All external URLs (social links, GitHub live website URLs, credentials) are validated to allow only `http://` or `https://`.

4. **Public Contact Endpoint Hardening (`POST /api/contact`)**
   - Rejects non-JSON requests (`415`), enforces a `16 KB` raw body cap (`413`), parses strict Zod schemas (`contactApiSubmissionSchema`), drops honeypot bot submissions cleanly, and enforces durable PostgreSQL bucket rate limiting (`5` requests / `15` minutes per salted SHA-256 IP hash) via `check_and_increment_contact_rate_limit` restricted strictly to `service_role`.

5. **HTTP Security Headers (`next.config.mjs`)**
   - Enforces `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, restricted `Permissions-Policy`, and `Strict-Transport-Security` when HTTPS `NEXT_PUBLIC_SITE_URL` or Vercel production is active.

## Reporting a Security Issue

Do not open public issues with secret keys or exploit payloads. Rotate exposed credentials immediately via Supabase Project Settings and GitHub Developer Settings before updating deployment environment variables.
