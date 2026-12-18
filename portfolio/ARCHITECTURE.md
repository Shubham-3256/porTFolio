# Architecture Overview

## High-Level Structure

`porTFolio` is a single-application Next.js 15.5 App Router project located in `portfolio/`, backed by Supabase (PostgreSQL, Auth, Storage) and GitHub REST/GraphQL APIs.

```
portfolio/
├── public/                    # ./ favicons, brand SVG, custom cursor assets
├── supabase/migrations/       # Ordered PostgreSQL schema, RLS, and storage migrations
├── src/
│   ├── app/                   # App Router pages, admin routes, API route handlers
│   ├── components/            # Shared UI, motion primitives, layout, theme, icons
│   ├── config/                # Site config, brutalist theme tokens, motion config
│   ├── features/
│   │   ├── admin/             # Single-owner CRUD console & managers
│   │   ├── background/        # Unified Profile & Background + Certifications
│   │   ├── contact/           # Contact form, social links, résumé actions
│   │   ├── expertise/         # Interactive mathematical discipline tabs & labs
│   │   ├── github/            # GitHub profile, stats, calendar, repository cards
│   │   └── hero/              # HeroSection + Code Matrix Canvas 2D system
│   └── lib/
│       ├── experiments/       # Pure TypeScript ML/DL/Stats/Attention engines
│       ├── github/            # REST/GraphQL fetchers & in-memory caching
│       ├── supabase/          # SSR/browser/admin clients & repositories
│       └── validation/        # Zod schemas & upload magic-byte validators
└── tests/
    ├── unit/                  # Node test runner unit suites
    └── e2e/                   # Playwright smoke, regression, security & a11y suites
```

## Hero Code Matrix (`src/features/hero/code-matrix/`)

- **High-DPI Canvas 2D Renderer (`CodeMatrix.tsx`)**: Adapts grid density via `ResizeObserver` (`65×35` desktop, `47×25` tablet/mobile, `37×19` narrow) with `devicePixelRatio` scaling up to `2x`.
- **Decode Lifecycle (`decodeEngine.ts`)**: Deterministic state machine (`INITIALIZING` -> `DECODING` -> `SETTLING` -> `HOLDING` -> `DECONSTRUCTING`, plus `PAUSED`), cycling through curated bitmaps in `symbolRegistry.ts` starting with `./` (`CURRENT DIRECTORY`).
- **Interactions**: Fine-pointer ripple highlights (`pointerInteraction.ts`), scroll-driven dispersion (`scrollInfluence.ts`), click/tap-to-advance, pause/play controls, `IntersectionObserver` + `visibilitychange` idle pausing, and `prefers-reduced-motion` static fallback.

## Mathematical Experiments (`src/lib/experiments/`)

- `logisticRegression.ts`: Numerically stable sigmoid, binary cross-entropy, and gradient descent on synthetic 2D clusters.
- `neuralForward.ts`: Local multi-layer perceptron forward pass with hidden activations.
- `statistics.ts`: Normal distribution PDF, sample histogram, mean, and standard deviation.
- `attention.ts`: Scaled dot-product attention (`softmax(QK^T / sqrt(d_k))`) with temperature scaling.

## Admin & Data Flow

- Public pages read published data from Supabase with static fallbacks when environment variables are unconfigured.
- `/admin/*` and `/api/admin/*` are protected by middleware edge checks, `requireOwnerSession()`, `assertOwnerApiSession()`, and PostgreSQL RLS (`public.is_portfolio_owner()`).
- Private certification documents are stored in `portfolio-private` and served only via `/api/certificates/[id]` short-lived signed URLs when both the certification row and `document_public` are enabled.
