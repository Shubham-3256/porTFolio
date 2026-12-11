# Visible Intelligence — Personal AI/ML & Data Science Portfolio

Personal research and engineering portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Three.js / React Three Fiber, Supabase PostgreSQL/Auth/Storage, and a decoupled mathematical neural engine.

> **Standalone Project Boundary**: `D:\PORTFOLIO\neural-engine` contains the standalone interactive 3D Neural Engine. All portfolio adapters live under `D:\PORTFOLIO\portfolio`.

---

## Key Capabilities

- **Hero Visualization**: Asymmetric editorial landing page featuring an interactive 5-layer (`8 → 14 → 18 → 14 → 4`) Three.js neural stage driven by real mathematical forward propagation (`@neural-engine`) with static SVG fallback and reduced-motion support.
- **Profile & Background**: Published portrait, identity, and accordion records for education, experience, certifications, and achievements.
- **Interactive Scientific Disciplines**: Four client-side demonstrations covering logistic regression, a neural forward pass, empirical distributions, and scaled dot-product attention.
- **Live Open-Source Integration**: Server-side cached GitHub repository data and an optional contribution calendar, with owner-curated repositories and manually entered Live Site URLs.
- **Supabase Backend & Single-Owner Admin Console**: Protected `/admin` dashboard guarded by middleware, SSR session verification (`requireOwnerSession`), per-endpoint API owner verification (`assertOwnerApiSession`), PostgreSQL RLS (`is_portfolio_owner()`), magic-byte verified media/résumé uploads, and private contact inbox with PostgreSQL rate limiting.

---

## Local Development & Verification

```bash
cd portfolio
npm install
npm run dev
```

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Run local development server |
| `npm run build` | Build production `.next` output |
| `npm run start` | Serve production build locally (`http://localhost:3000`) |
| `npm run lint` | Run Next.js ESLint checks |
| `npm run typecheck` | Generate route types and run strict TypeScript validation |

---

## Environment Configuration Summary

See [.env.example](./.env.example) and [docs/PRODUCTION_DEPLOYMENT.md](./docs/PRODUCTION_DEPLOYMENT.md) for the complete variable matrix.

- **Public / Browser-Safe (`NEXT_PUBLIC_*`)**:
  - `NEXT_PUBLIC_SITE_URL` — Canonical production HTTPS origin (never set to `localhost` in production builds).
  - `NEXT_PUBLIC_SUPABASE_URL` — Public Supabase project URL.
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Public anon key (enforces Row Level Security).
  - `NEXT_PUBLIC_CONTACT_BACKEND_ENABLED` — Toggles active contact form submission (`true` / `false`).
- **Strictly Server-Only (NEVER prefix with `NEXT_PUBLIC_`)**:
  - `SUPABASE_SERVICE_ROLE_KEY` — Server-side privileged client used exclusively in backend contact submission & owner helpers.
  - `PORTFOLIO_OWNER_EMAIL` & `PORTFOLIO_OWNER_USER_ID` — Single-owner identity locks.
  - `GITHUB_USERNAME` & `GITHUB_TOKEN` — Server-only GitHub GraphQL contribution token.
  - `RESEND_API_KEY`, `CONTACT_NOTIFICATION_TO`, `CONTACT_NOTIFICATION_FROM` — Optional notification email delivery.

---

## Documentation Index

- [Supabase Setup Guide](./docs/SUPABASE_SETUP.md)
- [Production Deployment & Release Checklist](./docs/PRODUCTION_DEPLOYMENT.md)
- [Security Architecture & Incident Disclosure Policy](./SECURITY.md)
