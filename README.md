# porTFolio

Personal AI/ML & Data Science portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Motion, Canvas 2D, and Supabase.

## Features

- **Hero Stage (`#top`)**: Asymmetric architectural-brutalist hero with synchronized opening sequence and the **Code Matrix** (`65 × 35` desktop / `47 × 25` tablet & mobile / `37 × 19` narrow) programmable Canvas 2D pixel matrix featuring Pixel Decode transitions, pointer ripples, scroll dispersion, click-to-advance, pause/play controls, and reduced-motion support.
- **Unified Background (`01 / BACKGROUND`, `#about`)**: Editorial identity card with portrait/monogram fallback and expandable accordions for Education, Experience, Certifications (with private-by-default PDF/image document viewing), and Achievements.
- **Interactive Expertise (`02 / EXPERTISE`, `#skills`)**: Four live client-side mathematical experiments (Logistic Regression, MLP Forward Pass, Gaussian Distribution Statistics, and Scaled Dot-Product Attention) implemented in `src/lib/experiments/`.
- **Open Source (`03 / OPEN SOURCE`, `#open-source`)**: Automatic sync of all public non-fork GitHub repositories, contribution calendar, and admin-managed Live Website URLs (`Live Site ↗`).
- **Contact (`04 / CONTACT`, `#contact`)**: Availability status, 26-platform social profile links, résumé viewer/download, and rate-limited contact form persisted in Supabase.
- **Single-Owner Admin Console (`/admin`)**: Protected CRUD management for Profile & Background, Certifications (with document upload), Expertise, GitHub Live URLs, Media Library, Résumé, Contact Inbox, and Site Settings.

## Tech Stack

- **Frontend**: Next.js 15.5 (App Router), React 19, TypeScript, Tailwind CSS, Motion, HTML5 Canvas 2D
- **Backend & Storage**: Supabase PostgreSQL, Auth, Row Level Security (RLS), Storage (`portfolio-public`, `portfolio-private`)
- **Integrations**: GitHub REST & GraphQL API, Vercel

## Setup & Installation

```bash
npm install
cp .env.example .env.local
```

Configure `.env.local` with your Supabase project keys, owner identity (`PORTFOLIO_OWNER_EMAIL`, `PORTFOLIO_OWNER_USER_ID`), and optional GitHub / Resend credentials. Apply SQL migrations in `supabase/migrations/` in filename order via Supabase SQL Editor.

## Commands

```bash
npm run dev        # Start local development server
npm run lint       # Run ESLint (--max-warnings 0)
npm run typecheck  # Run Next typegen + TypeScript check
npm test           # Run all unit test suites (tests/unit/)
npm run build      # Build production bundle
npm start          # Start production server
npm run test:e2e:all # Run Playwright E2E regression suites
```

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, Code Matrix rendering, experiments, and database design
- [DEVELOPMENT.md](./DEVELOPMENT.md) — Local development, testing, migrations, and Vercel deployment workflow
- [SECURITY.md](./SECURITY.md) — Authentication, RLS, upload validation, rate limiting, and security headers

## Vercel Deployment

- Leave **Root Directory** at the repository root (`.`).
- Configure all variables from `.env.example` in Vercel Project Settings, setting `NEXT_PUBLIC_SITE_URL` to your production `https://` origin.
