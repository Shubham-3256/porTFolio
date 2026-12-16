# Development Guide

## Environment Configuration

Copy `.env.example` to `.env.local` inside `portfolio/`:
- **Required for Supabase**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
- **Required for Admin**: `PORTFOLIO_OWNER_EMAIL`, `PORTFOLIO_OWNER_USER_ID` (must match Supabase Auth user and `public.admin_owners`).
- **Optional Integrations**: `GITHUB_USERNAME`, `GITHUB_TOKEN` (read-only PAT for GraphQL contribution calendar), `NEXT_PUBLIC_CONTACT_BACKEND_ENABLED`, `RESEND_API_KEY`, `CONTACT_NOTIFICATION_TO`, `CONTACT_NOTIFICATION_FROM`.
- **Canonical URL**: `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally; `https://...` in production).

Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` / `GITHUB_TOKEN` with `NEXT_PUBLIC_`.

## Database Migrations

Apply SQL files in `supabase/migrations/` in chronological filename order (`202612060001` through `202612110003`) via Supabase SQL Editor or `supabase db push`. Use `supabase/seed.sql` only for fresh database initialization.

## Coding Conventions

- Keep public routes server-rendered where possible; isolate `'use client'` boundaries to interactive leaves.
- Place feature-specific UI in `src/features/<feature>/` and keep `src/components/ui/` strictly for reusable primitives.
- Keep mathematical and validation logic pure inside `src/lib/` with unit test coverage in `tests/unit/`.
- Validate all API inputs with Zod schemas in `src/lib/validation/schemas.ts`.

## Testing & Verification

```bash
npm run lint       # ESLint check (zero warnings allowed)
npm run typecheck  # Next.js typegen + tsc --noEmit
npm test           # Transpiles and executes all suites in tests/unit/
npm run build      # Verifies prebuild symlink + production Next.js build
```
