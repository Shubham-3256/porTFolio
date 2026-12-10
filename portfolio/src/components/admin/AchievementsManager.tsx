'use client';

import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import type { AchievementEntry } from '@/types/portfolio';
import { ADMIN_INPUT_CLASS, AdminField, AdminStatusBanner } from './ui';

function slugify(v: string): string {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const EMPTY_ACH: AchievementEntry = {
  id: '',
  slug: '',
  title: '',
  description: '',
  date: '',
  linkUrl: '',
  supportingDocUrl: '',
  displayOrder: 1,
  published: true,
};

export function AchievementsManager({
  initialEntries,
}: {
  initialEntries: readonly AchievementEntry[];
}) {
  const [entries, setEntries] = useState<AchievementEntry[]>([
    ...initialEntries,
  ]);
  const [editing, setEditing] = useState<AchievementEntry | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setBanner(null);

    try {
      const res = await fetch('/api/admin/achievements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editing.id ? { id: editing.id } : {}),
          slug:
            editing.slug ||
            `${slugify(editing.title)}-${Date.now().toString(36)}`,
          title: editing.title,
          description: editing.description,
          date: editing.date,
          linkUrl: editing.linkUrl ?? '',
          supportingDocUrl: editing.supportingDocUrl ?? '',
          displayOrder: Number(editing.displayOrder ?? 0),
          published: editing.published ?? true,
        }),
      });
      const body = (await res.json()) as {
        entry?: AchievementEntry;
        error?: string;
      };
      if (!res.ok || !body.entry) throw new Error(body.error || 'Save failed.');
      const saved = body.entry;
      setEntries((prev) => {
        const exists = prev.some((x) => x.id === saved.id);
        return (
          exists ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved]
        ).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      });
      setEditing(null);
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
    try {
      const res = await fetch(
        `/api/admin/achievements?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error('Delete failed.');
      setEntries((prev) => prev.filter((x) => x.id !== id));
      if (editing?.id === id) setEditing(null);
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
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() =>
            setEditing({ ...EMPTY_ACH, displayOrder: entries.length + 1 })
          }
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Achievement</span>
        </Button>
      </div>

      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {editing && (
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-4 rounded-sm border border-accent/40 bg-surface p-6"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-headline text-base font-semibold">
              {editing.id ? `Edit: ${editing.title}` : 'New Achievement'}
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
            <AdminField label="Achievement Title" htmlFor="ach-title">
              <input
                id="ach-title"
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Date" htmlFor="ach-date">
              <input
                id="ach-date"
                type="text"
                value={editing.date}
                onChange={(e) =>
                  setEditing({ ...editing, date: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="Description"
              htmlFor="ach-desc"
              className="md:col-span-2"
            >
              <textarea
                id="ach-desc"
                rows={3}
                required
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Reference URL" htmlFor="ach-link">
              <input
                id="ach-link"
                type="url"
                value={editing.linkUrl ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, linkUrl: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Supporting Document Path / URL" htmlFor="ach-doc">
              <input
                id="ach-doc"
                type="text"
                value={editing.supportingDocUrl ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, supportingDocUrl: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <label className="flex cursor-pointer items-center gap-2 font-mono text-xs">
              <input
                type="checkbox"
                checked={editing.published !== false}
                onChange={(e) =>
                  setEditing({ ...editing, published: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>Visible on public portfolio</span>
            </label>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Achievement'}</span>
            </Button>
          </div>
        </form>
      )}

      <div className="divide-y divide-border rounded-sm border border-border bg-surface">
        {entries.length === 0 ? (
          <p className="p-6 font-mono text-xs text-text-muted">
            No achievements recorded yet (empty section remains hidden on public
            site).
          </p>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h3 className="font-headline text-base font-semibold text-text-primary">
                  {entry.title}
                </h3>
                <p className="font-body text-xs text-text-secondary">
                  {entry.description}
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
                <button
                  type="button"
                  aria-label={`Delete ${entry.title}`}
                  onClick={() => handleDelete(entry.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
