'use client';

import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import type { SkillGroup } from '@/types/portfolio';
import { ADMIN_INPUT_CLASS, AdminField, AdminStatusBanner } from './ui';

function slugify(v: string): string {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function SkillsManager({
  initialGroups,
}: {
  initialGroups: readonly SkillGroup[];
}) {
  const [groups, setGroups] = useState<SkillGroup[]>([...initialGroups]);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [newSkillByCat, setNewSkillByCat] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const reloadGroups = async () => {
    const res = await fetch('/api/admin/skills');
    if (res.ok) {
      const data = (await res.json()) as { groups: SkillGroup[] };
      setGroups(data.groups);
    }
  };

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setBanner(null);

    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'category',
          data: {
            slug: slugify(catName),
            name: catName.trim(),
            description: catDesc.trim(),
            displayOrder: groups.length + 1,
            published: true,
          },
        }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed creating category.');
      setCatName('');
      setCatDesc('');
      await reloadGroups();
      setBanner({ kind: 'success', text: 'Skill category added.' });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to add category.',
      });
    }
  };

  const deleteCategory = async (categoryId: string, name: string) => {
    try {
      const res = await fetch(
        `/api/admin/skills?kind=category&id=${encodeURIComponent(categoryId)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error('Delete failed.');
      await reloadGroups();
      setBanner({ kind: 'success', text: `Deleted category "${name}".` });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  const addSkill = async (group: SkillGroup) => {
    const skillName = (newSkillByCat[group.id] ?? '').trim();
    if (!skillName) return;
    setBanner(null);

    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'skill',
          data: {
            categoryId: group.id,
            slug: `${slugify(group.category)}-${slugify(skillName)}-${Date.now().toString(36)}`,
            name: skillName,
            displayOrder: group.items.length + 1,
            published: true,
          },
        }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed adding skill.');
      setNewSkillByCat((prev) => ({ ...prev, [group.id]: '' }));
      await reloadGroups();
      setBanner({
        kind: 'success',
        text: `Added "${skillName}" to ${group.category}.`,
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to add skill.',
      });
    }
  };

  const deleteSkill = async (skillId: string, skillName: string) => {
    try {
      const res = await fetch(
        `/api/admin/skills?kind=skill&id=${encodeURIComponent(skillId)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error('Failed deleting skill.');
      await reloadGroups();
      setBanner({ kind: 'success', text: `Removed "${skillName}".` });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Remove failed.',
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      <form
        onSubmit={addCategory}
        className="grid grid-cols-1 gap-4 rounded-sm border border-border bg-surface p-5 sm:grid-cols-12 sm:items-end"
      >
        <AdminField
          label="New Category Name"
          htmlFor="skill-cat-name"
          className="sm:col-span-5"
        >
          <input
            id="skill-cat-name"
            type="text"
            required
            placeholder="e.g. MLOps & Observability"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>
        <AdminField
          label="Category Description (Optional)"
          htmlFor="skill-cat-desc"
          className="sm:col-span-5"
        >
          <input
            id="skill-cat-desc"
            type="text"
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>
        <Button type="submit" variant="primary" size="md" className="sm:col-span-2">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Category</span>
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {groups.map((group) => (
          <section
            key={group.id}
            className="flex flex-col justify-between gap-4 rounded-sm border border-border bg-surface p-5"
          >
            <div>
              <div className="mb-3 flex items-start justify-between gap-2 border-b border-border pb-2.5">
                <div>
                  <h2 className="font-headline text-base font-semibold text-text-primary">
                    {group.category}
                  </h2>
                  {group.description && (
                    <p className="font-body text-xs text-text-muted">
                      {group.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Delete category ${group.category}`}
                  onClick={() => deleteCategory(group.id, group.category)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item.id ?? item.name}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-bg px-2.5 py-1 font-mono text-xs text-text-primary"
                  >
                    <span>{item.name}</span>
                    {item.id && (
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => deleteSkill(item.id!, item.name)}
                        className="text-text-muted hover:text-accent"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2 border-t border-border pt-3">
              <input
                type="text"
                aria-label={`Add technology to ${group.category}`}
                placeholder={`Add technology to ${group.category}...`}
                value={newSkillByCat[group.id] ?? ''}
                onChange={(e) =>
                  setNewSkillByCat((prev) => ({
                    ...prev,
                    [group.id]: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill(group);
                  }
                }}
                className={`${ADMIN_INPUT_CLASS} flex-1 text-xs`}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => addSkill(group)}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </Button>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
