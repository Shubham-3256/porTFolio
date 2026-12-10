'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Microscope,
  Settings,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import { IconButton, ThemeToggle } from '@/components/ui';
import { cn } from '@/lib/cn';

interface AdminNavItem {
  readonly href: string;
  readonly label: string;
  readonly icon: typeof LayoutDashboard;
}

const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/profile', label: 'Profile', icon: UserCheck },
  { href: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { href: '/admin/research', label: 'Research', icon: Microscope },
  { href: '/admin/disciplines', label: 'Disciplines', icon: Layers },
  { href: '/admin/skills', label: 'Skills', icon: Cpu },
  { href: '/admin/education', label: 'Education', icon: GraduationCap },
  { href: '/admin/experience', label: 'Experience', icon: Briefcase },
  { href: '/admin/certifications', label: 'Certifications', icon: Award },
  { href: '/admin/achievements', label: 'Achievements', icon: Trophy },
  { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { href: '/admin/resume', label: 'Résumé', icon: FileText },
  { href: '/admin/github', label: 'GitHub', icon: Github },
  { href: '/admin/messages', label: 'Messages', icon: Inbox },
  { href: '/admin/settings', label: 'Site Settings', icon: Settings },
];

function resolveSectionTitle(pathname: string): string {
  if (pathname === '/admin/projects/new') return 'New Project';
  if (pathname.startsWith('/admin/projects/') && pathname.endsWith('/edit')) {
    return 'Edit Project';
  }
  const match =
    ADMIN_NAV_ITEMS.find(
      (item) =>
        item.href === pathname ||
        (item.href !== '/admin' && pathname.startsWith(`${item.href}/`)),
    ) ?? ADMIN_NAV_ITEMS[0];
  return match.label;
}

export function AdminShell({
  ownerEmail,
  unreadCount = 0,
  children,
}: {
  ownerEmail: string;
  unreadCount?: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const sectionTitle = resolveSectionTitle(pathname);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Admin sidebar navigation" className="flex flex-col gap-0.5">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === '/admin'
            ? pathname === '/admin'
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex min-h-[38px] items-center justify-between rounded-sm px-3 py-1.5 font-mono text-xs transition-colors',
              active
                ? 'border border-accent/40 bg-surface-elevated text-accent'
                : 'border border-transparent text-text-secondary hover:bg-surface-elevated hover:text-text-primary',
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </span>
            {item.href === '/admin/messages' && unreadCount > 0 && (
              <span className="rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-foreground">
                {unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-bg text-text-primary lg:grid lg:grid-cols-[248px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-border bg-surface/60 lg:flex lg:flex-col lg:justify-between lg:p-4">
        <div className="flex flex-col gap-5">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 border-b border-border pb-4"
          >
            <span
              className="inline-block h-2 w-2 rounded-full bg-signal"
              aria-hidden="true"
            />
            <div className="flex flex-col">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-text-primary">
                Visible Intelligence
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                Admin Console
              </span>
            </div>
          </Link>

          {renderNavLinks()}
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-border pt-4">
          <div className="truncate font-mono text-[11px] text-text-muted" title={ownerEmail}>
            Signed in: <span className="text-text-primary">{ownerEmail}</span>
          </div>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center justify-between rounded-sm border border-border bg-bg px-3 py-1.5 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent hover:text-text-primary"
          >
            <span>View Public Portfolio</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-bg/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <IconButton
                aria-label={mobileNavOpen ? 'Close admin menu' : 'Open admin menu'}
                aria-expanded={mobileNavOpen}
                onClick={() => setMobileNavOpen((prev) => !prev)}
              >
                {mobileNavOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </IconButton>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-signal">
                Admin
              </span>
              <span aria-hidden="true" className="text-border-strong">
                /
              </span>
              <span className="font-headline text-sm font-semibold text-text-primary">
                {sectionTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-[11px] text-text-muted md:inline">
              {ownerEmail}
            </span>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] text-text-secondary transition-colors hover:border-accent hover:text-text-primary sm:inline-flex"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-surface px-3 font-mono text-[11px] uppercase tracking-wider text-text-secondary transition-colors hover:border-accent hover:text-text-primary disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {signingOut ? 'Signing out' : 'Logout'}
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Admin Drawer */}
        {mobileNavOpen && (
          <div className="border-b border-border bg-surface px-4 py-4 lg:hidden">
            {renderNavLinks(() => setMobileNavOpen(false))}
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 font-mono text-[11px] text-text-muted">
              <span className="truncate">{ownerEmail}</span>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent"
              >
                Public Site ↗
              </Link>
            </div>
          </div>
        )}

        <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
