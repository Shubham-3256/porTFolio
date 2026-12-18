'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui';
import type { ActiveResume } from '@/types/portfolio';
import { adminRequest } from './request';
import { ADMIN_INPUT_CLASS, AdminField, AdminStatusBanner } from './ui';

export function ResumeManager({ initialResume }: { initialResume: ActiveResume | null }) {
  const [active, setActive] = useState(initialResume);
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; message: string }>();
  const linkClass = 'rounded-none border border-[var(--vi-outline-variant,var(--color-border))] px-3 py-2 font-mono text-xs uppercase tracking-[0.06em] hover:border-[var(--vi-accent,#0009F2)] hover:text-[var(--vi-accent,#0009F2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--vi-accent,#0009F2)]';

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setBanner(undefined);
    try {
      const { resume } = await adminRequest<{ resume: ActiveResume }>('/api/admin/resume', { method: 'POST', body: data });
      setActive(resume);
      setConfirmRemove(false);
      form.reset();
      setBanner({ kind: 'success', message: 'Résumé published.' });
    } catch (error) {
      setBanner({ kind: 'error', message: error instanceof Error ? error.message : 'Could not publish the résumé.' });
    } finally {
      setBusy(false);
    }
  }

  async function unpublish() {
    setBusy(true);
    setBanner(undefined);
    try {
      await adminRequest('/api/admin/resume', { method: 'DELETE' });
      setActive(null);
      setConfirmRemove(false);
      setBanner({ kind: 'success', message: 'Résumé removed from the public site.' });
    } catch (error) {
      setBanner({ kind: 'error', message: error instanceof Error ? error.message : 'Could not unpublish the résumé.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-4">
      {banner && <AdminStatusBanner {...banner} />}
      {active ? (
        <div className="space-y-3 rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-5">
          <div>
            <p className="break-all text-sm font-semibold">{active.filename}</p>
            {active.updatedAt && <p className="mt-0.5 font-mono text-xs text-text-muted">Updated {active.updatedAt}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={active.url} target="_blank" rel="noopener noreferrer" className={linkClass}>Preview PDF</a>
            <a href={active.downloadUrl} download={active.filename} className={linkClass}>Download PDF</a>
            {confirmRemove ? <>
              <Button size="sm" disabled={busy} onClick={unpublish}>Confirm unpublish</Button>
              <Button size="sm" variant="secondary" disabled={busy} onClick={() => setConfirmRemove(false)}>Cancel</Button>
            </> : <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirmRemove(true)}>Unpublish</Button>}
          </div>
        </div>
      ) : <p className="text-sm text-text-secondary">No résumé is published.</p>}
      <form onSubmit={publish} className="space-y-3">
        <AdminField label={active ? 'Replacement PDF' : 'Résumé PDF'} htmlFor="resume-upload">
          <input id="resume-upload" name="file" type="file" accept="application/pdf,.pdf" required disabled={busy} className={ADMIN_INPUT_CLASS} />
        </AdminField>
        <Button type="submit" size="sm" disabled={busy}>{busy ? 'Uploading…' : active ? 'Replace résumé' : 'Publish résumé'}</Button>
      </form>
    </div>
  );
}
