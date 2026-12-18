'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLink,
  FileText,
  Github,
  Image,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRound,
  X,
} from 'lucide-react';
import { BrandMark, IconButton, ThemeToggle } from '@/components/ui';
import { SITE_NAME } from '@/config/site.config';
import { cn } from '@/lib/cn';

const sections = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/profile', label: 'Profile & Background', icon: UserRound },
  { href: '/admin/disciplines', label: 'Expertise', icon: Layers },
  { href: '/admin/github', label: 'GitHub', icon: Github },
  { href: '/admin/media', label: 'Media Library', icon: Image },
  { href: '/admin/resume', label: 'Résumé', icon: FileText },
  { href: '/admin/messages', label: 'Contact Inbox', icon: Inbox },
  { href: '/admin/settings', label: 'Site Settings', icon: Settings },
];

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,#0009F2)]';

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const activeSection =
    sections.find(({ href }) => href === pathname) ?? sections[0];
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    function closeOnDesktop() {
      if (desktop.matches) drawer.current?.close();
    }
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  async function logout() {
    setSigningOut(true);
    setLogoutError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      window.location.replace('/admin/login');
    } catch {
      setLogoutError('Sign-out failed. Please try again.');
      setSigningOut(false);
    }
  }

  function navigation(iconOnly = false, closeDrawer = false) {
    return (
      <nav aria-label="Admin navigation" className="flex flex-col divide-y divide-[var(--vi-outline-variant,var(--color-border))] border-b border-[var(--vi-outline-variant,var(--color-border))]">
        {sections.map(({ href, label, icon: Icon }) => {
          const active = href === activeSection.href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              title={iconOnly ? label : undefined}
              onClick={closeDrawer ? () => drawer.current?.close() : undefined}
              className={cn(
                'flex min-h-11 items-center gap-2.5 rounded-none px-3.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors duration-[120ms]',
                focusRing,
                active
                  ? 'bg-[#0009F2] text-white'
                  : 'text-[var(--vi-ink-variant,var(--color-text-secondary))] hover:bg-[var(--vi-surface-low,var(--color-surface-elevated))] hover:text-[var(--vi-ink,var(--color-text-primary))]',
                iconOnly && 'justify-center px-0',
              )}
            >
              <Icon size={15} className="shrink-0" aria-hidden="true" />
              <span className={iconOnly ? 'sr-only' : undefined}>{label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div
      className={cn(
        'min-h-screen bg-[var(--vi-surface,var(--color-bg))] text-[var(--vi-ink,var(--color-text-primary))] lg:grid',
        collapsed
          ? 'lg:grid-cols-[56px_minmax(0,1fr)]'
          : 'lg:grid-cols-[224px_minmax(0,1fr)]',
      )}
    >
      <aside className="sticky top-0 hidden h-screen flex-col overflow-y-auto border-r border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] lg:flex">
        <div
          className={cn(
            'flex h-14 shrink-0 items-center border-b border-[var(--vi-outline-variant,var(--color-border))]',
            collapsed ? 'justify-center' : 'justify-between pl-3.5 pr-2',
          )}
        >
          {!collapsed && (
            <span className="inline-flex items-center gap-2 whitespace-nowrap font-headline text-sm font-medium tracking-[-0.01em]">
              <BrandMark variant="primary" size={20} decorative />
              <span>{SITE_NAME}</span>
            </span>
          )}
          <IconButton
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </IconButton>
        </div>
        {navigation(collapsed)}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-2 border-b border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <IconButton
              className="lg:hidden"
              aria-label="Open admin menu"
              aria-haspopup="dialog"
              aria-controls="admin-menu"
              onClick={() => drawer.current?.showModal()}
            >
              <Menu size={17} />
            </IconButton>
            <h1 className="min-w-0 font-display text-base font-medium tracking-tight sm:text-lg">
              {activeSection.label}
            </h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Public site"
              className={cn(
                'flex h-9 items-center gap-1.5 rounded-none border border-[var(--vi-outline-variant,var(--color-border))] px-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--vi-ink-variant,var(--color-text-secondary))] transition-colors hover:border-[var(--vi-accent,#0009F2)] hover:text-[var(--vi-accent,#0009F2)]',
                focusRing,
              )}
            >
              <span className="hidden sm:inline">Public site</span>
              <ExternalLink size={14} aria-hidden="true" />
            </Link>
            <ThemeToggle />
            <IconButton
              title="Sign out"
              aria-label={signingOut ? 'Signing out' : 'Sign out'}
              disabled={signingOut}
              onClick={logout}
            >
              <LogOut size={16} />
            </IconButton>
          </div>
        </header>

        <dialog
          ref={drawer}
          id="admin-menu"
          aria-labelledby="admin-menu-title"
          className="fixed inset-y-0 left-0 right-auto m-0 h-full max-h-none w-[min(18rem,85vw)] rounded-none border-r border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] text-[var(--vi-ink,var(--color-text-primary))] backdrop:bg-black/60 lg:hidden"
        >
          <div className="flex h-14 items-center justify-between border-b border-[var(--vi-outline-variant,var(--color-border))] px-3.5">
            <span
              id="admin-menu-title"
              className="inline-flex items-center gap-2 font-headline text-sm font-medium"
            >
              <BrandMark variant="primary" size={20} decorative />
              <span>{SITE_NAME}</span>
            </span>
            <IconButton
              aria-label="Close admin menu"
              onClick={() => drawer.current?.close()}
            >
              <X size={17} />
            </IconButton>
          </div>
          {navigation(false, true)}
        </dialog>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-5xl px-4 py-6 [overflow-wrap:anywhere] focus:outline-none sm:px-6 lg:px-8"
        >
          {logoutError && (
            <p
              role="alert"
              className="mb-4 border border-[var(--vi-error,#BA1A1A)] px-3 py-2 font-mono text-xs text-[var(--vi-error,#BA1A1A)]"
            >
              {logoutError}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
