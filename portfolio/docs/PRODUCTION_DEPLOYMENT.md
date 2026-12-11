# Production Deployment & Release Verification Guide

Use this checklist prior to deploying `D:\PORTFOLIO\portfolio` to any public production host.

---

## 1. Environment Configuration Checklist

Configure environment variables in your production hosting dashboard (never upload `.env.local` directly):

| Variable | Visibility | Requirement | Production Guidance |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | Recommended | Set to exact production HTTPS origin (e.g. `https://yourdomain.com`). Omit `localhost` in production. Enables canonical URLs, `sitemap.xml` absolute URLs, and HSTS header. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Required | Your production Supabase project HTTPS URL (`https://<ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Required | Supabase public anon/publishable key. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Required for Contact | Must NEVER start with `NEXT_PUBLIC_`. Keep strictly in server runtime env. |
| `PORTFOLIO_OWNER_EMAIL` | **Server-Only** | Required for Admin | Must match owner email in Supabase Auth and `public.admin_owners`. |
| `PORTFOLIO_OWNER_USER_ID` | **Server-Only** | Strongly Recommended | Exact Supabase Auth UUID of the portfolio owner. |
| `GITHUB_USERNAME` | Server-Only | Optional | GitHub handle for Open Source showcase fallback. |
| `GITHUB_TOKEN` | **Server-Only** | Optional | Read-only classic/fine-grained PAT (`read:user`) used server-side for contribution calendar GraphQL queries. |
| `NEXT_PUBLIC_CONTACT_BACKEND_ENABLED` | Public | Required | Set `true` only once Supabase migrations & `SUPABASE_SERVICE_ROLE_KEY` are live. |
| `RESEND_API_KEY` | **Server-Only** | Optional | Resend API key for inquiry email notifications. |
| `CONTACT_NOTIFICATION_TO` | **Server-Only** | Optional | Recipient email for incoming inquiry alerts. |
| `CONTACT_NOTIFICATION_FROM` | **Server-Only** | Optional | Verified Resend sender identity. |

---

## 2. Database Migration & Seed Verification

Execute all migrations in strict filename order via Supabase SQL Editor or `supabase db push`:

1. `supabase/migrations/202612060001_initial_schema.sql` — Tables, constraints, updated-at triggers, indexes.
2. `supabase/migrations/202612060002_rls_and_storage.sql` — Row Level Security across all tables, `is_portfolio_owner()`, `check_and_increment_contact_rate_limit`, and storage buckets (`portfolio-public`, `portfolio-private`).
3. `supabase/migrations/202612060003_revoke_rpc_anon.sql` — Revokes public execution of rate-limit RPC from `anon` and `authenticated`.
4. Apply all three `20261211` migrations before deploying the new admin. The [Supabase setup guide](SUPABASE_SETUP.md#4-apply-database-migrations) describes the changes and rollback.
5. `supabase/seed.sql` — Initial portfolio seeding for a fresh database.
6. Register the owner account inside **Authentication → Users** (with public user signups disabled) and insert matching `(user_id, email, 'owner')` into `public.admin_owners`.

---

## 3. Production Build & Pre-Release Commands

```bash
cd portfolio
npm ci
npm run lint
npm run typecheck
npm run build
```

*(Note: Production build fetches configured Google Fonts and pre-renders public routes from live Supabase content cleanly.)*

---

## 4. Release Verification Checklist

- [ ] **Git & Secrets**: Confirm `.env.local`, `debug.log`, `.next/`, and scratch test artifacts are excluded from source control (`git status`). Confirm zero server-only credentials appear in `.next/static`.
- [ ] **HTTP Security Headers**: Verify live headers return `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` (when `NEXT_PUBLIC_SITE_URL` starts with `https://`).
- [ ] **SEO & Metadata**: Verify `/robots.txt` blocks `/admin`, `/api/`, and `/design-system`; `/sitemap.xml` includes only `/`; `/icon.svg` and `/favicon.ico` return `200`; unknown slugs return `404`.
- [ ] **Auth & RLS**: Verify `/admin` redirects unauthenticated requests (`307` -> `/admin/login`), `/api/admin/*` rejects unauthenticated calls (`401`), and `anon` PostgREST queries return empty arrays for `draft`/`archived` projects, `contact_messages`, and `profile_private`.
- [ ] **Contact & Uploads**: Verify `POST /api/contact` rejects non-JSON (`415`), oversized payloads (`413`), and enforces PostgreSQL rate limiting (`429` after `5` requests / `15` min). Smoke-test one portrait and one résumé PDF through the deployed upload paths. The app allows images up to 8 MiB and PDFs up to 15 MiB. Verify your host’s request limit before using files of those sizes. [Vercel request limits](https://vercel.com/docs/errors/function_payload_too_large).
- [ ] **Backup & Recovery**: Enable scheduled Supabase PostgreSQL backups (Point-in-Time Recovery or daily snapshot) and retain original high-resolution media/PDFs outside ephemeral build directories before updating storage objects.
