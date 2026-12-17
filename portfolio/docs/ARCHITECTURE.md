# Architecture Overview

## Workspace Layout

The application lives inside `portfolio/` (Next.js 15.5 App Router web application, public portfolio, admin console, API routes, and Supabase integration). All computational expertise math modules are self-contained inside `portfolio/src/lib/experiments/`.

## `portfolio/src/` Structure

- `app/` — Next.js App Router pages, layouts, metadata routes (`robots.ts`, `sitemap.ts`, `icon.svg`), `/admin/*`, and `/api/*` route handlers.
- `features/` — Self-contained feature modules separating UI from shared primitives and backend services:
  - `features/hero/` — `HeroSection`, `HeroContent`, `NeuralHero`, `PortfolioCameraRig`, `PortfolioNeuralStage`, and Three.js adapters.
  - `features/background/` — `AboutSection`, `ProfilePortrait`, `BackgroundAccordionList`.
  - `features/expertise/` — `CoreDisciplinesSection`, `DisciplineExplorer`, and the 4 interactive experiment views.
  - `features/github/` — `GitHubSection`, `GitHubProfile`, `GitHubStats`, `ContributionCalendar`, `RepositoryCard`.
  - `features/contact/` — `ContactSection`, `ContactForm`.
  - `features/admin/` — Protected admin dashboard editors and managers.
- `components/` — Genuinely shared presentation primitives (`ui/`, `layout/`, `motion/`).
- `lib/` — Pure business logic, mathematical experiment engines (`experiments/`), data access (`services/`, `supabase/`, `github/`), validation (`validation/`), storage (`storage/`), and route guards (`api/`).
- `config/`, `content/`, `hooks/`, `types/` — Application configuration, static fallbacks, React hooks, and shared TypeScript interfaces.

## Data Flow & Boundaries

1. **Public SSR / ISR (`src/app/page.tsx`)**: Fetches published data via `getPublicPortfolioBundle()` (`src/lib/services/public-content.ts`) with `revalidate = 3600` and an explicit static fallback when Supabase is unconfigured.
2. **Admin Mutations (`/api/admin/*`)**: Verify single-owner authentication via `assertOwnerApiSession()`, validate payloads with Zod (`src/lib/validation/schemas.ts`), mutate via `service_role` Supabase client, and trigger `revalidatePublicPortfolio()`.
3. **Computational vs. Presentation Isolation**:
   - **Computational layer** (`src/lib/experiments/neuralCore.ts`, `deepLearningAdapter.ts`, `attention.ts`, `logisticRegression.ts`, `statistics.ts`): Pure TypeScript math, topology, and forward propagation with zero Three.js dependencies.
   - **Presentation layer** (`src/features/hero/*`, `src/components/ui/brutalist/*`, `src/components/motion/*`): Isolated visual layer ready for the architectural-brutalist redesign and Three.js modular sculpture.
