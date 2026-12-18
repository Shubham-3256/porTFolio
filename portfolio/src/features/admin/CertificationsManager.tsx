'use client';

import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  Edit3,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { BrutalistButton } from '@/components/ui/brutalist';
import type { CertificationEntry, MediaAssetRecord } from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminDeleteButton,
  AdminField,
  AdminStatusBanner,
} from './ui';

const MAX_CERT_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_MIMES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

function slugify(v: string): string {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function titleFromFilename(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '');
  return base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

const EMPTY_CERT: CertificationEntry = {
  id: '',
  slug: '',
  title: '',
  issuer: '',
  date: '',
  credentialId: '',
  credentialUrl: '',
  imageUrl: '',
  documentStoragePath: '',
  documentMimeType: '',
  documentPublic: false,
  displayOrder: 1,
  published: true,
};

export function CertificationsManager({
  initialEntries,
}: {
  initialEntries: readonly CertificationEntry[];
}) {
  const [entries, setEntries] = useState<CertificationEntry[]>([
    ...initialEntries,
  ]);
  const [editing, setEditing] = useState<CertificationEntry | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetRecord[]>([]);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadCertificateFile = async (file: File) => {
    if (!editing) return;
    setUploadError('');
    setBanner(null);

    if (!ACCEPTED_MIMES.has(file.type)) {
      setUploadError(
        'Unsupported format. Please upload PDF, JPG, JPEG, PNG, or WEBP.',
      );
      return;
    }
    if (file.size > MAX_CERT_BYTES) {
      setUploadError('Certificate document exceeds the 10 MB size limit.');
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.set('file', file);
      fd.set('category', 'certificate');
      fd.set('isPublic', 'false');
      fd.set('altText', editing.title || titleFromFilename(file.name));

      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: fd,
      });
      const body = (await res.json()) as {
        asset?: MediaAssetRecord;
        error?: string;
      };
      if (!res.ok || !body.asset) {
        throw new Error(body.error || 'Certificate upload failed.');
      }

      const uploaded = body.asset;
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              title: prev.title.trim()
                ? prev.title
                : titleFromFilename(file.name),
              documentStoragePath: uploaded.storagePath,
              documentMimeType: uploaded.mimeType,
            }
          : null,
      );
      setBanner({
        kind: 'success',
        text: `Attached "${file.name}". Save certification to persist changes.`,
      });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload certificate.',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadCertificateFile(file);
    }
  };

  const loadMediaLibrary = async () => {
    if (mediaOpen) {
      setMediaOpen(false);
      return;
    }
    setMediaOpen(true);
    if (mediaAssets.length > 0) return;

    setMediaLoading(true);
    try {
      const res = await fetch('/api/admin/media');
      const body = (await res.json()) as { assets?: MediaAssetRecord[] };
      const compatible = (body.assets ?? []).filter((a) =>
        ACCEPTED_MIMES.has(a.mimeType),
      );
      setMediaAssets(compatible);
    } catch {
      setUploadError('Unable to load Media Library assets.');
    } finally {
      setMediaLoading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setBanner(null);

    try {
      const res = await fetch('/api/admin/certifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editing.id ? { id: editing.id } : {}),
          slug:
            editing.slug ||
            `${slugify(editing.title)}-${Date.now().toString(36)}`,
          title: editing.title,
          issuer: editing.issuer ?? '',
          date: editing.date ?? '',
          credentialId: editing.credentialId ?? '',
          credentialUrl: editing.credentialUrl ?? '',
          documentStoragePath: editing.documentStoragePath ?? '',
          documentMimeType: editing.documentMimeType ?? '',
          documentPublic: Boolean(
            editing.documentStoragePath && editing.documentPublic,
          ),
          displayOrder: Number(editing.displayOrder ?? 0),
          published: editing.published ?? true,
        }),
      });
      const body = (await res.json()) as {
        entry?: CertificationEntry;
        error?: string;
      };
      if (!res.ok || !body.entry) throw new Error(body.error || 'Save failed.');
      const saved = body.entry;
      setEntries((prev) => {
        const exists = prev.some((x) => x.id === saved.id);
        return (
          exists
            ? prev.map((x) => (x.id === saved.id ? saved : x))
            : [...prev, saved]
        ).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      });
      setEditing(null);
      setMediaOpen(false);
      setUploadError('');
      setBanner({ kind: 'success', text: `Saved "${saved.title}".` });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to save entry.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBanner(null);
    try {
      const res = await fetch(
        `/api/admin/certifications?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error('Delete failed.');
      setEntries((prev) => prev.filter((x) => x.id !== id));
      if (editing?.id === id) setEditing(null);
      setBanner({ kind: 'success', text: 'Entry deleted.' });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  const attachedPreviewUrl = editing?.documentStoragePath
    ? `/api/admin/media?preview=${encodeURIComponent(editing.documentStoragePath)}`
    : '';
  const isImageDocument = Boolean(
    editing?.documentMimeType?.startsWith('image/') ||
      /\.(png|jpg|jpeg|webp)$/i.test(editing?.documentStoragePath ?? ''),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <BrutalistButton
          type="button"
          variant="primary"
          onClick={() => {
            setUploadError('');
            setMediaOpen(false);
            setEditing({ ...EMPTY_CERT, displayOrder: entries.length + 1 });
          }}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Certification</span>
        </BrutalistButton>
      </div>

      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {editing && (
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-4 rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-5"
        >
          <div className="flex items-center justify-between border-b border-[var(--vi-outline-variant,var(--color-border))] pb-3">
            <h2 className="font-display text-base font-medium">
              {editing.id
                ? `Edit: ${editing.title}`
                : 'New Certification'}
            </h2>
            <BrutalistButton
              type="button"
              variant="secondary"
              onClick={() => setEditing(null)}
              className="px-3 py-1.5 text-[11px]"
            >
              Cancel
            </BrutalistButton>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <AdminField label="Certification Title *" htmlFor="cert-title">
              <input
                id="cert-title"
                type="text"
                required
                minLength={2}
                maxLength={160}
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                placeholder="Deep Learning Specialization"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Issuing Organization (Optional)" htmlFor="cert-issuer">
              <input
                id="cert-issuer"
                type="text"
                maxLength={140}
                value={editing.issuer}
                onChange={(e) =>
                  setEditing({ ...editing, issuer: e.target.value })
                }
                placeholder="DeepLearning.AI / Coursera"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Issue Date (Optional)" htmlFor="cert-date">
              <input
                id="cert-date"
                type="text"
                maxLength={60}
                value={editing.date}
                onChange={(e) =>
                  setEditing({ ...editing, date: e.target.value })
                }
                placeholder="Aug 2024"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Credential ID (Optional)" htmlFor="cert-id">
              <input
                id="cert-id"
                type="text"
                maxLength={120}
                value={editing.credentialId ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, credentialId: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="Verification URL (Optional)"
              htmlFor="cert-url"
              className="sm:col-span-2"
            >
              <input
                id="cert-url"
                type="url"
                value={editing.credentialUrl ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, credentialUrl: e.target.value })
                }
                placeholder="https://..."
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            {/* Certificate Document Upload & Media Library Picker */}
            <div className="sm:col-span-2 flex flex-col gap-3 border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface-low,var(--color-bg))] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--vi-ink-variant,var(--color-text-secondary))]">
                  Certificate Document (Optional · PDF, JPG, PNG, WEBP · Max 10 MB)
                </span>
                <button
                  type="button"
                  onClick={() => void loadMediaLibrary()}
                  className="inline-flex items-center gap-1.5 border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--vi-ink,var(--color-text-primary))] hover:border-[var(--vi-accent,#0009F2)] hover:text-[var(--vi-accent,#0009F2)]"
                >
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{mediaOpen ? 'Hide Media Library' : 'Select from Media Library'}</span>
                </button>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center gap-2 border border-dashed p-4 text-center transition-colors ${
                  dragActive
                    ? 'border-[var(--vi-accent,#0009F2)] bg-[var(--vi-surface,var(--color-surface))]'
                    : 'border-[var(--vi-outline-variant,var(--color-border))]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  aria-label="Upload certificate document"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void uploadCertificateFile(file);
                    e.target.value = '';
                  }}
                />
                <UploadCloud className="h-5 w-5 text-[var(--vi-accent,#0009F2)]" aria-hidden="true" />
                <p className="font-body text-xs text-[var(--vi-ink-variant,var(--color-text-secondary))]">
                  {uploading
                    ? 'Uploading and validating certificate...'
                    : 'Drag and drop a certificate file here, or select from your device.'}
                </p>
                <BrutalistButton
                  type="button"
                  variant="secondary"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 text-[11px]"
                >
                  <span>
                    {editing.documentStoragePath
                      ? 'Replace Document'
                      : 'Choose File'}
                  </span>
                </BrutalistButton>
              </div>

              {uploadError && (
                <AdminStatusBanner kind="error" message={uploadError} />
              )}

              {mediaOpen && (
                <div className="border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-3">
                  {mediaLoading ? (
                    <p className="font-mono text-xs text-[var(--vi-ink-variant)]">
                      Loading compatible Media Library files...
                    </p>
                  ) : mediaAssets.length === 0 ? (
                    <p className="font-mono text-xs text-[var(--vi-ink-variant)]">
                      No compatible PDF or image assets found in Media Library.
                    </p>
                  ) : (
                    <AdminField label="Choose Existing Asset" htmlFor="cert-media-select">
                      <select
                        id="cert-media-select"
                        className={ADMIN_SELECT_CLASS}
                        value={editing.documentStoragePath ?? ''}
                        onChange={(e) => {
                          const selected = mediaAssets.find(
                            (a) => a.storagePath === e.target.value,
                          );
                          if (!selected) return;
                          setEditing({
                            ...editing,
                            documentStoragePath: selected.storagePath,
                            documentMimeType: selected.mimeType,
                          });
                        }}
                      >
                        <option value="">-- Select a document --</option>
                        {mediaAssets.map((a) => (
                          <option key={a.id} value={a.storagePath}>
                            {a.fileName} ({a.category})
                          </option>
                        ))}
                      </select>
                    </AdminField>
                  )}
                </div>
              )}

              {editing.documentStoragePath && (
                <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {isImageDocument ? (
                      <ImageIcon className="h-5 w-5 shrink-0 text-[var(--vi-accent,#0009F2)]" aria-hidden="true" />
                    ) : (
                      <FileText className="h-5 w-5 shrink-0 text-[var(--vi-accent,#0009F2)]" aria-hidden="true" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-[var(--vi-ink)]">
                        {editing.documentStoragePath}
                      </p>
                      <p className="font-mono text-[10px] uppercase text-[var(--vi-ink-variant)]">
                        {editing.documentMimeType || 'Stored document'} ·{' '}
                        {editing.documentPublic ? 'Publicly viewable' : 'Private'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={attachedPreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 border border-[var(--vi-outline-variant)] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--vi-accent,#0009F2)] hover:border-[var(--vi-accent,#0009F2)]"
                    >
                      <span>Preview</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          documentStoragePath: '',
                          documentMimeType: '',
                          documentPublic: false,
                        })
                      }
                      className="inline-flex items-center gap-1 border border-[var(--vi-outline-variant)] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--vi-ink-variant)] hover:border-[var(--vi-error,#BA1A1A)] hover:text-[var(--vi-error,#BA1A1A)]"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <AdminField label="Display Order" htmlFor="cert-order">
              <input
                id="cert-order"
                type="number"
                min={0}
                value={editing.displayOrder ?? 0}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    displayOrder: Number(e.target.value),
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 font-body text-sm text-[var(--vi-ink)]">
                <input
                  type="checkbox"
                  checked={editing.published ?? true}
                  onChange={(e) =>
                    setEditing({ ...editing, published: e.target.checked })
                  }
                />
                <span>Published on portfolio</span>
              </label>

              <label className="flex items-center gap-2 font-body text-sm text-[var(--vi-ink)]">
                <input
                  type="checkbox"
                  disabled={!editing.documentStoragePath}
                  checked={Boolean(
                    editing.documentStoragePath && editing.documentPublic,
                  )}
                  onChange={(e) =>
                    setEditing({ ...editing, documentPublic: e.target.checked })
                  }
                />
                <span className={!editing.documentStoragePath ? 'opacity-50' : undefined}>
                  Make certificate document publicly viewable
                </span>
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <BrutalistButton type="submit" variant="primary" disabled={saving || uploading}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Certification'}</span>
            </BrutalistButton>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--vi-outline-variant,var(--color-border))] rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))]">
        {entries.length === 0 ? (
          <p className="p-4 text-sm text-[var(--vi-ink-variant)]">
            No certifications added yet (empty certifications section stays hidden
            on the public site).
          </p>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-display text-sm font-medium text-[var(--vi-ink)]">
                  {entry.title}
                </p>
                <p className="font-mono text-xs text-[var(--vi-ink-variant)]">
                  {[
                    entry.issuer,
                    entry.date,
                    entry.documentStoragePath
                      ? entry.documentPublic
                        ? 'Document Public'
                        : 'Document Private'
                      : '',
                    entry.published === false ? 'Hidden' : '',
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'No metadata'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <BrutalistButton
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setUploadError('');
                    setMediaOpen(false);
                    setEditing(entry);
                  }}
                  className="px-3 py-1.5 text-[11px]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </BrutalistButton>
                <AdminDeleteButton
                  label={`Delete ${entry.title}`}
                  onDelete={() => handleDelete(entry.id)}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
