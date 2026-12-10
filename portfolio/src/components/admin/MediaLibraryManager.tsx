'use client';

import { useState } from 'react';
import {
  Copy,
  ExternalLink,
  FileText,
  Lock,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui';
import type { MediaAssetRecord, MediaCategory } from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminField,
  AdminStatusBanner,
} from './ui';

const CATEGORIES: readonly { value: MediaCategory; label: string }[] = [
  { value: 'project-screenshot', label: 'Project Screenshot' },
  { value: 'architecture-diagram', label: 'Architecture Diagram' },
  { value: 'portrait', label: 'Profile Portrait' },
  { value: 'certificate', label: 'Certificate Image' },
  { value: 'research-pdf', label: 'Research Paper PDF' },
  { value: 'resume-pdf', label: 'Résumé PDF' },
  { value: 'other', label: 'Other Asset' },
];

export function MediaLibraryManager({
  initialAssets,
}: {
  initialAssets: readonly MediaAssetRecord[];
}) {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([...initialAssets]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState<MediaCategory>('project-screenshot');
  const [isPublic, setIsPublic] = useState(true);
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const visibleAssets =
    filterCat === 'all'
      ? assets
      : assets.filter((a) => a.category === filterCat);

  const handleUpload = () => {
    if (!selectedFile) {
      setBanner({ kind: 'error', text: 'Select a PNG, JPEG, WebP, or PDF file first.' });
      return;
    }

    setBanner(null);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('category', category);
    formData.append('altText', altText);
    formData.append('caption', caption);
    formData.append('isPublic', String(isPublic));

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/media');

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploadProgress(null);
      try {
        const res = JSON.parse(xhr.responseText) as {
          asset?: MediaAssetRecord;
          error?: string;
        };
        if (xhr.status >= 200 && xhr.status < 300 && res.asset) {
          setAssets((prev) => [res.asset!, ...prev]);
          setSelectedFile(null);
          setAltText('');
          setCaption('');
          setBanner({
            kind: 'success',
            text: `Uploaded "${res.asset.fileName}" cleanly.`,
          });
        } else {
          setBanner({
            kind: 'error',
            text: res.error || 'Upload failed.',
          });
        }
      } catch {
        setBanner({ kind: 'error', text: 'Unexpected upload response.' });
      }
    };

    xhr.onerror = () => {
      setUploadProgress(null);
      setBanner({ kind: 'error', text: 'Network error uploading file.' });
    };

    xhr.send(formData);
  };

  const handleDelete = async (asset: MediaAssetRecord, force = false) => {
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/media?id=${encodeURIComponent(asset.id)}${force ? '&force=true' : ''}`,
        { method: 'DELETE' },
      );
      const body = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(body.error || 'Delete rejected.');
      }
      setAssets((prev) => prev.filter((a) => a.id !== asset.id));
      setConfirmDeleteId(null);
      setBanner({
        kind: 'success',
        text: `Deleted "${asset.fileName}" from storage.`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete asset.',
      });
    }
  };

  const openPrivateSignedUrl = async (asset: MediaAssetRecord) => {
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/media?signedPath=${encodeURIComponent(asset.storagePath)}`,
      );
      const body = (await res.json()) as { signedUrl?: string; error?: string };
      if (!res.ok || !body.signedUrl) {
        throw new Error(body.error || 'Failed generating temporary link.');
      }
      window.open(body.signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to preview asset.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {/* Upload Box */}
      <section className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Upload Validated Asset
        </h2>
        <p className="font-mono text-[11px] text-text-muted">
          Allowed: PNG, JPEG, WebP images (up to 8 MB) and PDFs (up to 15 MB).
          Magic-byte signatures and MIME headers are verified server-side.
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField label="Select File" htmlFor="media-file-input">
            <input
              id="media-file-input"
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className={`${ADMIN_INPUT_CLASS} text-xs`}
            />
          </AdminField>

          <AdminField label="Category" htmlFor="media-cat-select">
            <select
              id="media-cat-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as MediaCategory)}
              className={ADMIN_SELECT_CLASS}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </AdminField>

          <AdminField label="Alt Text" htmlFor="media-alt">
            <input
              id="media-alt"
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Descriptive accessibility alt text"
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Caption" htmlFor="media-caption">
            <input
              id="media-caption"
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Optional figure caption"
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>
              Store in public bucket (unchecked stores strictly in private
              owner-only bucket)
            </span>
          </label>

          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={uploadProgress !== null}
            onClick={handleUpload}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {uploadProgress !== null
                ? `Uploading ${uploadProgress}%`
                : 'Upload Asset'}
            </span>
          </Button>
        </div>
      </section>

      {/* Filter & Asset Grid */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
          Stored Media ({visibleAssets.length})
        </span>
        <select
          aria-label="Filter media assets by category"
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className={`${ADMIN_SELECT_CLASS} w-auto`}
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {visibleAssets.length === 0 ? (
        <div className="rounded-sm border border-border bg-surface p-8 text-center font-mono text-xs text-text-muted">
          No media records uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleAssets.map((asset) => {
            const isImg = asset.mimeType.startsWith('image/');
            return (
              <article
                key={asset.id}
                className="flex flex-col justify-between gap-3 rounded-sm border border-border bg-surface p-4"
              >
                <div>
                  <div className="mb-3 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-sm border border-border bg-bg">
                    {isImg && asset.isPublic && asset.publicUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={asset.publicUrl}
                        alt={asset.altText || asset.fileName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 font-mono text-[11px] text-text-muted">
                        {isImg ? (
                          <Lock className="h-5 w-5 text-signal" aria-hidden="true" />
                        ) : (
                          <FileText
                            className="h-5 w-5 text-signal"
                            aria-hidden="true"
                          />
                        )}
                        <span>{asset.mimeType}</span>
                      </div>
                    )}
                  </div>

                  <p className="truncate font-mono text-xs font-medium text-text-primary">
                    {asset.fileName}
                  </p>
                  <p className="mt-0.5 font-mono text-[10.5px] text-text-muted">
                    {asset.category} · {Math.round(asset.byteSize / 1024)} KB ·{' '}
                    {asset.isPublic ? 'Public' : 'Private'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <div className="flex items-center gap-2">
                    {asset.isPublic && asset.publicUrl ? (
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(asset.publicUrl);
                          setBanner({
                            kind: 'info',
                            text: `Copied URL for ${asset.fileName}`,
                          });
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-sm border border-border bg-bg px-2.5 font-mono text-[11px] text-text-secondary hover:border-accent hover:text-text-primary"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy URL</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openPrivateSignedUrl(asset)}
                        className="inline-flex h-8 items-center gap-1 rounded-sm border border-border bg-bg px-2.5 font-mono text-[11px] text-text-secondary hover:border-accent hover:text-text-primary"
                      >
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span>Signed URL</span>
                      </button>
                    )}
                  </div>

                  {confirmDeleteId === asset.id ? (
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() => handleDelete(asset)}
                      >
                        Confirm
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
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete ${asset.fileName}`}
                      onClick={() => setConfirmDeleteId(asset.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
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
