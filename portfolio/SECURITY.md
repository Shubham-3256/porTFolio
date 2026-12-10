# Security Policy & Architecture Overview

## Security Controls Implemented

1. **Single-Owner Authentication & Authorization**
   - Public registration is disabled at Supabase Auth level.
   - Administrative routes enforce defense-in-depth across three layers:
     1. Edge session check (`src/middleware.ts` -> `/admin/*` redirects unauthenticated users and sets `X-Robots-Tag: noindex, nofollow`).
     2. Server component verification (`requireOwnerSession()` in `src/app/admin/(dashboard)/layout.tsx` and `[id]/preview`).
     3. Per-API-route owner assertion (`assertOwnerApiSession()` across all `/api/admin/*` handlers + PostgreSQL `public.is_portfolio_owner()` RLS policies).
   - Non-owner authenticated Supabase accounts are rejected cleanly with HTTP `403` / `?error=unauthorized`.

2. **Database & Storage Isolation (`supabase/migrations/`)**
   - Row Level Security (`RLS`) is enabled on all 19 PostgreSQL tables.
   - Public `anon` clients can read only `publication_status = 'published'` projects/research and `published = true` rows. Drafts, archived records, `profile_private`, `admin_owners`, `contact_messages`, and `contact_rate_limits` are inaccessible to anonymous requests.
   - Storage separates public assets (`portfolio-public`) from private assets (`portfolio-private`). Private assets are served exclusively through short-lived server-generated signed URLs (`expiresInSeconds = 300`).

3. **Upload & Markdown Validation**
   - Uploads require owner authentication, check extension/MIME consistency, enforce file-size caps BEFORE full array allocation (`MAX_IMAGE_UPLOAD_BYTES` 8 MB, `MAX_PDF_UPLOAD_BYTES` 15 MB; note `portfolio-public` bucket limit is 10 MB in migration `202612060002`), and verify binary magic bytes (`PNG`, `JPEG`, `WebP`, `PDF`), blocking SVGs and executables.
   - Case-study Markdown (`SafeMarkdown.tsx`) parses strictly into React nodes without `dangerouslySetInnerHTML`, rejects `javascript:`/`data:` URLs, and uses `rel="noopener noreferrer"` on external anchors.

4. **Public Contact Endpoint Hardening (`POST /api/contact`)**
   - Rejects non-JSON requests (`415`), enforces a `16 KB` raw body cap (`413`), parses strict Zod schemas (`contactApiSubmissionSchema`), drops honeypot bot submissions cleanly, and enforces durable PostgreSQL bucket rate limiting (`5` requests / `15` minutes per salted SHA-256 IP hash) via `check_and_increment_contact_rate_limit` restricted strictly to `service_role`.

5. **HTTP Security Headers (`next.config.mjs`)**
   - Enforces `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, restricted `Permissions-Policy`, and `Strict-Transport-Security` when HTTPS `NEXT_PUBLIC_SITE_URL` is configured.

## Operational Disclosure & Limitations

- **Public Résumé Storage Behavior**: Public storage URLs (`portfolio-public` bucket) remain directly accessible until deleted from storage. Clicking **"Unpublish Links"** removes links across portfolio pages; use **"Revoke & Delete PDF"** (or delete from `/admin/media`) when immediate storage object deletion is required.
- **CSP Inline Exception**: Next.js pre-paint theme initialization & hydration currently permit `'unsafe-inline'` in `script-src`/`style-src`. Nonce-based strict CSP can be added in middleware if hosting on dynamic SSR infrastructure.

## Reporting a Security Issue

Do not open public issues with secret keys or exploit payloads. Rotate exposed credentials immediately via Supabase Project Settings and GitHub Developer Settings before updating deployment environment variables.
