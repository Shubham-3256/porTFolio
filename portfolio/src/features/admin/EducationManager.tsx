'use client';

import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Save } from 'lucide-react';
import { formatPeriodLabel } from '@/lib/identityAndJourney';
import { Button } from '@/components/ui';
import type { EducationEntry } from '@/types/portfolio';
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

const EMPTY_EDU: EducationEntry = {
  id: '',
  slug: '',
  qualification: '',
  institution: '',
  startDate: '',
  endDate: '',
  period: '',
  performance: '',
  description: '',
  coursework: [],
  achievements: [],
  displayOrder: 1,
  published: true,
};

export function EducationManager({
  initialEntries,
}: {
  initialEntries: readonly EducationEntry[];
}) {
  const [entries, setEntries] = useState<EducationEntry[]>([...initialEntries]);
  const [editing, setEditing] = useState<EducationEntry | null>(null);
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
      const res = await fetch('/api/admin/education', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editing.id ? { id: editing.id } : {}),
          slug:
            editing.slug ||
            `${slugify(editing.qualification)}-${Date.now().toString(36)}`,
          qualification: editing.qualification,
          institution: editing.institution,
          startDate: editing.startDate ?? '',
          endDate: editing.endDate ?? '',
          period: editing.period,
          performance: editing.performance,
          description: editing.description ?? '',
          coursework: editing.coursework,
          achievements: editing.achievements,
          displayOrder: Number(editing.displayOrder ?? 0),
          published: editing.published ?? true,
        }),
      });
      const body = (await res.json()) as {
        entry?: EducationEntry;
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
      setBanner({ kind: 'success', text: `Saved "${saved.qualification}".` });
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
        `/api/admin/education?id=${encodeURIComponent(id)}`,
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
            setEditing({ ...EMPTY_EDU, displayOrder: entries.length + 1 })
          }
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Education</span>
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
              {editing.id ? `Edit: ${editing.qualification}` : 'New Education Entry'}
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
            <AdminField label="Qualification / Degree" htmlFor="edu-qual">
              <input
                id="edu-qual"
                type="text"
                required
                value={editing.qualification}
                onChange={(e) =>
                  setEditing({ ...editing, qualification: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Institution" htmlFor="edu-inst">
              <input
                id="edu-inst"
                type="text"
                value={editing.institution}
                onChange={(e) =>
                  setEditing({ ...editing, institution: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Start Date" htmlFor="edu-start">
              <input
                id="edu-start"
                type="text"
                value={editing.startDate ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, startDate: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="End Date" htmlFor="edu-end">
              <input
                id="edu-end"
                type="text"
                value={editing.endDate ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, endDate: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Date label override" htmlFor="edu-period">
              <input
                id="edu-period"
                type="text"
                value={editing.period}
                onChange={(e) =>
                  setEditing({ ...editing, period: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="CGPA / Academic Result" htmlFor="edu-perf">
              <input
                id="edu-perf"
                type="text"
                value={editing.performance}
                onChange={(e) =>
                  setEditing({ ...editing, performance: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Description" htmlFor="edu-desc" className="sm:col-span-2">
              <textarea
                id="edu-desc"
                rows={2}
                value={editing.description ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Display Order" htmlFor="edu-order">
              <input
                id="edu-order"
                type="number"
                min={0}
                value={editing.displayOrder ?? 0}
                onChange={(e) =>
                  setEditing({ ...editing, displayOrder: Number(e.target.value) })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <label className="flex cursor-pointer items-center gap-2 self-end pb-2 text-sm">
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <StringListInput
              label="Relevant Coursework"
              values={[...editing.coursework]}
              onChange={(next) => setEditing({ ...editing, coursework: next })}
            />
            <StringListInput
              label="Academic Honors / Achievements"
              values={[...editing.achievements]}
              onChange={(next) =>
                setEditing({ ...editing, achievements: next })
              }
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Education'}</span>
            </Button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--vi-outline-variant,var(--color-border))] border-y border-[var(--vi-outline-variant,var(--color-border))]">
        {entries.length === 0 && <p className="py-3 text-sm text-text-muted">No education entries yet.</p>}
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <h3 className="break-words font-headline text-base font-semibold text-text-primary">
                {entry.qualification}
              </h3>
              <p className="text-sm text-text-muted">
                {[entry.published === false ? 'Hidden' : 'Published', entry.institution, formatPeriodLabel(entry), entry.performance]
                  .filter(Boolean)
                  .join(' · ')}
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
              <AdminDeleteButton label={`Delete ${entry.qualification}`} onDelete={() => handleDelete(entry.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
