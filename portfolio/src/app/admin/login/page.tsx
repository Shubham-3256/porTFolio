import { AdminLoginForm } from '@/features/admin/AdminLoginForm';
import { BrandMark, ThemeToggle } from '@/components/ui';
import { SITE_NAME } from '@/config/site.config';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabaseReady = isSupabaseConfigured();

  const { error } = await searchParams;
  let initialError = '';
  if (error === 'unauthorized') {
    initialError =
      'Access denied: this authenticated account does not match the authorized portfolio owner.';
  } else if (error === 'expired') {
    initialError = 'Your administrative session expired. Please sign in again.';
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--vi-surface,var(--color-bg))] px-4 py-8 text-[var(--vi-ink,var(--color-text-primary))]">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-[var(--vi-outline-variant,var(--color-border))] pb-4">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.06em]">
          <BrandMark variant="primary" size={20} decorative />
          <span>{SITE_NAME} · Admin</span>
        </span>
        <ThemeToggle />
      </div>

      <main id="main-content" tabIndex={-1} className="mx-auto my-auto flex w-full max-w-md items-center justify-center py-8 focus:outline-none">
        <AdminLoginForm
          supabaseReady={supabaseReady}
          initialError={initialError}
        />
      </main>

    </div>
  );
}
