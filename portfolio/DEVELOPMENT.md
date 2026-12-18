# Development & Deployment Guide

## Prerequisites

- Node.js `22.x`
- npm `10+`
- Supabase project (for live persistence, auth, and storage)
- GitHub username & optional `GITHUB_TOKEN` (for higher REST/GraphQL rate limits and contribution calendar)

## Local Setup

1. Install dependencies:
   ```bash
   cd portfolio
   npm install
   ```
2. Create `.env.local` from `.env.example` and populate:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `PORTFOLIO_OWNER_EMAIL`
   - `PORTFOLIO_OWNER_USER_ID`
   - `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally, `https://...` in production)
   - `CONTACT_IP_SALT`
   - Optional: `GITHUB_USERNAME`, `GITHUB_TOKEN`, `RESEND_API_KEY`
3. Start development server:
   ```bash
   npm run dev
   ```

## Database Migrations

Apply SQL files in `portfolio/supabase/migrations/` in chronological order in the Supabase SQL Editor:
1. `202612060001_initial_schema.sql`
2. `202612060002_rls_and_storage.sql`
3. `202612060003_revoke_rpc_anon.sql`
4. `202612110001_unified_background_and_expertise.sql`
5. `202612110002_featured_repo_live_url.sql`
6. `202612110003_admin_synchronization.sql`
7. `202612180001_certification_documents.sql`

## Quality Gates & Testing

Run the full verification suite before pushing:

```bash
npm run lint
npm run typecheck
npm test
npm audit --omit=dev
npm run build
```

To run the Playwright E2E suites against a local production server:

```bash
npm run start -- -p 3000
# In another shell:
SMOKE_BASE_URL=http://127.0.0.1:3000 npm run test:e2e:all
```

## CI/CD & Vercel Release Workflow

- **CI (`.github/workflows/ci.yml`)**: Automatically runs lint, typecheck, unit tests, `npm audit --omit=dev`, production build, and Playwright Chromium E2E suites on pushes to `main` and `redesign/architectural-brutalism`.
- **Vercel**: Connected to `Shubham-3256/visible-intelligence-portfolio` with Root Directory set to `portfolio`. Preview deployments are generated from feature branches before merging into `main`.
