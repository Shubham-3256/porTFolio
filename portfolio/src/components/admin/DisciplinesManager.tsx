'use client';

import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import type {
  DisciplineIconKey,
  DisciplineItem,
  ProjectItem,
} from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminField,
  AdminStatusBanner,
  StringListInput,
} from './ui';

const APPROVED_ICONS: readonly { value: DisciplineIconKey; label: string }[] = [
  { value: 'ml', label: 'Machine Learning (BrainCircuit)' },
  { value: 'dl', label: 'Deep Learning (Layers)' },
  { value: 'ds', label: 'Data Science (LineChart)' },
  { value: 'genai', label: 'Generative AI (Sparkles)' },
  { value: 'agentic', label: 'Agentic AI (Workflow)' },
  { value: 'research', label: 'AI Research (Microscope)' },
];

export function DisciplinesManager({
  initialDisciplines,
  projects,
}: {
  initialDisciplines: readonly DisciplineItem[];
  projects: readonly ProjectItem[];
}) {
  const [items, setItems] = useState<DisciplineItem[]>([...initialDisciplines]);
  const [editing, setEditing] = useState<DisciplineItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const startNew = () => {
    const nextNum = String(items.length + 1).padStart(2, '0');
    setEditing({
      id: '',
      slug: '',
      index: nextNum,
      title: '',
      icon: 'ml',
      description: '',
      keywords: [],
      relatedProjectIds: [],
      displayOrder: items.length + 1,
      published: true,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setBanner(null);

    const autoSlug =
      editing.slug ||
      editing.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    try {
      const res = await fetch('/api/admin/disciplines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(editing.id ? { id: editing.id } : {}),
          slug: autoSlug,
          index: editing.index,
          title: editing.title,
          icon: editing.icon,
          description: editing.description,
          keywords: editing.keywords,
          relatedProjectIds: editing.relatedProjectIds ?? [],
          displayOrder: Number(editing.displayOrder ?? 0),
          published: editing.published ?? true,
        }),
      });
      const body = (await res.json()) as {
        discipline?: DisciplineItem;
        error?: string;
      };
      if (!res.ok || !body.discipline) {
        throw new Error(body.error || 'Failed saving discipline.');
      }
      const saved = body.discipline;
      setItems((prev) => {
        const exists = prev.some((x) => x.id === saved.id);
        return (
          exists ? prev.map((x) => (x.id === saved.id ? saved : x)) : [...prev, saved]
        ).sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      });
      setEditing(null);
      setBanner({ kind: 'success', text: `Saved discipline "${saved.title}".` });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Save failed.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/disciplines?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error('Delete failed.');
      setItems((prev) => prev.filter((x) => x.id !== id));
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
        <Button type="button" variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Discipline</span>
        </Button>
      </div>

      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {editing && (
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-4 rounded-sm border border-accent/40 bg-surface p-6"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-headline text-base font-semibold text-text-primary">
              {editing.id ? `Edit: ${editing.title}` : 'New Discipline'}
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

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <AdminField label="Index (e.g. 01)" htmlFor="disc-idx">
              <input
                id="disc-idx"
                type="text"
                required
                value={editing.index}
                onChange={(e) =>
                  setEditing({ ...editing, index: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Title" htmlFor="disc-title">
              <input
                id="disc-title"
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Icon" htmlFor="disc-icon">
              <select
                id="disc-icon"
                value={editing.icon}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    icon: e.target.value as DisciplineIconKey,
                  })
                }
                className={ADMIN_SELECT_CLASS}
              >
                {APPROVED_ICONS.map((ic) => (
                  <option key={ic.value} value={ic.value}>
                    {ic.label}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField
              label="Description"
              htmlFor="disc-desc"
              className="md:col-span-3"
            >
              <textarea
                id="disc-desc"
                rows={2}
                required
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Display Order" htmlFor="disc-order">
              <input
                id="disc-order"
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

            <AdminField label="Related Project Slugs" htmlFor="disc-rel">
              <select
                id="disc-rel"
                value=""
                onChange={(e) => {
                  const val = e.target.value;
                  if (val && !(editing.relatedProjectIds ?? []).includes(val)) {
                    setEditing({
                      ...editing,
                      relatedProjectIds: [
                        ...(editing.relatedProjectIds ?? []),
                        val,
                      ],
                    });
                  }
                }}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="">Attach project association...</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </select>
            </AdminField>

            <label className="flex cursor-pointer items-center gap-2 self-end pb-2 font-mono text-xs text-text-primary">
              <input
                type="checkbox"
                checked={editing.published !== false}
                onChange={(e) =>
                  setEditing({ ...editing, published: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>Visible on public website</span>
            </label>
          </div>

          <StringListInput
            label="Keywords"
            values={[...editing.keywords]}
            onChange={(next) => setEditing({ ...editing, keywords: next })}
          />

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Discipline'}</span>
            </Button>
          </div>
        </form>
      )}

      <div className="divide-y divide-border rounded-sm border border-border bg-surface">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-accent">{item.index}</span>
                <span className="text-text-muted">[{item.icon}]</span>
                {item.published === false && (
                  <span className="rounded-sm border border-border px-1.5 py-0.5 text-[10px] uppercase text-text-muted">
                    Hidden
                  </span>
                )}
              </div>
              <h3 className="font-headline text-base font-semibold text-text-primary">
                {item.title}
              </h3>
              <p className="font-body text-xs text-text-secondary">
                {item.description}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setEditing(item)}
              >
                <Edit3 className="h-3 w-3" aria-hidden="true" />
                <span>Edit</span>
              </Button>
              <button
                type="button"
                aria-label={`Delete ${item.title}`}
                onClick={() => handleDelete(item.id)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
