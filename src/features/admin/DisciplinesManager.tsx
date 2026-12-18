'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui';
import type { DisciplineItem } from '@/types/portfolio';
import { adminSave } from './request';
import { ADMIN_INPUT_CLASS, AdminField, AdminStatusBanner, StringListInput } from './ui';

export function DisciplinesManager({ initialDisciplines }: { initialDisciplines: readonly DisciplineItem[] }) {
  const [records, setRecords] = useState(initialDisciplines);
  const [editing, setEditing] = useState<DisciplineItem>();
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; message: string }>();

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setBanner(undefined);
    try {
      const { discipline } = await adminSave<{ discipline: DisciplineItem }>('/api/admin/disciplines', {
        ...Object.fromEntries(fields), slug: editing.slug, keywords: editing.keywords,
        displayOrder: Number(fields.get('displayOrder')), published: fields.has('published'),
      });
      setRecords((list) => list.map((item) => item.id === discipline.id ? discipline : item)
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)));
      setEditing(undefined);
      setBanner({ kind: 'success', message: 'Discipline saved.' });
    } catch (error) {
      setBanner({ kind: 'error', message: error instanceof Error ? error.message : 'Could not save this discipline.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {banner && <AdminStatusBanner {...banner} />}
      {editing && <form key={editing.id} onSubmit={save} className="space-y-3 rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-surface))] p-5">
        <h2 className="font-headline font-semibold">Edit {editing.title}</h2>
        <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
          <AdminField label="Title" htmlFor="discipline-title">
            <input id="discipline-title" name="title" defaultValue={editing.title} required maxLength={120} className={ADMIN_INPUT_CLASS} />
          </AdminField>
          <AdminField label="Demo button label" htmlFor="discipline-action" hint="Leave blank to use the demonstration’s default.">
            <input id="discipline-action" name="actionLabel" defaultValue={editing.actionLabel} maxLength={60} className={ADMIN_INPUT_CLASS} />
          </AdminField>
          <AdminField label="Short description" htmlFor="discipline-description" className="sm:col-span-2">
            <textarea id="discipline-description" name="description" defaultValue={editing.description} required minLength={5} maxLength={800} rows={2} className={ADMIN_INPUT_CLASS} />
          </AdminField>
          <StringListInput label="Technology tags" values={[...editing.keywords]} onChange={(keywords) => setEditing({ ...editing, keywords })} />
          <div className="flex items-end gap-4">
            <AdminField label="Order" htmlFor="discipline-order">
              <input id="discipline-order" name="displayOrder" type="number" min={0} max={10000} defaultValue={editing.displayOrder ?? 0} required className={ADMIN_INPUT_CLASS} />
            </AdminField>
            <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={editing.published} />Published</label>
          </div>
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={busy}>{busy ? 'Saving…' : 'Save discipline'}</Button>
          <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => setEditing(undefined)}>Cancel</Button>
        </div>
      </form>}
      {records.length === 0 ? <p className="text-sm text-text-secondary">No expertise disciplines are configured.</p> : (
        <ul className="divide-y divide-[var(--vi-outline-variant,var(--color-border))] border-y border-[var(--vi-outline-variant,var(--color-border))]">
          {records.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-text-muted">{item.published ? 'Published' : 'Hidden'} · Order {item.displayOrder}</p>
              </div>
              <Button size="sm" variant="secondary" disabled={busy} aria-label={`Edit ${item.title}`} onClick={() => { setEditing(item); setBanner(undefined); }}>Edit</Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
