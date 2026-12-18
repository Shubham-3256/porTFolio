'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Lock, LogIn } from 'lucide-react';
import { BrutalistButton } from '@/components/ui/brutalist';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { ADMIN_INPUT_CLASS, AdminField } from './ui';

export function AdminLoginForm({
  supabaseReady,
  initialError,
}: {
  supabaseReady: boolean;
  initialError?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [errorMessage, setErrorMessage] = useState(initialError ?? '');

  useEffect(() => {
    setHydrated(true);
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supabaseReady || !hydrated) return;

    setLoading(true);
    setErrorMessage('');

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(
          error.message === 'Invalid login credentials'
            ? 'Invalid email or password.'
            : error.message,
        );
        setLoading(false);
        return;
      }

      router.replace('/admin');
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign in right now.',
      );
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-6 sm:p-8">
      <div className="mb-6 flex flex-col gap-1.5 border-b border-[var(--vi-outline-variant,var(--color-border))] pb-4">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-accent,#0009F2)]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Owner Authentication</span>
        </div>
        <h1 className="font-display text-2xl font-medium tracking-tight text-[var(--vi-ink,var(--color-text-primary))]">
          Admin Console Sign-In
        </h1>
        <p className="font-body text-xs leading-relaxed text-[var(--vi-ink-variant,var(--color-text-secondary))]">
          Single-owner administrative access. Public registration is disabled.
        </p>
      </div>

      {!supabaseReady && (
        <div
          role="status"
          className="mb-5 rounded-none border border-[var(--vi-outline-variant,var(--color-border-strong))] bg-[var(--vi-surface-low,var(--color-surface-elevated))] p-3.5 font-mono text-xs leading-relaxed text-[var(--vi-ink-variant,var(--color-text-secondary))]"
        >
          Supabase authentication is not configured yet. Provide{' '}
          <code>NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{' '}
          <code>PORTFOLIO_OWNER_EMAIL</code> in <code>.env.local</code>, then
          create an owner account in Supabase Auth (see{' '}
          <code>docs/SUPABASE_SETUP.md</code>).
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-none border border-[var(--vi-error,#BA1A1A)] bg-[var(--vi-surface-low,var(--color-surface-elevated))] p-3 font-mono text-xs text-[var(--vi-error,#BA1A1A)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form
        method="post"
        data-hydrated={hydrated ? 'true' : 'false'}
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
      >
        <AdminField label="Owner Email" htmlFor="login-email">
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            disabled={!supabaseReady || loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@domain.com"
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        <AdminField label="Password" htmlFor="login-password">
          <input
            id="login-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            disabled={!supabaseReady || loading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        <BrutalistButton
          type="submit"
          variant="primary"
          disabled={!supabaseReady || loading || !hydrated}
          className="mt-1 w-full"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          <span>{loading ? 'Verifying session...' : 'Sign In to Admin'}</span>
        </BrutalistButton>
      </form>

      <div className="mt-6 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.06em] text-[var(--vi-ink-variant,var(--color-text-secondary))] transition-colors hover:text-[var(--vi-accent,#0009F2)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Return to public portfolio</span>
        </Link>
      </div>
    </div>
  );
}
