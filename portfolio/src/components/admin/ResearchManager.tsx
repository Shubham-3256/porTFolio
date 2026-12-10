'use client';

import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import type {
  MediaAssetRecord,
  ProjectItem,
  PublicationStatus,
  ResearchEntry,
} from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminField,
  AdminStatusBanner,
  StringListInput,
} from './ui';

function slugify(v: string): string {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const EMPTY_RESEARCH: ResearchEntry = {
  id: '',
  slug: '',
  title: '',
  status: 'Ongoing Research',
  domain: '',
  summary: '',
  methodology: '',
  datasetInfo: '',
  experimentalResultsSummary: '',
  concepts: [],
  authors: [],
  venue: '',
  doi: '',
  paperUrl: '',
  paperPdfUrl: '',
  supportingScreenshots: [],
  repoUrl: '',
  relatedProjectSlug: '',
  publicationDate: '',
  publicationStatus: 'draft',
  displayOrder: 1,
  published: false,
};

export function ResearchManager({
  initialEntries,
  projects,
  mediaAssets,
}: {
  initialEntries: readonly ResearchEntry[];
  projects: readonly ProjectItem[];
  mediaAssets: readonly MediaAssetRecord[];
}) {
  const [entries, setEntries] = useState<ResearchEntry[]>([...initialEntries]);
  const [editing, setEditing] = useState<ResearchEntry | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const pdfAssets = mediaAssets.filter(
    (a) => a.isPublic && a.mimeType === 'application/pdf',
  );
  const imageAssets = mediaAssets.filter(
    (a) => a.isPublic && a.mimeType.startsWith('image/'),
  );

  const startNew = () => {
    setEditing({
      ...EMPTY_RESEARCH,
      displayOrder: entries.length + 1,
    });
    setBanner(null);
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setBanner(null);

    try {
      const res = await fetch('/api/admin/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editing.id ? { id: editing.id } : {}),
          slug: editing.slug || slugify(editing.title),
          title: editing.title,
          domain: editing.domain,
          status: editing.status,
          summary: editing.summary,
          methodology: editing.methodology,
          datasetInfo: editing.datasetInfo ?? '',
          experimentalResultsSummary: editing.experimentalResultsSummary ?? '',
          concepts: editing.concepts,
          authors: editing.authors ?? [],
          venue: editing.venue ?? '',
          doi: editing.doi ?? '',
          paperUrl: editing.paperUrl ?? '',
          paperPdfUrl: editing.paperPdfUrl ?? '',
          supportingScreenshots: editing.supportingScreenshots ?? [],
          repoUrl: editing.repoUrl ?? '',
          relatedProjectSlug: editing.relatedProjectSlug ?? '',
          publicationDate: editing.publicationDate ?? '',
          publicationStatus:
            editing.publicationStatus ??
            (editing.published ? 'published' : 'draft'),
          displayOrder: Number(editing.displayOrder ?? 0),
        }),
      });
      const body = (await res.json()) as {
        entry?: ResearchEntry;
        error?: string;
      };
      if (!res.ok || !body.entry) {
        throw new Error(body.error || 'Failed saving research entry.');
      }
      const saved = body.entry;
      setEntries((prev) => {
        const exists = prev.some((x) => x.id === saved.id);
        return exists
          ? prev.map((x) => (x.id === saved.id ? saved : x))
          : [...prev, saved];
      });
      setEditing(null);
      setBanner({
        kind: 'success',
        text: `Saved research record "${saved.title}".`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to save entry.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry: ResearchEntry) => {
    try {
      const res = await fetch(
        `/api/admin/research?id=${encodeURIComponent(entry.id)}`,
        { method: 'DELETE' },
      );
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Delete failed.');
      setEntries((prev) => prev.filter((x) => x.id !== entry.id));
      setConfirmDeleteId(null);
      if (editing?.id === entry.id) setEditing(null);
      setBanner({ kind: 'success', text: `Deleted "${entry.title}".` });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Button type="button" variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Research Entry</span>
        </Button>
      </div>

      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {editing && (
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-5 rounded-sm border border-accent/40 bg-surface p-6"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-headline text-lg font-semibold text-text-primary">
              {editing.id ? `Edit: ${editing.title}` : 'New Research Record'}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AdminField label="Research Title" htmlFor="res-title">
              <input
                id="res-title"
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Slug" htmlFor="res-slug">
              <input
                id="res-slug"
                type="text"
                required
                value={editing.slug ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, slug: slugify(e.target.value) })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Research Area / Domain" htmlFor="res-domain">
              <input
                id="res-domain"
                type="text"
                required
                value={editing.domain}
                onChange={(e) =>
                  setEditing({ ...editing, domain: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Research Stage" htmlFor="res-stage">
              <select
                id="res-stage"
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value })
                }
                className={ADMIN_SELECT_CLASS}
              >
                <option value="Ongoing Research">Ongoing Research</option>
                <option value="Manuscript in Preparation">
                  Manuscript in Preparation
                </option>
                <option value="Preprint">Preprint</option>
                <option value="Under Review">Under Review</option>
                <option value="Published">Published</option>
              </select>
            </AdminField>

            <AdminField
              label="Visibility Status"
              htmlFor="res-pub-status"
            >
              <select
                id="res-pub-status"
                value={editing.publicationStatus ?? 'draft'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    publicationStatus: e.target.value as PublicationStatus,
                  })
                }
                className={ADMIN_SELECT_CLASS}
              >
                <option value="draft">Draft</option>
                <option value="published">Published on Site</option>
                <option value="archived">Archived</option>
              </select>
            </AdminField>

            <AdminField label="Related Project" htmlFor="res-proj">
              <select
                id="res-proj"
                value={editing.relatedProjectSlug ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    relatedProjectSlug: e.target.value,
                  })
                }
                className={ADMIN_SELECT_CLASS}
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.title} (/projects/{p.slug})
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField label="Summary" htmlFor="res-summary" className="md:col-span-2">
              <textarea
                id="res-summary"
                rows={3}
                required
                value={editing.summary}
                onChange={(e) =>
                  setEditing({ ...editing, summary: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="Methodology"
              htmlFor="res-methodology"
              className="md:col-span-2"
            >
              <textarea
                id="res-methodology"
                rows={3}
                value={editing.methodology}
                onChange={(e) =>
                  setEditing({ ...editing, methodology: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Dataset Information" htmlFor="res-dataset">
              <textarea
                id="res-dataset"
                rows={2}
                value={editing.datasetInfo ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, datasetInfo: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="Experimental Results Summary"
              htmlFor="res-results"
            >
              <textarea
                id="res-results"
                rows={2}
                value={editing.experimentalResultsSummary ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    experimentalResultsSummary: e.target.value,
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Publication Venue" htmlFor="res-venue">
              <input
                id="res-venue"
                type="text"
                value={editing.venue ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, venue: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="DOI" htmlFor="res-doi">
              <input
                id="res-doi"
                type="text"
                value={editing.doi ?? ''}
                onChange={(e) => setEditing({ ...editing, doi: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="External Paper URL" htmlFor="res-paper-url">
              <input
                id="res-paper-url"
                type="url"
                value={editing.paperUrl ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, paperUrl: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Paper PDF Path / URL" htmlFor="res-pdf">
              <div className="flex flex-col gap-2">
                <input
                  id="res-pdf"
                  type="text"
                  value={editing.paperPdfUrl ?? ''}
                  onChange={(e) =>
                    setEditing({ ...editing, paperPdfUrl: e.target.value })
                  }
                  className={ADMIN_INPUT_CLASS}
                />
                {pdfAssets.length > 0 && (
                  <select
                    aria-label="Choose uploaded research PDF"
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        setEditing({ ...editing, paperPdfUrl: e.target.value });
                      }
                    }}
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="">Pick uploaded PDF...</option>
                    {pdfAssets.map((a) => (
                      <option key={a.id} value={a.publicUrl}>
                        {a.fileName}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </AdminField>

            <AdminField label="Code Repository URL" htmlFor="res-repo-url">
              <input
                id="res-repo-url"
                type="url"
                value={editing.repoUrl ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, repoUrl: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Publication Date" htmlFor="res-pub-date">
              <input
                id="res-pub-date"
                type="text"
                value={editing.publicationDate ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, publicationDate: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <StringListInput
              label="Key Technical Concepts"
              values={[...editing.concepts]}
              onChange={(next) => setEditing({ ...editing, concepts: next })}
            />
            <StringListInput
              label="Authors"
              values={[...(editing.authors ?? [])]}
              onChange={(next) => setEditing({ ...editing, authors: next })}
            />
          </div>

          {imageAssets.length > 0 && (
            <AdminField label="Supporting Screenshot (Optional)" htmlFor="res-shot">
              <select
                id="res-shot"
                value={editing.supportingScreenshots?.[0]?.src ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditing({
                    ...editing,
                    supportingScreenshots: val
                      ? [{ src: val, alt: editing.title, caption: editing.domain }]
                      : [],
                  });
                }}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="">Use conceptual pipeline diagram</option>
                {imageAssets.map((img) => (
                  <option key={img.id} value={img.publicUrl}>
                    {img.fileName}
                  </option>
                ))}
              </select>
            </AdminField>
          )}

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Research'}</span>
            </Button>
          </div>
        </form>
      )}

      <div className="divide-y divide-border rounded-sm border border-border bg-surface">
        {entries.length === 0 ? (
          <p className="p-6 font-mono text-xs text-text-muted">
            No research entries in database yet.
          </p>
        ) : (
          entries.map((entry) => {
            const pubStatus =
              entry.publicationStatus ??
              (entry.published ? 'published' : 'draft');
            return (
              <div
                key={entry.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm border border-border bg-surface-elevated px-2 py-0.5 font-mono text-[10px] uppercase text-signal">
                      {entry.status}
                    </span>
                    <span className="rounded-sm border border-border px-2 py-0.5 font-mono text-[10px] uppercase text-text-muted">
                      {pubStatus}
                    </span>
                  </div>
                  <h3 className="font-headline text-base font-semibold text-text-primary">
                    {entry.title}
                  </h3>
                  <p className="font-mono text-xs text-text-muted">
                    {entry.domain}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setEditing(entry)}
                  >
                    <Edit3 className="h-3 w-3" aria-hidden="true" />
                    <span>Edit</span>
                  </Button>

                  {confirmDeleteId === entry.id ? (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() => handleDelete(entry)}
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
                    </>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete ${entry.title}`}
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
