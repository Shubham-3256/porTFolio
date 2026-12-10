'use client';

import { useState, type FormEvent } from 'react';
import {
  Activity,
  CheckCircle2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui';
import type {
  FeaturedGitHubRepoRecord,
  ProjectItem,
  SiteSettings,
} from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminField,
  AdminStatusBanner,
} from './ui';

export function GitHubManager({
  initialSettings,
  initialRepos,
  projects,
  hasServerToken,
}: {
  initialSettings: SiteSettings;
  initialRepos: readonly FeaturedGitHubRepoRecord[];
  projects: readonly ProjectItem[];
  hasServerToken: boolean;
}) {
  const [githubUsername, setGithubUsername] = useState(
    initialSettings.githubUsername,
  );
  const [githubProfileUrl, setGithubProfileUrl] = useState(
    initialSettings.githubProfileUrl,
  );
  const [showSection, setShowSection] = useState(
    initialSettings.showGitHubSection,
  );
  const [repos, setRepos] = useState<FeaturedGitHubRepoRecord[]>([
    ...initialRepos,
  ]);
  const [repoName, setRepoName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [relatedSlug, setRelatedSlug] = useState('');
  const [displayOrder, setDisplayOrder] = useState(initialRepos.length + 1);

  const [diagnosticText, setDiagnosticText] = useState('');
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);

    try {
      const res = await fetch('/api/admin/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          githubUsername,
          githubProfileUrl,
          showGitHubSection: showSection,
        }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed saving GitHub settings.');
      setBanner({
        kind: 'success',
        text: 'GitHub settings saved and public homepage revalidated.',
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Save failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const testConnection = async () => {
    setBusy(true);
    setDiagnosticText('');
    setBanner(null);
    try {
      const res = await fetch('/api/admin/github?verify=true');
      const body = (await res.json()) as {
        diagnostic?: {
          status: string;
          errorMessage?: string;
          repositories?: unknown[];
          calendar?: unknown;
        };
      };
      const d = body.diagnostic;
      if (!d) throw new Error('Diagnostic response unavailable.');
      if (d.status === 'ok') {
        setDiagnosticText(
          `Connected: fetched ${d.repositories?.length ?? 0} repositories. Contribution calendar: ${
            d.calendar ? 'Active (server token verified)' : 'Omitted (no GITHUB_TOKEN configured)'
          }.`,
        );
      } else {
        setDiagnosticText(
          d.errorMessage || `Status: ${d.status} (check GitHub username configuration).`,
        );
      }
    } catch (err) {
      setDiagnosticText(
        err instanceof Error ? err.message : 'Unable to probe GitHub API.',
      );
    } finally {
      setBusy(false);
    }
  };

  const addRepo = async (e: FormEvent) => {
    e.preventDefault();
    if (!repoName.trim()) return;
    setBusy(true);
    setBanner(null);

    try {
      const res = await fetch('/api/admin/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'repo',
          data: {
            repoName: repoName.trim(),
            customDescription: customDesc.trim(),
            relatedProjectSlug: relatedSlug,
            displayOrder: Number(displayOrder),
            featured: true,
            visible: true,
          },
        }),
      });
      const body = (await res.json()) as {
        repository?: FeaturedGitHubRepoRecord;
        error?: string;
      };
      if (!res.ok || !body.repository) {
        throw new Error(body.error || 'Failed adding repository.');
      }
      setRepos((prev) => [...prev, body.repository!]);
      setRepoName('');
      setCustomDesc('');
      setRelatedSlug('');
      setDisplayOrder((n) => n + 1);
      setBanner({
        kind: 'success',
        text: `Added featured repository "${body.repository.repoName}".`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to add repository.',
      });
    } finally {
      setBusy(false);
    }
  };

  const deleteRepo = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/github?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error('Delete failed.');
      setRepos((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {/* Account & Diagnostics */}
      <form
        onSubmit={saveSettings}
        className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-headline text-base font-semibold text-text-primary">
              GitHub Account &amp; Server Diagnostics
            </h2>
            <p className="font-mono text-[11px] text-text-muted">
              Server API token (`GITHUB_TOKEN`):{' '}
              <span className="text-text-primary">
                {hasServerToken
                  ? 'Configured via server env (Contribution Calendar enabled)'
                  : 'Not set in server env (REST profile/repos work without token)'}
              </span>
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={testConnection}
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Test Connection</span>
          </Button>
        </div>

        {diagnosticText && (
          <div className="flex items-center gap-2 rounded-sm border border-border-strong bg-surface-elevated p-3 font-mono text-xs text-text-primary">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-signal"
              aria-hidden="true"
            />
            <span>{diagnosticText}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField label="GitHub Username" htmlFor="gh-user">
            <input
              id="gh-user"
              type="text"
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              placeholder="e.g. your-github-handle"
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="GitHub Profile URL" htmlFor="gh-url">
            <input
              id="gh-url"
              type="url"
              value={githubProfileUrl}
              onChange={(e) => setGithubProfileUrl(e.target.value)}
              placeholder="https://github.com/your-github-handle"
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
            <input
              type="checkbox"
              checked={showSection}
              onChange={(e) => setShowSection(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Display Open Source (GitHub) section on public portfolio</span>
          </label>

          <Button type="submit" variant="primary" size="sm" disabled={busy}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save GitHub Settings</span>
          </Button>
        </div>
      </form>

      {/* Curated Repositories */}
      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Featured Repository Curation
        </h2>

        <form
          onSubmit={addRepo}
          className="grid grid-cols-1 gap-3 rounded-sm border border-border bg-bg p-4 md:grid-cols-12 md:items-end"
        >
          <AdminField
            label="Repository Name"
            htmlFor="gh-repo-name"
            className="md:col-span-3"
          >
            <input
              id="gh-repo-name"
              type="text"
              required
              placeholder="neural-engine"
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Custom Description (Optional)"
            htmlFor="gh-repo-desc"
            className="md:col-span-4"
          >
            <input
              id="gh-repo-desc"
              type="text"
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Linked Case Study"
            htmlFor="gh-repo-proj"
            className="md:col-span-3"
          >
            <select
              id="gh-repo-proj"
              value={relatedSlug}
              onChange={(e) => setRelatedSlug(e.target.value)}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="">None</option>
              {projects.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.title}
                </option>
              ))}
            </select>
          </AdminField>

          <AdminField
            label="Order"
            htmlFor="gh-repo-order"
            className="md:col-span-1"
          >
            <input
              id="gh-repo-order"
              type="number"
              min={0}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <Button
            type="submit"
            variant="secondary"
            size="md"
            disabled={busy}
            className="md:col-span-1"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </form>

        <div className="divide-y divide-border rounded-sm border border-border">
          {repos.length === 0 ? (
            <p className="p-4 font-mono text-xs text-text-muted">
              No curated repositories added yet. GitHub will sort top public
              repositories by star count when connected.
            </p>
          ) : (
            repos.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-text-primary">
                    #{r.displayOrder} · {r.repoName}
                  </p>
                  {(r.customDescription || r.relatedProjectSlug) && (
                    <p className="mt-0.5 font-body text-xs text-text-secondary">
                      {[
                        r.customDescription,
                        r.relatedProjectSlug
                          ? `Case study: /projects/${r.relatedProjectSlug}`
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${r.repoName}`}
                  onClick={() => deleteRepo(r.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
