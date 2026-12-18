'use client';

import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Save } from 'lucide-react';
import { formatPeriodLabel } from '@/lib/identityAndJourney';
import { Button } from '@/components/ui';
import type { ExperienceEntry } from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  AdminField,
  AdminDeleteButton,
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

const EMPTY_EXP: ExperienceEntry = {
  id: '',
  slug: '',
  role: '',
  organization: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  location: '',
  period: '',
  summary: '',
  responsibilities: [],
  technologies: [],
  supportingLinks: [],
  displayOrder: 1,
  published: true,
};

export function ExperienceManager({
  initialEntries,
}: {
  initialEntries: readonly ExperienceEntry[];
}) {
  const [entries, setEntries] = useState<ExperienceEntry[]>([...initialEntries]);
  const [editing, setEditing] = useState<ExperienceEntry | null>(null);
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
      const res = await fetch('/api/admin/experience', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editing.id ? { id: editing.id } : {}),
          slug:
            editing.slug ||
            `${slugify(editing.organization)}-${slugify(editing.role)}-${Date.now().toString(36)}`,
          role: editing.role,
          organization: editing.organization,
          startDate: editing.startDate ?? '',
          endDate: editing.endDate ?? '',
          isCurrent: Boolean(editing.isCurrent),
          location: editing.location ?? '',
          period: editing.period,
          summary: editing.summary,
          responsibilities: editing.responsibilities,
          technologies: editing.technologies ?? [],
          displayOrder: Number(editing.displayOrder ?? 0),
          published: editing.published ?? true,
        }),
      });
      const body = (await res.json()) as {
        entry?: ExperienceEntry;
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
      setBanner({ kind: 'success', text: `Saved "${saved.role}".` });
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
        `/api/admin/experience?id=${encodeURIComponent(id)}`,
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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() =>
            setEditing({ ...EMPTY_EXP, displayOrder: entries.length + 1 })
          }
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Experience</span>
        </Button>
      </div>

      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {editing && (
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-4 rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-5"
        >
          <div className="flex items-center justify-between border-b border-[var(--vi-outline-variant,var(--color-border))] pb-3">
            <h2 className="font-headline text-base font-semibold">
              {editing.id
                ? `Edit: ${editing.role}`
                : 'New Experience Record'}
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <AdminField label="Role / Title" htmlFor="exp-role">
              <input
                id="exp-role"
                type="text"
                required
                value={editing.role}
                onChange={(e) =>
                  setEditing({ ...editing, role: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Organization" htmlFor="exp-org">
              <input
                id="exp-org"
                type="text"
                required
                value={editing.organization}
                onChange={(e) =>
                  setEditing({ ...editing, organization: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Start Date" htmlFor="exp-start">
              <input
                id="exp-start"
                type="text"
                value={editing.startDate ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, startDate: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="End Date" htmlFor="exp-end">
              <input
                id="exp-end"
                type="text"
                value={editing.endDate ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, endDate: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Date label override" htmlFor="exp-period">
              <input
                id="exp-period"
                type="text"
                value={editing.period}
                onChange={(e) =>
                  setEditing({ ...editing, period: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Location / Remote Status" htmlFor="exp-loc">
              <input
                id="exp-loc"
                type="text"
                placeholder="e.g. Remote · Hybrid"
                value={editing.location ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, location: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Summary" htmlFor="exp-summary" className="sm:col-span-2">
              <textarea
                id="exp-summary"
                rows={3}
                required
                value={editing.summary}
                onChange={(e) =>
                  setEditing({ ...editing, summary: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Display Order" htmlFor="exp-order">
              <input
                id="exp-order"
                type="number"
                min={0}
                value={editing.displayOrder ?? 0}
                onChange={(e) =>
                  setEditing({ ...editing, displayOrder: Number(e.target.value) })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <div className="flex flex-wrap items-center gap-5 self-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isCurrent)}
                  onChange={(e) =>
                    setEditing({ ...editing, isCurrent: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                <span>Current Role</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editing.published !== false}
                  onChange={(e) =>
                    setEditing({ ...editing, published: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                <span>Visible on site</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <StringListInput
              label="Responsibilities"
              values={[...editing.responsibilities]}
              onChange={(next) =>
                setEditing({ ...editing, responsibilities: next })
              }
            />
            <StringListInput
              label="Technologies"
              values={[...(editing.technologies ?? [])]}
              onChange={(next) =>
                setEditing({ ...editing, technologies: next })
              }
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Experience'}</span>
            </Button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--vi-outline-variant,var(--color-border))] border-y border-[var(--vi-outline-variant,var(--color-border))]">
        {entries.length === 0 && <p className="py-3 text-sm text-text-muted">No experience entries yet.</p>}
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <h3 className="break-words font-headline text-base font-semibold text-text-primary">
                {entry.role} — {entry.organization}
              </h3>
              <p className="text-sm text-text-muted">
                {[entry.published === false ? 'Hidden' : 'Published', formatPeriodLabel(entry), entry.location].filter(Boolean).join(' · ')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setEditing({ ...entry, period: entry.period === formatPeriodLabel({ ...entry, period: '' }) ? '' : entry.period })}
              >
                <Edit3 className="h-3 w-3" aria-hidden="true" />
                <span>Edit</span>
              </Button>
              <AdminDeleteButton label={`Delete ${entry.role}`} onDelete={() => handleDelete(entry.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
