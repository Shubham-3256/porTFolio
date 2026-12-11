# Supabase Setup & Deployment Guide

This guide walks the portfolio owner through provisioning **Supabase** (PostgreSQL, Auth, Row Level Security, Storage), applying the version-controlled migrations and seed data, configuring single-owner authentication, and enabling dynamic content management and contact form persistence.

> **Security Note:** Never commit `.env.local` or paste secret keys (`SUPABASE_SERVICE_ROLE_KEY`, `GITHUB_TOKEN`, or `RESEND_API_KEY`) into public repositories, screenshots, or chat logs.

---

## 1. Create a Supabase Project

1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Select a region geographically close to your visitors and configure a strong database password (stored safely in your password manager).
3. Wait for the database and Auth services to finish initializing.

---

## 2. Obtain Your Project URL & API Keys

In the Supabase Dashboard, open **Project Settings → API**:

1. Copy **Project URL** (`https://<project-ref>.supabase.co`) → `NEXT_PUBLIC_SUPABASE_URL`.
2. Copy the **anon / public key** (`anon` or publishable key) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Copy the **service_role** secret key → `SUPABASE_SERVICE_ROLE_KEY` (keep strictly server-side; never prefix with `NEXT_PUBLIC_`).

---

## 3. Configure `.env.local`

Copy `.env.example` to `.env.local` in `D:\PORTFOLIO\portfolio` and fill in your values:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY

# Authorized Admin Identity (single owner)
PORTFOLIO_OWNER_EMAIL=you@yourdomain.com
PORTFOLIO_OWNER_USER_ID=YOUR_AUTH_USER_UUID

# Optional GitHub Integration
GITHUB_USERNAME=your-github-handle
GITHUB_TOKEN=ghp_optional_server_token

