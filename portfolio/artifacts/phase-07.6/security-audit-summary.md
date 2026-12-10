# Phase 07.6 — Security Audit Summary

**Scope**: Next.js 14 App Router server & client boundaries, API routes, Supabase RLS/Storage policies, HTTP response headers, and secret hygiene in `D:\PORTFOLIO\portfolio`.

---

## 1. HTTP Security Headers (`next.config.mjs`)

Verified in live HTTP responses against production `next start`:

- `Content-Security-Policy`:
  - **Production**: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://avatars.githubusercontent.com https://*.supabase.co; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-src 'self' https://*.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'` (strictly excludes `'unsafe-eval'`).
  - **Development only** (`NODE_ENV !== 'production'`): Extends `script-src` with `'unsafe-eval'` and `connect-src`/`img-src`/`frame-src` with `localhost` / `127.0.0.1` so `next dev` HMR and local mock verification run without weakening production policy.
  - Eliminated client-side `Function("")` eval violation during Phase 07.6 by extracting pure URL helpers out of client `zod` imports.
- `X-Content-Type-Options`: `nosniff`
- `X-Frame-Options`: `DENY`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=(), browsing-topics=()`
- `Strict-Transport-Security`: Emitted conditionally (`max-age=63072000; includeSubDomains`) only when `NEXT_PUBLIC_SITE_URL` uses `https://`.
- `poweredByHeader`: `false`

---

## 2. Authentication, Authorization & RLS Verification

- **Middleware + Server Session Defense-in-Depth**:
  - Unauthenticated requests to `/admin` return HTTP `307` redirect to `/admin/login`.
  - Every `14/14` `/api/admin/*` route handler invokes `assertOwnerApiSession()` independently of middleware and rejects unauthenticated requests with `401` (`verified` for `/api/admin/projects`, `/api/admin/messages`, `/api/admin/media`, `/api/admin/profile`).
  - Authenticated non-owner accounts are rejected at `/admin/login?error=unauthorized` (`307`/`403` on `/api/admin/*`).
  - Owner login form (`src/components/admin/AdminLoginForm.tsx`) enforces `method="post"` and disables submission until client hydration completes (`data-hydrated="true"`), preventing pre-hydration credential serialization in query strings.
- **Database & Storage RLS (`supabase/migrations/`)**:
  - Verified live against hosted Supabase: anonymous `SELECT` on draft projects, `admin_owners`, and `contact_messages` returns empty/blocked; anonymous `POST` to PostgREST returns rejected/403; anonymous storage uploads are blocked by RLS; private bucket files return non-public on anonymous URLs and succeed via signed URLs; `check_contact_rate_limit` RPC is revoked from `anon`.

---

## 3. Input Validation, Uploads & Public Endpoints

- **`POST /api/contact` (`src/app/api/contact/route.ts`)**:
  - Enforces `application/json` `Content-Type` (verified returning `415 Unsupported Media Type` otherwise).
  - Enforces `16 KB` maximum request payload (verified returning `413 Payload Too Large`).
  - Retains Zod validation, honeypot check, rate limiting, and `service_role` server-side insertion.
- **Admin Media Upload & Signed Assets (`src/app/api/admin/media/route.ts`, `src/lib/services/admin-media.ts`)**:
  - Validates `file.size` before allocating `file.arrayBuffer()` (`413` on oversized payload).
  - Enforces magic-byte verification (rejects spoofed PNGs with `400`) and rejects inline SVG `<script>` / `onload` payloads (tested in `phase07_6.test.ts`).
  - Validates `signedPath` prefix and path-traversal safety (`400` on invalid paths).
- **Résumé Destruction Semantics (`src/app/api/admin/resume/route.ts`, `src/components/admin/ResumeManager.tsx`)**:
  - Added clear distinction between `"Unpublish Links"` (clears profile résumé URLs) and `"Revoke & Delete PDF"` (`?deleteAsset=true`, permanently removes both link and Storage object when the owner wants the PDF binary deleted).

---

## 4. Client Bundle Secret Scan & Dependency Audit

- **Production Bundle Secret Scan**: Scanned `66` built `.next/static/**/*.js` chunks (`verify-phase07-6.mjs`). Result: `bundleLeaks: []` (zero occurrences of `SUPABASE_SERVICE_ROLE_KEY`, `GITHUB_TOKEN`, owner email/ID secrets, or service credentials). Also verified zero secrets in initial HTML and GitHub SSR output.
- **`npm audit --omit=dev` (Production Dependencies Baseline)**:
  - Reported **2 vulnerabilities (1 high, 1 critical)**: `critical` advisories on `next` (`next@14.2.35`) and `high` advisories on nested `node_modules/next/node_modules/postcss`, both resolved only by a breaking major upgrade (`npm audit fix --force` -> `next@16.5.1`). Retained `next@14.2.35` untouched per the Phase 07.6 dependency-lock stability constraint and mitigated exposure via strict route validation, `images.remotePatterns` scoping, disabled public file-system mutations, and CSP. Upgrading Next.js should be prioritized post-freeze.
