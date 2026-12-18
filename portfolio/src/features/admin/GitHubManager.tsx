'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui';
import type { FeaturedGitHubRepoRecord, SiteSettings } from '@/types/portfolio';
import type { GitHubPortfolioResult } from '@/lib/github/types';
import { adminRequest, adminSave } from './request';
import { ADMIN_INPUT_CLASS, ADMIN_SELECT_CLASS, AdminField, AdminStatusBanner } from './ui';

type RepoDraft = Pick<FeaturedGitHubRepoRecord, 'id' | 'repoName' | 'customDescription' | 'liveWebsiteUrl' | 'displayOrder' | 'featured' | 'visible'>;
const newRepo: RepoDraft = { id: '', repoName: '', customDescription: '', liveWebsiteUrl: '', displayOrder: 0, featured: true, visible: true };

export function GitHubManager({ settings, initialRepositories }: {
  settings: SiteSettings;
  initialRepositories: readonly FeaturedGitHubRepoRecord[];
}) {
  const [repos, setRepos] = useState<readonly FeaturedGitHubRepoRecord[]>(initialRepositories);
  const [available, setAvailable] = useState<string[]>();
  const [draft, setDraft] = useState<RepoDraft>();
  const [pendingDelete, setPendingDelete] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; message: string }>();

  const curatedNames = new Set(repos.map((repo) => repo.repoName.toLowerCase()));
  const selectableRepos = available?.filter((name) => !curatedNames.has(name.toLowerCase())) ?? [];

  async function run(action: () => Promise<string | void>) {
    setBusy(true);
    setBanner(undefined);
    try {
      const message = await action();
      if (message) setBanner({ kind: 'success', message });
    } catch (error) {
      setBanner({ kind: 'error', message: error instanceof Error ? error.message : 'The GitHub request failed.' });
    } finally {
      setBusy(false);
    }
  }

  function saveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void run(async () => {
      await adminSave('/api/admin/github', { kind: 'settings', data: { ...Object.fromEntries(fields), showGitHubSection: fields.has('showGitHubSection') } });
      setAvailable(undefined);
      setDraft(undefined);
      return 'GitHub account saved.';
    });
  }

  function saveRepo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const fields = new FormData(event.currentTarget);
    void run(async () => {
      const { repository } = await adminSave<{ repository: FeaturedGitHubRepoRecord }>('/api/admin/github', {
        kind: 'repo', data: {
          id: draft.id || undefined,
          repoName: draft.id ? draft.repoName : fields.get('repoName'),
          liveWebsiteUrl: fields.get('liveWebsiteUrl'),
          customDescription: draft.id ? fields.get('customDescription') : draft.customDescription,
          displayOrder: draft.id ? Number(fields.get('displayOrder')) : draft.displayOrder,
          featured: draft.id ? fields.has('featured') : draft.featured,
          visible: draft.id ? fields.has('visible') : draft.visible,
        },
      });
      setRepos((list) => [...list.filter((repo) => repo.id !== repository.id), repository]
        .sort((a, b) => a.displayOrder - b.displayOrder || a.repoName.localeCompare(b.repoName)));
      setDraft(undefined);
      return 'Repository saved.';
    });
  }

  async function loadRepositories() {
    const { diagnostic } = await adminRequest<{ diagnostic: GitHubPortfolioResult }>('/api/admin/github?verify=true');
    if (diagnostic.status !== 'ok') throw new Error(diagnostic.errorMessage || 'Save a GitHub username before loading repositories.');
    setAvailable(diagnostic.repositories.map((repo) => repo.name).sort((a, b) => a.localeCompare(b)));
  }

  function addRepository() {
    setPendingDelete(undefined);
    setBanner(undefined);
    setDraft(newRepo);
    if (!available) void run(loadRepositories);
  }

  return (
    <div className="space-y-5">
      {banner && <AdminStatusBanner {...banner} />}
      <form onSubmit={saveAccount} className="space-y-3">
        <h2 className="font-headline font-semibold">Account</h2>
        <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
          <AdminField label="GitHub username" htmlFor="githubUsername">
            <input id="githubUsername" name="githubUsername" defaultValue={settings.githubUsername} maxLength={39} className={ADMIN_INPUT_CLASS} />
          </AdminField>
          <AdminField label="Profile link override" htmlFor="githubProfileUrl">
            <input id="githubProfileUrl" name="githubProfileUrl" type="url" defaultValue={settings.githubProfileUrl} maxLength={600} className={ADMIN_INPUT_CLASS} />
          </AdminField>
          <label className="flex items-center gap-2 text-sm"><input name="showGitHubSection" type="checkbox" defaultChecked={settings.showGitHubSection} />Show GitHub section</label>
        </fieldset>
        <Button type="submit" size="sm" disabled={busy}>Save account</Button>
      </form>

      <section aria-labelledby="repositories-heading" className="space-y-3 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="repositories-heading" className="font-headline font-semibold">Repository curation</h2>
          <Button type="button" size="sm" disabled={busy || Boolean(draft)} onClick={addRepository}>Add repository</Button>
        </div>
        {draft && <form key={draft.id} onSubmit={saveRepo} className="space-y-3 rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-5">
          <h3 className="font-headline font-semibold">{draft.id ? `Edit ${draft.repoName}` : 'Add repository'}</h3>
          <fieldset disabled={busy} className={draft.id ? undefined : 'grid gap-3 sm:grid-cols-2'}>
            {!draft.id && <AdminField label="Repository" htmlFor="repoName">
              <select id="repoName" name="repoName" defaultValue="" required disabled={selectableRepos.length === 0} className={ADMIN_SELECT_CLASS}>
                <option value="" disabled>Select a repository</option>
                {selectableRepos.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </AdminField>}
            <AdminField label="Live website URL" htmlFor="liveWebsiteUrl">
              <input id="liveWebsiteUrl" name="liveWebsiteUrl" type="url" defaultValue={draft.liveWebsiteUrl} maxLength={600} className={ADMIN_INPUT_CLASS} />
            </AdminField>
          </fieldset>
          {draft.id && <details>
            <summary className="cursor-pointer rounded-none font-mono text-xs uppercase tracking-[0.06em] text-[var(--vi-ink-variant,var(--color-text-secondary))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--vi-accent,#0009F2)]">Curation settings</summary>
            <fieldset disabled={busy} className="mt-3 grid gap-3 sm:grid-cols-2">
              <AdminField label="Custom description" htmlFor="customDescription" className="sm:col-span-2">
                <textarea id="customDescription" name="customDescription" defaultValue={draft.customDescription} maxLength={400} rows={2} className={ADMIN_INPUT_CLASS} />
              </AdminField>
              <AdminField label="Order" htmlFor="displayOrder">
                <input id="displayOrder" name="displayOrder" type="number" min={0} required defaultValue={draft.displayOrder} className={ADMIN_INPUT_CLASS} />
              </AdminField>
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm"><input name="featured" type="checkbox" defaultChecked={draft.featured} />Featured</label>
                <label className="flex items-center gap-2 text-sm"><input name="visible" type="checkbox" defaultChecked={draft.visible} />Visible</label>
              </div>
            </fieldset>
          </details>}
          {!draft.id && !available && busy && <p role="status" className="text-sm text-text-secondary">Loading public repositories…</p>}
          {!draft.id && available && selectableRepos.length === 0 && <p className="text-sm text-text-secondary">No additional public repositories to add.</p>}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={busy || (!draft.id && selectableRepos.length === 0)}>Save repository</Button>
            {!draft.id && !available && !busy && <Button type="button" size="sm" variant="secondary" onClick={() => void run(loadRepositories)}>Retry loading repositories</Button>}
            <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => setDraft(undefined)}>Cancel</Button>
          </div>
        </form>}
        {repos.length === 0 ? <p className="text-sm text-text-muted">No repositories curated yet.</p> : (
          <ul className="divide-y divide-[var(--vi-outline-variant,var(--color-border))] border-y border-[var(--vi-outline-variant,var(--color-border))]">
            {repos.map((repo) => (
              <li key={repo.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="break-all text-sm font-semibold">{repo.repoName}</p>
                  <p className="text-xs text-text-muted">{repo.visible ? (repo.featured ? 'Featured' : 'Visible') : 'Hidden'} · Order {repo.displayOrder}{repo.liveWebsiteUrl && ' · Live site'}</p>
                </div>
                <div className="flex gap-1">
                  {pendingDelete === repo.id ? <>
                    <Button type="button" size="sm" variant="primary" disabled={busy} onClick={() => void run(async () => {
                      await adminRequest(`/api/admin/github?id=${repo.id}`, { method: 'DELETE' });
                      setRepos((list) => list.filter((row) => row.id !== repo.id));
                      setPendingDelete(undefined);
                      if (draft?.id === repo.id) setDraft(undefined);
                      return 'Repository curation removed.';
                    })}>Confirm remove</Button>
                    <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => setPendingDelete(undefined)}>Cancel</Button>
                  </> : <>
                    <Button type="button" size="sm" variant="secondary" disabled={busy} aria-label={`Edit ${repo.repoName}`} onClick={() => { setPendingDelete(undefined); setDraft(repo); }}>Edit</Button>
                    <Button type="button" size="sm" variant="ghost" disabled={busy} aria-label={`Remove ${repo.repoName}`} onClick={() => setPendingDelete(repo.id)}>Remove</Button>
                  </>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
