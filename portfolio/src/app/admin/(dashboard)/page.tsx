import Link from 'next/link';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderPlus,
  Inbox,
  Microscope,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/ui';
import { getAdminOverviewSummary } from '@/lib/services/admin-overview';
import { requireOwnerSession } from '@/lib/supabase/auth';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const { supabase } = await requireOwnerSession();
  const overview = await getAdminOverviewSummary(supabase);

  const metrics = [
    {
      label: 'Published Projects',
      value: overview.publishedProjects,
      href: '/admin/projects',
    },
    {
      label: 'Draft Projects',
      value: overview.draftProjects,
      href: '/admin/projects?status=draft',
    },
    {
      label: 'Research Entries',
      value: overview.researchEntries,
      href: '/admin/research',
    },
    {
      label: 'Skills Cataloged',
      value: overview.totalSkills,
      href: '/admin/skills',
    },
    {
      label: 'Unread Messages',
      value: overview.unreadMessages,
      href: '/admin/messages',
    },
  ];

  const diagnostics = [
    {
      label: 'Supabase Database & Auth',
      ready: overview.supabaseConfigured,
      detail: overview.supabaseConfigured
        ? 'Connected via environment configuration'
        : 'Missing Supabase URL or publishable key',
    },
    {
      label: 'Service Role (Contact Persistence)',
      ready: overview.serviceRoleConfigured,
      detail: overview.serviceRoleConfigured
        ? 'Server-side secret configured'
        : 'Add SUPABASE_SERVICE_ROLE_KEY to enable public contact storage',
    },
    {
      label: 'Contact Submissions',
      ready: overview.contactBackendActive,
      detail: overview.contactBackendActive
        ? 'Active and storing messages'
        : 'Inactive until service role & site setting are enabled',
    },
    {
      label: 'GitHub Synchronization',
      ready: overview.githubConfigured,
      detail: overview.githubConfigured
        ? 'GitHub username active'
        : 'Configure username inside GitHub manager',
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        eyebrow="Overview"
        title="Portfolio Control Center"
        description="Live repository counts, recent revisions, asset activity, and system readiness across your portfolio database."
      />

      {/* Real Database Counts */}
      <section aria-label="Database summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {metrics.map((m) => (
            <Link
              key={m.label}
              href={m.href}
              className="flex flex-col gap-2 rounded-sm border border-border bg-surface p-4 transition-colors hover:border-accent"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
                {m.label}
              </span>
              <span className="font-mono text-2xl font-semibold tabular-nums text-text-primary">
                {m.value}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick actions">
        <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-text-muted">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/projects/new"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-accent bg-accent px-4 py-2 font-mono text-xs uppercase tracking-wider text-accent-foreground transition-opacity hover:opacity-90"
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Project</span>
          </Link>
          <Link
            href="/admin/profile"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-accent"
          >
            <UserCheck className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <span>Edit Profile</span>
          </Link>
          <Link
            href="/admin/resume"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-accent"
          >
            <FileText className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <span>Upload Résumé</span>
          </Link>
          <Link
            href="/admin/research"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-accent"
          >
            <Microscope className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <span>Add Research</span>
          </Link>
          <Link
            href="/admin/messages"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-accent"
          >
            <Inbox className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <span>View Messages</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-border bg-bg px-4 py-2 font-mono text-xs uppercase tracking-wider text-text-secondary transition-colors hover:border-accent hover:text-text-primary"
          >
            <span>Open Portfolio</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recently Updated Content */}
        <section
          aria-label="Recently updated content"
          className="rounded-sm border border-border bg-surface p-5 lg:col-span-6"
        >
          <h2 className="mb-4 font-mono text-xs uppercase tracking-wider text-text-muted">
            Recently Updated Records
          </h2>
          {overview.recentlyUpdated.length === 0 ? (
            <p className="font-body text-sm text-text-muted">
              No database updates recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {overview.recentlyUpdated.map((item) => (
                <li
                  key={`${item.type}-${item.id}`}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={item.href}
                      className="block truncate font-headline text-sm font-medium text-text-primary hover:text-accent"
                    >
                      {item.title}
                    </Link>
                    <p className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
                      {item.type}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-text-muted tabular-nums">
                    {new Date(item.updatedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Assets & System Readiness */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          <section
            aria-label="Recently uploaded assets"
            className="rounded-sm border border-border bg-surface p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-mono text-xs uppercase tracking-wider text-text-muted">
                Recently Uploaded Assets
              </h2>
              <Link
                href="/admin/media"
                className="font-mono text-[11px] text-accent hover:underline"
              >
                Open Library →
              </Link>
            </div>
            {overview.recentMedia.length === 0 ? (
              <p className="font-body text-sm text-text-muted">
                No files uploaded to Supabase Storage yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {overview.recentMedia.map((asset) => (
                  <li
                    key={asset.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-text-primary">
                        {asset.fileName}
                      </p>
                      <p className="font-mono text-[10.5px] text-text-muted">
                        {asset.category} · {Math.round(asset.byteSize / 1024)} KB
                      </p>
                    </div>
                    <span className="rounded-sm border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[10px] uppercase text-text-secondary">
                      {asset.isPublic ? 'Public' : 'Private'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section
            aria-label="Environment & backend diagnostics"
            className="rounded-sm border border-border bg-surface p-5"
          >
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-text-muted">
              System Diagnostics
            </h2>
            <ul className="flex flex-col gap-2.5">
              {diagnostics.map((d) => (
                <li
                  key={d.label}
                  className="flex items-start gap-2.5 border-b border-border/60 pb-2 last:border-b-0 last:pb-0"
                >
                  {d.ready ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex min-w-0 flex-col">
                    <span className="font-mono text-xs font-medium text-text-primary">
                      {d.label}
                    </span>
                    <span className="break-words font-body text-xs text-text-secondary">
                      {d.detail}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
