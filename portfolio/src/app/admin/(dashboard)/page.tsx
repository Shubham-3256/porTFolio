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
    <>
      <ul aria-label="Portfolio summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, href, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="group flex h-full flex-col gap-2 rounded border border-border bg-surface p-3.5 hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              <span className="flex items-center justify-between text-text-muted"><Icon size={17} aria-hidden="true" /><ArrowUpRight size={15} className="group-hover:text-accent" aria-hidden="true" /></span>
              <span className="font-mono text-xl font-semibold tabular-nums">{value}</span>
              <span className="text-sm leading-tight text-text-secondary">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
