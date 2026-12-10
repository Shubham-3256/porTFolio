'use client';

import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui';
import type { MediaAssetRecord, ProfileContent } from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminField,
  AdminStatusBanner,
} from './ui';

export function ResumeManager({
  initialProfile,
  resumeAssets,
}: {
  initialProfile: ProfileContent;
  resumeAssets: readonly MediaAssetRecord[];
}) {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([...resumeAssets]);
  const [activeUrl, setActiveUrl] = useState(initialProfile.resumePath);
  const [version, setVersion] = useState(initialProfile.resumeVersion);
  const [lastUpdated, setLastUpdated] = useState(
    initialProfile.resumeLastUpdated,
  );
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [draftUrl, setDraftUrl] = useState(initialProfile.resumePath);
  const [draftAssetId, setDraftAssetId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleUploadPdf = async () => {
    if (!selectedPdf) {
      setBanner({ kind: 'error', text: 'Select a PDF document to upload.' });
      return;
    }
    setBusy(true);
    setBanner(null);
    try {
      const form = new FormData();
      form.append('file', selectedPdf);
      form.append('category', 'resume-pdf');
      form.append('isPublic', 'true');
      form.append('altText', 'Owner Résumé PDF');

      const res = await fetch('/api/admin/media', { method: 'POST', body: form });
      const body = (await res.json()) as {
        asset?: MediaAssetRecord;
        error?: string;
      };
      if (!res.ok || !body.asset) {
        throw new Error(body.error || 'PDF upload failed.');
      }
      const asset = body.asset;
      setAssets((prev) => [asset, ...prev]);
      setDraftUrl(asset.publicUrl);
      setDraftAssetId(asset.id);
      setSelectedPdf(null);
      setBanner({
        kind: 'success',
        text: `Uploaded "${asset.fileName}". Review it below, then click "Publish Résumé" to make it live.`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'PDF upload failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    if (!draftUrl.trim()) {
      setBanner({
        kind: 'error',
        text: 'Select or upload a résumé PDF before publishing.',
      });
      return;
    }
    setBusy(true);
    setBanner(null);

    try {
      const res = await fetch('/api/admin/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mediaAssetId: draftAssetId,
          resumeUrl: draftUrl.trim(),
          version: version.trim(),
          lastUpdated: lastUpdated.trim(),
        }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Publish failed.');
      setActiveUrl(draftUrl.trim());
      setBanner({
        kind: 'success',
        text: 'Active résumé published across Header, Hero, Contact, and Footer.',
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Publish failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRemovePublic = async (deleteStorageFile = false) => {
    setBusy(true);
    setBanner(null);
    try {
      const endpoint = deleteStorageFile
        ? '/api/admin/resume?deleteAsset=true'
        : '/api/admin/resume';
      const res = await fetch(endpoint, { method: 'DELETE' });
      const body = (await res.json().catch(() => ({}))) as {
        deletedStorageAsset?: boolean;
        error?: string;
      };
      if (!res.ok) throw new Error(body.error || 'Removal failed.');
      setActiveUrl('');
      setDraftUrl('');
      setDraftAssetId(null);
      if (deleteStorageFile && body.deletedStorageAsset) {
        setAssets((prev) => prev.filter((a) => a.publicUrl !== activeUrl));
      }
      setBanner({
        kind: 'success',
        text: deleteStorageFile && body.deletedStorageAsset
          ? 'Public résumé links removed and underlying storage object deleted.'
          : 'Public résumé links removed from all pages. Note: objects stored in the public bucket remain reachable via their direct URL unless explicitly deleted.',
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Removal failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {/* Currently Published Résumé */}
      <section className="rounded-sm border border-border bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-wider text-signal">
              Active Public Document
            </span>
            {activeUrl ? (
              <>
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 text-signal"
                    aria-hidden="true"
                  />
                  <span className="font-headline text-base font-semibold text-text-primary">
                    Résumé Published
                  </span>
                </div>
                <p className="break-all font-mono text-xs text-text-muted">
                  {activeUrl}
                </p>
                {(version || lastUpdated) && (
                  <p className="font-mono text-xs text-text-secondary">
                    {[
                      version ? `Version ${version}` : '',
                      lastUpdated ? `Updated ${lastUpdated}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </>
            ) : (
              <p className="font-body text-sm text-text-secondary">
                No résumé is currently published. Résumé links remain hidden on
                the public portfolio.
              </p>
            )}
          </div>

          {activeUrl && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={activeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border-strong bg-bg px-3 font-mono text-xs text-text-primary hover:border-accent"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview</span>
              </a>
              <a
                href={activeUrl}
                download
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-border bg-bg px-3 font-mono text-xs text-text-secondary hover:border-accent hover:text-text-primary"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </a>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() => handleRemovePublic(false)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unpublish Links</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() => handleRemovePublic(true)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Revoke &amp; Delete PDF</span>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Step 1: Upload PDF (never auto-published!) */}
      <section className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          1. Upload New Résumé PDF
        </h2>
        <p className="font-body text-xs text-text-secondary">
          Uploading stores the PDF in the public storage bucket without altering
          the live site until you explicitly click Publish below. Unpublishing
          links hides the résumé across portfolio pages; use &ldquo;Revoke
          &amp; Delete PDF&rdquo; or delete from Media Library to revoke direct
          public bucket URL access.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="file"
            accept=".pdf,application/pdf"
            aria-label="Choose résumé PDF"
            onChange={(e) => setSelectedPdf(e.target.files?.[0] ?? null)}
            className={`${ADMIN_INPUT_CLASS} flex-1 text-xs`}
          />
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={busy || !selectedPdf}
            onClick={handleUploadPdf}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload PDF</span>
          </Button>
        </div>
      </section>

      {/* Step 2: Select & Publish Explicitly */}
      <form
        onSubmit={handlePublish}
        className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6"
      >
        <h2 className="font-headline text-base font-semibold text-text-primary">
          2. Configure &amp; Publish Active Résumé
        </h2>

        {assets.length > 0 && (
          <AdminField
            label="Select from Uploaded Résumé PDFs"
            htmlFor="res-asset-select"
          >
            <select
              id="res-asset-select"
              value=""
              onChange={(e) => {
                const chosen = assets.find((a) => a.id === e.target.value);
                if (chosen) {
                  setDraftUrl(chosen.publicUrl);
                  setDraftAssetId(chosen.id);
                }
              }}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="">Choose an uploaded PDF...</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.fileName} ({Math.round(a.byteSize / 1024)} KB)
                </option>
              ))}
            </select>
          </AdminField>
        )}

        <AdminField
          label="Résumé Document URL"
          htmlFor="res-active-url"
          hint="Populated automatically after selecting or uploading a PDF"
        >
          <input
            id="res-active-url"
            type="text"
            required
            value={draftUrl}
            onChange={(e) => {
              setDraftUrl(e.target.value);
              setDraftAssetId(null);
            }}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField label="Version Tag (Optional)" htmlFor="res-version">
            <input
              id="res-version"
              type="text"
              placeholder="e.g. 2026.1"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Last Updated Label (Optional)"
            htmlFor="res-updated"
          >
            <input
              id="res-updated"
              type="text"
              placeholder="e.g. March 2026"
              value={lastUpdated}
              onChange={(e) => setLastUpdated(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="md" disabled={busy}>
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Publish Résumé</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
