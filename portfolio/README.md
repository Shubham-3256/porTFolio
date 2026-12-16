# Visible Intelligence Portfolio

Personal AI/ML & Data Science portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Three.js, and Supabase.

## Features

- **Cinematic Neural Hero (`#top`)**: Responsive 3D 5-layer MLP visualization (`8 → 14 → 18 → 14 → 4`, 58 neurons, 672 connections) powered by `@neural-engine` with frustum-aware desktop/mobile camera framing, pointer parallax, and SVG fallback.
- **Unified Background (`01 / BACKGROUND`, `#about`)**: Editorial identity card with portrait/monogram fallback and expandable accordions for Education, Experience, Certifications, and Achievements.
- **Interactive Expertise (`02 / EXPERTISE`, `#skills`)**: Four live client-side mathematical experiments (Logistic Regression, `@neural-engine` Forward Pass, Gaussian Distribution Statistics, and Scaled Dot-Product Attention).
- **Open Source (`03 / OPEN SOURCE`, `#open-source`)**: Automatic sync of all public non-fork GitHub repositories, contribution calendar, and admin-managed Live Website URLs (`Live Site ↗`).
- **Contact (`04 / CONTACT`, `#contact`)**: Availability status, 26-platform social profile links, résumé viewer/download, and rate-limited contact form persisted in Supabase.
- **Single-Owner Admin Console (`/admin`)**: Protected CRUD management for Profile & Background, Expertise, GitHub Live URLs, Media Library, Résumé, Contact Inbox, and Site Settings.

## Tech Stack

- **Frontend**: Next.js 15.5 (App Router), React 19, TypeScript, Tailwind CSS, Motion, Three.js / React Three Fiber
- **Backend & Storage**: Supabase PostgreSQL, Auth, Row Level Security (RLS), Storage (`portfolio-public`, `portfolio-private`)
- **Integrations**: GitHub REST & GraphQL API, Vercel

## Setup & Installation

```bash
cd portfolio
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
npm run build      # Run prebuild symlink check + production build
npm start          # Start production server
```

## Vercel Deployment

- Set **Root Directory** to `portfolio` (with *Include source files outside of the Root Directory in the Build Step* enabled so `../neural-engine` is accessible).
- Configure all variables from `.env.example` in Vercel Project Settings, setting `NEXT_PUBLIC_SITE_URL` to your production `https://` origin.
