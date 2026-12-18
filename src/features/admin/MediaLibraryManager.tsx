'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui';
import type { MediaAssetRecord } from '@/types/portfolio';
import { adminRequest } from './request';
import { ADMIN_INPUT_CLASS, ADMIN_SELECT_CLASS, AdminField, AdminStatusBanner } from './ui';

type Asset = MediaAssetRecord & { references: readonly string[] };
const editLinks: Record<string, string> = {
  'Profile portrait': '/admin/profile',
  'Published résumé': '/admin/resume',
  'Site settings social preview image': '/admin/settings',
};

export function MediaLibraryManager({ initialAssets }: { initialAssets: readonly Asset[] }) {
  const [assets, setAssets] = useState(initialAssets);
  const [uploading, setUploading] = useState(false);
  const [replacement, setReplacement] = useState<Asset>();
  const [busy, setBusy] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string>();
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; message: string }>();

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setBanner(undefined);
    try {
      const { asset, replaced, warning } = await adminRequest<{ asset: MediaAssetRecord; replaced?: string; warning?: string }>('/api/admin/media', { method: 'POST', body: new FormData(event.currentTarget) });
      setAssets((list) => [{ ...asset, references: [] }, ...list.filter((item) => item.id !== replaced)]);
      setUploading(false);
      setReplacement(undefined);
      setBanner(warning ? { kind: 'error', message: warning } : { kind: 'success', message: replaced ? 'File replaced.' : 'File uploaded.' });
    } catch (error) {
      setBanner({ kind: 'error', message: error instanceof Error ? error.message : 'Could not upload the file.' });
    } finally {
      setBusy(false);
    }
  }

  async function remove(asset: Asset) {
    setBusy(true);
    setBanner(undefined);
    try {
      await adminRequest(`/api/admin/media?id=${asset.id}`, { method: 'DELETE' });
      setAssets((list) => list.filter((item) => item.id !== asset.id));
      setPendingDelete(undefined);
      setBanner({ kind: 'success', message: 'File deleted.' });
    } catch (error) {
      setBanner({ kind: 'error', message: error instanceof Error ? error.message : 'Could not delete the file.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {banner && <AdminStatusBanner {...banner} />}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">{assets.length} {assets.length === 1 ? 'file' : 'files'}</p>
        <Button type="button" size="sm" disabled={uploading || busy} onClick={() => setUploading(true)}>Upload file</Button>
      </div>
      {uploading && <form key={replacement?.id ?? 'new'} onSubmit={upload} className="space-y-3 rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-5">
        {replacement && <><h2 className="break-all text-sm font-semibold">Replace {replacement.fileName}</h2><input type="hidden" name="replaces" value={replacement.id} /></>}
        <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
          <AdminField label="File" htmlFor="media-file">
            <input type="file" id="media-file" name="file" required accept="image/png,image/jpeg,image/webp,application/pdf" className={ADMIN_INPUT_CLASS} />
          </AdminField>
          <AdminField label="Category" htmlFor="media-category">
            <select id="media-category" name="category" defaultValue={replacement?.category === "portrait" ? "portrait" : "other"} className={ADMIN_SELECT_CLASS}><option value="other">Image or PDF</option><option value="portrait">Portrait</option></select>
          </AdminField>
          <AdminField label="Image alt text" htmlFor="media-alt">
            <input id="media-alt" name="altText" defaultValue={replacement?.altText} maxLength={240} className={ADMIN_INPUT_CLASS} />
          </AdminField>
          <AdminField label="Access" htmlFor="media-access">
            <select id="media-access" name="isPublic" defaultValue={replacement?.isPublic === false ? "false" : "true"} className={ADMIN_SELECT_CLASS}><option value="true">Public</option><option value="false">Private</option></select>
          </AdminField>
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={busy}>{busy ? 'Uploading…' : replacement ? 'Confirm replacement' : 'Upload'}</Button>
          <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => { setUploading(false); setReplacement(undefined); }}>Cancel</Button>
        </div>
      </form>}
      {assets.length === 0 && <p className="text-sm text-text-muted">No media uploaded yet.</p>}
      <ul className="divide-y divide-[var(--vi-outline-variant,var(--color-border))] border-y border-[var(--vi-outline-variant,var(--color-border))] empty:hidden">
        {assets.map((asset) => (
          <li key={asset.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="break-all text-sm font-semibold">{asset.fileName}</p>
              <p className="font-mono text-xs text-text-muted">{asset.mimeType} · {Math.max(1, Math.round(asset.byteSize / 1024))} KB · {asset.isPublic ? 'Public' : 'Private'}</p>
              {asset.references.length > 0 && <ul aria-label="Used by" className="mt-1 flex flex-wrap gap-x-2 text-xs text-text-secondary">
                {asset.references.map((reference) => (
                  <li key={reference}>{editLinks[reference] ? <Link className="text-accent underline" href={editLinks[reference]}>{reference}</Link> : reference}</li>
                ))}
              </ul>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a href={asset.isPublic ? asset.publicUrl : `/api/admin/media?preview=${encodeURIComponent(asset.storagePath)}`} target="_blank" rel="noopener noreferrer" className="rounded-none border border-[var(--vi-outline-variant,var(--color-border))] px-2.5 py-1.5 font-mono text-xs uppercase tracking-[0.06em] text-[var(--vi-accent,#0009F2)] hover:border-[var(--vi-accent,#0009F2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--vi-accent,#0009F2)]">Preview</a>
              {pendingDelete === asset.id ? <>
                <Button type="button" size="sm" disabled={busy} onClick={() => remove(asset)}>Confirm delete</Button>
                <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => setPendingDelete(undefined)}>Cancel</Button>
              </> : asset.references.length === 0 ? (
                <>
                <Button type="button" size="sm" variant="secondary" disabled={busy} aria-label={`Replace ${asset.fileName}`} onClick={() => { setReplacement(asset); setUploading(true); window.scrollTo({ top: 0 }); }}>Replace</Button>
                <Button type="button" size="sm" variant="ghost" disabled={busy} aria-label={`Delete ${asset.fileName}`} onClick={() => setPendingDelete(asset.id)}>Delete</Button>
                </>
              ) : <span className="text-xs text-text-muted">In use</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
