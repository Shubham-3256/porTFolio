import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-bg px-6 py-24 text-text-primary"
    >
      <div className="w-full max-w-xl rounded-sm border border-border bg-surface p-8 sm:p-10">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">
          404 / NOT FOUND
        </p>
        <h1 className="mt-3 font-headline text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
          Page not found.
        </h1>
        <p className="mt-3 font-body text-sm leading-relaxed text-text-secondary">
          The requested route does not exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-sm border border-accent bg-accent-fill px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-white transition-colors hover:bg-accent"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
