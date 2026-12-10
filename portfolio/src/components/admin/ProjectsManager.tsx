'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Archive,
  Edit3,
  Eye,
  Globe,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { PROJECT_CATEGORIES } from '@/lib/validation/schemas';
import type { ProjectItem, PublicationStatus } from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminStatusBanner,
} from './ui';

export function ProjectsManager({
  initialProjects,
  initialStatusFilter = 'all',
}: {
  initialProjects: readonly ProjectItem[];
  initialStatusFilter?: 'all' | PublicationStatus;
}) {
  const [projects, setProjects] = useState<ProjectItem[]>([...initialProjects]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | PublicationStatus>(
    initialStatusFilter,
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const pubStatus = p.publicationStatus ?? (p.published ? 'published' : 'draft');
      if (statusFilter !== 'all' && pubStatus !== statusFilter) return false;
      if (
        categoryFilter !== 'all' &&
        p.category !== categoryFilter &&
        !p.categories.includes(categoryFilter as ProjectItem['category'])
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, search, categoryFilter, statusFilter]);

  const updateStatus = async (
    project: ProjectItem,
    nextStatus: PublicationStatus,
  ) => {
    setBusyId(project.id);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: project.id, publicationStatus: nextStatus }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed updating status');

      setProjects((prev) =>
        prev.map((item) =>
          item.id === project.id
            ? {
                ...item,
                publicationStatus: nextStatus,
                published: nextStatus === 'published',
              }
            : item,
        ),
      );
      setBanner({
        kind: 'success',
        text: `"${project.title}" marked ${nextStatus} and public routes revalidated.`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Status update failed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (project: ProjectItem) => {
    setBusyId(project.id);
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/projects?id=${encodeURIComponent(project.id)}`,
        { method: 'DELETE' },
      );
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Delete failed');

      setProjects((prev) => prev.filter((item) => item.id !== project.id));
      setConfirmDeleteId(null);
      setBanner({
        kind: 'success',
        text: `Deleted project "${project.title}".`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete project.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-sm border border-border bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search projects"
              placeholder="Search title, slug, tech..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} pl-9 text-xs`}
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">All Categories</option>
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by publication status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | PublicationStatus)
            }
            className={ADMIN_SELECT_CLASS}
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-sm border border-accent bg-accent px-4 py-2 font-mono text-xs uppercase tracking-wider text-accent-foreground hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Project</span>
        </Link>
      </div>

      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {filtered.length === 0 ? (
        <div className="rounded-sm border border-border bg-surface p-8 text-center font-mono text-xs text-text-muted">
          No projects match the current filter criteria.
        </div>
      ) : (
        <div className="divide-y divide-border rounded-sm border border-border bg-surface">
          {filtered.map((project) => {
            const pubStatus =
              project.publicationStatus ??
              (project.published ? 'published' : 'draft');
            const isConfirming = confirmDeleteId === project.id;

            return (
              <article
                key={project.id}
                className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-text-muted tabular-nums">
                      #{project.order}
                    </span>
                    <span
                      className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                        pubStatus === 'published'
                          ? 'border-signal bg-surface-elevated text-signal'
                          : pubStatus === 'draft'
                            ? 'border-accent bg-surface-elevated text-accent'
                            : 'border-border text-text-muted'
                      }`}
                    >
                      {pubStatus}
                    </span>
                    <span className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10px] text-text-secondary">
                      {project.category}
                    </span>
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-accent">
                        <Star className="h-3 w-3" aria-hidden="true" />
                        <span>Featured</span>
                      </span>
                    )}
                  </div>

                  <h2 className="font-headline text-lg font-semibold text-text-primary">
                    {project.title}
                  </h2>
                  <p className="font-mono text-xs text-text-muted">
                    /projects/{project.slug} · {project.status}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/projects/${project.id}/preview`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border bg-bg px-3 font-mono text-[11px] text-text-secondary hover:border-accent hover:text-text-primary"
                  >
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    <span>Preview</span>
                  </Link>

                  <Link
                    href={`/admin/projects/${project.id}/edit`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-border-strong bg-surface-elevated px-3 font-mono text-[11px] text-text-primary hover:border-accent"
                  >
                    <Edit3 className="h-3 w-3" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>

                  {pubStatus !== 'published' ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      disabled={busyId === project.id}
                      onClick={() => updateStatus(project, 'published')}
                    >
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      <span>Publish</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={busyId === project.id}
                      onClick={() => updateStatus(project, 'draft')}
                    >
                      <Archive className="h-3 w-3" aria-hidden="true" />
                      <span>Unpublish</span>
                    </Button>
                  )}

                  {!isConfirming ? (
                    <button
                      type="button"
                      aria-label={`Delete ${project.title}`}
                      onClick={() => setConfirmDeleteId(project.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        disabled={busyId === project.id}
                        onClick={() => handleDelete(project)}
                      >
                        Confirm Delete
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
