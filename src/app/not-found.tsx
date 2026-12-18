import Link from 'next/link';
import { BrandMark } from '@/components/ui';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-[var(--vi-surface,var(--color-bg))] px-6 py-24 text-[var(--vi-ink,var(--color-text-primary))]"
    >
      <div className="w-full max-w-xl rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-8 sm:p-10">
        <div className="mb-4 flex items-center gap-2.5">
          <BrandMark variant="primary" size={20} decorative />
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--vi-accent,#0009F2)]">
            404 / NOT FOUND
          </p>
        </div>
        <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
          Page not found.
        </h1>
        <p className="mt-3 font-body text-sm leading-relaxed text-[var(--vi-ink-variant,var(--color-text-secondary))]">
          The requested route does not exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-none border border-[var(--vi-accent-fill,#0009F2)] bg-[var(--vi-accent-fill,#0009F2)] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#FFFFFF] transition-colors hover:border-[var(--vi-ink,#000000)] hover:bg-[var(--vi-ink,#000000)] hover:text-[var(--vi-surface,#EEECE9)]"
          >
            Return Home →
          </Link>
        </div>
      </div>
    </main>
  );
}
