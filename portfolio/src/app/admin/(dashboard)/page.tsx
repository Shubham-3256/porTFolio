import Link from 'next/link';
import { ArrowUpRight, Github, Inbox, Layers, UserRound } from 'lucide-react';
import { getAdminOverviewSummary } from '@/lib/services/admin-overview';

export default async function AdminOverviewPage() {
  const overview = await getAdminOverviewSummary();
  const metrics = [
    { label: 'Published background entries', value: overview.background, href: '/admin/profile', icon: UserRound },
    { label: 'Published disciplines', value: overview.disciplines, href: '/admin/disciplines', icon: Layers },
    { label: 'Featured repositories', value: overview.repositories, href: '/admin/github', icon: Github },
    { label: 'Unread messages', value: overview.unread, href: '/admin/messages', icon: Inbox },
  ];

  return (
    <ul
      aria-label="Portfolio summary"
      className="grid grid-cols-1 gap-px border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-outline-variant,var(--color-border))] sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map(({ label, value, href, icon: Icon }, idx) => (
        <li key={href} className="bg-[var(--vi-surface,var(--color-surface))]">
          <Link
            href={href}
            className="group flex h-full flex-col justify-between gap-4 rounded-none p-5 transition-colors hover:bg-[var(--vi-surface-low,var(--color-surface-elevated))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--vi-accent,#0009F2)]"
          >
            <span className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--vi-ink-variant,var(--color-text-muted))]">
              <span className="inline-flex items-center gap-2">
                <Icon size={15} aria-hidden="true" />
                <span>{String(idx + 1).padStart(2, '0')}</span>
              </span>
              <ArrowUpRight
                size={15}
                className="transition-transform duration-150 group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-hover:text-[var(--vi-accent,#0009F2)]"
                aria-hidden="true"
              />
            </span>
            <div className="flex flex-col gap-1">
              <span className="font-display text-3xl font-medium tabular-nums text-[var(--vi-ink,var(--color-text-primary))]">
                {value}
              </span>
              <span className="font-body text-xs text-[var(--vi-ink-variant,var(--color-text-secondary))]">
                {label}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
