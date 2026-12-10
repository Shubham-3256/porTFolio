'use client';

import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  findProjectsForCategory,
  findProjectsForSkill,
} from '@/lib/technologyRelationships';
import type { ProjectItem, SkillGroup, SkillItem } from '@/types/portfolio';
import { RelatedProjects } from './RelatedProjects';

interface TechnologyDetailPanelProps {
  skillGroups: readonly SkillGroup[];
  selectedCategory: SkillGroup | null;
  selectedSkill: SkillItem | null;
  projects: readonly ProjectItem[];
  onSelectCategory: (categoryId: string | null) => void;
  onSelectSkill: (skill: SkillItem | null, categoryId?: string) => void;
  onReset: () => void;
}

export function TechnologyDetailPanel({
  skillGroups,
  selectedCategory,
  selectedSkill,
  projects,
  onSelectCategory,
  onSelectSkill,
  onReset,
}: TechnologyDetailPanelProps) {
  const totalTools = skillGroups.reduce((acc, g) => acc + g.items.length, 0);

  // Case 1: Specific technology selected -> highlight skill & exact matching published projects
  if (selectedSkill) {
    const ownerGroup =
      selectedCategory ??
      skillGroups.find((g) =>
        g.items.some(
          (i) => (i.id ?? i.name) === (selectedSkill.id ?? selectedSkill.name),
        ),
      ) ??
      null;
    const skillMatches = findProjectsForSkill(selectedSkill, projects);

    return (
      <div className="flex h-full flex-col justify-between gap-5 rounded-sm border border-border bg-surface/85 p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
            <div className="min-w-0">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal">
                Selected Technology
                {ownerGroup ? ` · ${ownerGroup.category}` : ''}
              </span>
              <h3 className="mt-1 font-headline text-xl font-semibold text-text-primary">
                {selectedSkill.name}
              </h3>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-border bg-bg px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Show All</span>
            </button>
          </div>

          {ownerGroup && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                  Tools in {ownerGroup.category}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSkill(null);
                    onSelectCategory(ownerGroup.id);
                  }}
                  className="font-mono text-[10.5px] text-accent hover:underline underline-offset-4"
                >
                  View category summary
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {ownerGroup.items.map((item) => {
                  const isActive =
                    (item.id ?? item.name) ===
                    (selectedSkill.id ?? selectedSkill.name);
                  return (
                    <button
                      key={item.id ?? item.name}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() =>
                        onSelectSkill(isActive ? null : item, ownerGroup.id)
                      }
                      className={cn(
                        'min-h-[34px] rounded-sm border px-3 py-1 font-body text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                        isActive
                          ? 'border-signal bg-surface-elevated text-signal'
                          : 'border-border bg-bg text-text-secondary hover:border-border-strong hover:text-text-primary',
                      )}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <RelatedProjects
            items={skillMatches}
            subjectLabel={selectedSkill.name}
          />
        </div>

        <p className="border-t border-border pt-3 font-mono text-[10px] leading-relaxed text-text-muted">
          Project links are resolved strictly from exact normalized matches and
          explicit aliases against published case-study metadata.
        </p>
      </div>
    );
  }

  // Case 2: Category selected -> show category description, tools & exact category project matches
  if (selectedCategory) {
    const categoryProjects = findProjectsForCategory(selectedCategory, projects).map(
      (entry) => ({
        project: entry.project,
        matchedLabels: entry.matchedSkills,
      }),
    );

    return (
      <div className="flex h-full flex-col justify-between gap-5 rounded-sm border border-border bg-surface/85 p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
            <div className="min-w-0">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal">
                Selected Category · {selectedCategory.items.length}{' '}
                {selectedCategory.items.length === 1 ? 'tool' : 'tools'}
              </span>
              <h3 className="mt-1 font-headline text-xl font-semibold text-text-primary">
                {selectedCategory.category}
              </h3>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-border bg-bg px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {selectedCategory.description?.trim() && (
            <p className="font-body text-sm leading-relaxed text-text-secondary">
              {selectedCategory.description}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
              Select a technology to inspect case-study usage
            </span>
            <div className="flex flex-wrap gap-2">
              {selectedCategory.items.map((item) => {
                const matchCount = findProjectsForSkill(item, projects).length;
                return (
                  <button
                    key={item.id ?? item.name}
                    type="button"
                    aria-pressed={false}
                    onClick={() => onSelectSkill(item, selectedCategory.id)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-border bg-bg px-3 py-1 font-body text-xs font-medium text-text-primary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span>{item.name}</span>
                    {matchCount > 0 && (
                      <span
                        aria-hidden="true"
                        className="font-mono text-[10px] tabular-nums text-signal"
                      >
                        ({matchCount})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <RelatedProjects
            items={categoryProjects}
            subjectLabel={selectedCategory.category}
            emptyMessage={`No published project case studies declare tools from ${selectedCategory.category} in their current tech stack metadata.`}
          />
        </div>

        <p className="border-t border-border pt-3 font-mono text-[10px] leading-relaxed text-text-muted">
          Select any individual tool above to narrow project matches to that exact
          technology.
        </p>
      </div>
    );
  }

  // Case 3: Overview ("Show All") — preserves complete scannable inventory without losing any configured tool
  return (
    <div className="flex h-full flex-col justify-between gap-4 rounded-sm border border-border bg-surface/85 p-5 sm:p-6">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
          <div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal">
              Complete Inventory
            </span>
            <h3 className="mt-0.5 font-headline text-lg font-semibold text-text-primary">
              All Configured Technologies
            </h3>
          </div>
          <span className="font-mono text-xs tabular-nums text-text-muted">
            {skillGroups.length} categories · {totalTools} tools
          </span>
        </div>

        <p className="font-body text-xs leading-relaxed text-text-secondary">
          Select any category node in the ecosystem diagram or click any tool below
          to view verified links to published project case studies.
        </p>

        <div className="max-h-[340px] space-y-3 overflow-y-auto pr-1">
          {skillGroups.map((group) => (
            <div
              key={group.id}
              className="flex flex-col gap-1.5 border-b border-border/70 pb-3 last:border-b-0 last:pb-0"
            >
              <button
                type="button"
                onClick={() => onSelectCategory(group.id)}
                className="flex items-center justify-between gap-2 text-left font-mono text-[11px] uppercase tracking-wider text-text-muted transition-colors hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span>{group.category}</span>
                <span className="text-[10px] tabular-nums">
                  {group.items.length}
                </span>
              </button>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <button
                    key={item.id ?? item.name}
                    type="button"
                    onClick={() => onSelectSkill(item, group.id)}
                    className="rounded-sm border border-border bg-bg/75 px-2.5 py-1 font-body text-xs text-text-primary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
