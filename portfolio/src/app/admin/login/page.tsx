import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { ThemeToggle } from '@/components/ui';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams?: { error?: string; reason?: string };
}) {
  const supabaseReady = isSupabaseConfigured();

  let initialError = '';
  if (searchParams?.error === 'unauthorized') {
    initialError =
      'Access denied: this authenticated account does not match the authorized portfolio owner.';
  } else if (searchParams?.error === 'expired') {
    initialError = 'Your administrative session expired. Please sign in again.';
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-bg px-4 py-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-text-primary">
          Visible Intelligence · Admin
        </span>
        <ThemeToggle />
      </div>

      <main className="mx-auto my-auto flex w-full max-w-md items-center justify-center py-8">
        <AdminLoginForm
          supabaseReady={supabaseReady}
          initialError={initialError}
        />
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center font-mono text-[11px] text-text-muted">
        Protected owner console · RLS &amp; server session enforced
      </footer>
    </div>
  );
}