# Enable Public Contact Backend
NEXT_PUBLIC_CONTACT_BACKEND_ENABLED=true
```

---

## 4. Apply Database Migrations

Apply the SQL migrations in exact timestamp order via **Supabase Dashboard → SQL Editor** (or via Supabase CLI `supabase db push` if linked locally):

1. Open and run `supabase/migrations/202612060001_initial_schema.sql`.
   - Creates all portfolio tables (`profile`, `profile_private`, `social_links`, `disciplines`, `skill_categories`, `skills`, `education`, `experience`, `projects`, `project_assets`, `research_entries`, `certifications`, `achievements`, `media_assets`, `featured_github_repos`, `contact_messages`, `contact_rate_limits`, `site_settings`, `admin_owners`), constraints, indexes, and `updated_at` triggers.
2. Open and run `supabase/migrations/202612060002_rls_and_storage.sql`.
   - Enables Row Level Security (`RLS`) on every table.
   - Creates `public.is_portfolio_owner()` ownership helper.
   - Creates `public.check_and_increment_contact_rate_limit(...)` PostgreSQL RPC.
   - Provisions `portfolio-public` (public read, owner write) and `portfolio-private` (owner-only read/write) Storage buckets and storage policies.
3. Open and run `supabase/migrations/202612060003_revoke_rpc_anon.sql`.
   - Explicitly revokes direct execution of `check_and_increment_contact_rate_limit` from `anon` and `authenticated` roles (overriding Supabase default function privileges so only `service_role` may increment rate-limit buckets).
4. Apply `202612110001_unified_background_and_expertise.sql` for portrait alt text, background headings, and expertise action labels.
5. Apply `202612110002_featured_repo_live_url.sql` for manually curated Live Site URLs.
6. Apply `202612110003_admin_synchronization.sql` for atomic profile and social-link saves, the GitHub exclusion view, the canonical settings backfill, and the 15 MiB public Storage bucket limit. It inserts the fourth expertise discipline only when its canonical row is missing.

For an existing database, apply only migrations missing from its migration history. Apply all pending migrations before deploying the admin code. The 20261211 migrations retain historical projects, skills, research, profile metadata, and media. For an application rollback, deploy the prior application first and keep the schema additions in place to preserve edits made after upgrading. If the new SQL interfaces must be removed after rollback, drop `public.hidden_github_repository_names` and `public.save_portfolio_profile(jsonb, jsonb)`. Before undoing the settings backfill or legacy publication changes, recover prior values from a database backup.

---

## 5. Seed Initial Portfolio Content (Idempotent)

1. Open `supabase/seed.sql` in **Supabase SQL Editor** and execute it once.
2. Notice every `INSERT` uses `ON CONFLICT (...) DO NOTHING` and asset existence guards:
   - Running `seed.sql` preserves all 6 existing portfolio projects (`neural-engine`, `uav-trajectory-estimation`, `multi-agent-analyst`, `ecotrack-ai`, `aqi-prediction`, `fastdrop`), verified Neural Engine metrics, disciplines, skills, education, experience, and research entry.
   - Re-running `seed.sql` later will **not** duplicate records or overwrite edits you made inside the Admin Dashboard.

---

## 6. Create the Authorized Owner Account & Disable Public Signups

1. In Supabase Dashboard, open **Authentication → Providers → Email**.
   - Ensure **Email** provider is enabled.
   - Under **User Signups** (**Authentication → Sign In / Providers** or **Auth Settings**), **disable "Allow new users to sign up"** so visitors cannot self-register.
2. Go to **Authentication → Users → Add user → Create new user**:
   - Enter your owner email and a strong password (check **Auto Confirm User**).
   - Copy the generated **User UID** (`UUID`).
3. Put that UUID into `.env.local` as `PORTFOLIO_OWNER_USER_ID` and your email as `PORTFOLIO_OWNER_EMAIL`.
4. Register the owner inside PostgreSQL so database RLS policies (`public.is_portfolio_owner()`) grant owner access exclusively to that account:

```sql
INSERT INTO public.admin_owners (user_id, email, role)
VALUES ('YOUR_AUTH_USER_UUID', 'you@yourdomain.com', 'owner')
ON CONFLICT (user_id) DO NOTHING;
```

> **Multi-User Isolation:** Even if another user exists inside Supabase Auth, both Next.js server guards (`checkIsAuthorizedOwner`) and PostgreSQL RLS (`is_portfolio_owner()`) reject non-owner users cleanly. Ordinary users cannot insert into or update `public.admin_owners`.

---

## 7. Verify Storage Buckets & Policies

In Supabase Dashboard → **Storage**:

- Confirm `portfolio-public` exists and is marked **Public** (used for project screenshots, diagrams, portraits, certificates, published résumé PDFs, and public research PDFs).
- Confirm `portfolio-private` exists and is marked **Private** (used for drafts and non-public owner documents, accessed strictly through time-limited signed URLs generated on the server for the owner).

---

## 8. Verify Row Level Security (RLS)

With the SQL Editor or `curl`:

1. **Anonymous draft protection:** Verify a `SELECT` request using the `anon` key against `/rest/v1/projects?publication_status=eq.draft` returns `[]`.
2. **Contact inbox privacy:** Verify `GET /rest/v1/contact_messages` with the `anon` key returns `[]` or rejects access.
3. **Anonymous write block:** Verify `POST` / `PATCH` / `DELETE` against `/rest/v1/projects` with the `anon` key returns HTTP `401` / `403`.
4. **Private profile protection:** Verify `GET /rest/v1/profile_private` with `anon` returns no rows / unauthorized.

---

## 9. Enable Contact Submissions & Optional Email Notifications

1. Ensure `SUPABASE_SERVICE_ROLE_KEY` is configured in `.env.local`.
2. Set `NEXT_PUBLIC_CONTACT_BACKEND_ENABLED=true`.
3. Inside `/admin/settings`, verify **Enable contact form** is checked.
4. Valid submissions hit `POST /api/contact`, pass Zod validation + honeypot checks + PostgreSQL rate limiting (`5` submissions per `15` minutes per hashed IP), and store into `contact_messages` for review under `/admin/messages`.
5. *(Optional)* To receive email notifications via Resend when new inquiries arrive, also configure `RESEND_API_KEY`, `CONTACT_NOTIFICATION_TO`, and verified sender `CONTACT_NOTIFICATION_FROM`.

---

## 10. Configure GitHub Showcase

1. Open `/admin/github` inside the Admin Dashboard to set your `githubUsername`, profile URL, section visibility, and curated repositories (`featured_github_repos`). Add Live Site URLs manually. Clear the URL to return a card to Source only. A hidden curation row removes the corresponding repository from the public list.
2. *(Optional)* Add a read-only personal access token (`GITHUB_TOKEN`) inside `.env.local` on the server to unlock the contribution activity heatmap graph.

---

## 11. Run Locally

```bash
cd D:\PORTFOLIO\portfolio
npm install
npm run dev
```

- **Public Portfolio:** `http://localhost:3000`
- **Admin Login:** `http://localhost:3000/admin/login`
- **Admin Dashboard:** `http://localhost:3000/admin`
