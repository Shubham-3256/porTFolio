'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, GitBranch, Network } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  buildEcosystemGraphLayout,
  findProjectsForCategory,
  findProjectsForSkill,
  getPublishedProjectsOnly,
  getVisibleSkillGroups,
} from '@/lib/technologyRelationships';
import type { ProjectItem, SkillGroup, SkillItem } from '@/types/portfolio';
import { RelatedProjects } from './RelatedProjects';
import { TechnologyCategorySelector } from './TechnologyCategorySelector';
import { TechnologyDetailPanel } from './TechnologyDetailPanel';
import { TechnologyGraph } from './TechnologyGraph';
import { TechnologyWorkflow } from './TechnologyWorkflow';

interface TechnologyEcosystemProps {
  skillGroups: readonly SkillGroup[];
  projects: readonly ProjectItem[];
}

export function TechnologyEcosystem({
  skillGroups,
  projects,
}: TechnologyEcosystemProps) {
  const visibleGroups = useMemo(
    () => getVisibleSkillGroups(skillGroups),
    [skillGroups],
  );
  const publishedProjects = useMemo(
    () => getPublishedProjectsOnly(projects),
    [projects],
  );
  const graphLayout = useMemo(
    () => buildEcosystemGraphLayout(visibleGroups, publishedProjects),
    [visibleGroups, publishedProjects],
  );

  const [viewMode, setViewMode] = useState<'ecosystem' | 'workflow'>('ecosystem');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [hoveredCategoryId, setHoveredCategoryId] = useState<string | null>(
    null,
  );
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);

  // Reconcile selection cleanly if admin updates categories dynamically
  useEffect(() => {
    if (
      selectedCategoryId &&
      !visibleGroups.some((g) => g.id === selectedCategoryId)
    ) {
      setSelectedCategoryId(null);
      setSelectedSkill(null);
    }
  }, [visibleGroups, selectedCategoryId]);

  if (visibleGroups.length === 0) return null;

  const selectedCategory =
    visibleGroups.find((g) => g.id === selectedCategoryId) ?? null;

  const handleSelectCategory = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
    setSelectedSkill(null);
  };

  const handleSelectSkill = (skill: SkillItem | null, categoryId?: string) => {
    if (categoryId) {
      setSelectedCategoryId(categoryId);
    }
    setSelectedSkill(skill);
  };

  const handleReset = () => {
    setSelectedCategoryId(null);
    setSelectedSkill(null);
    setHoveredCategoryId(null);
  };

  const totalTools = visibleGroups.reduce((acc, g) => acc + g.items.length, 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Top toolbar: View Switcher + Summary + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
        <div
          role="group"
          aria-label="Technical stack exploration mode"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'ecosystem'}
            onClick={() => setViewMode('ecosystem')}
            className={cn(
              'inline-flex min-h-[38px] items-center gap-2 rounded-sm border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
              viewMode === 'ecosystem'
                ? 'border-signal bg-surface-elevated text-signal'
                : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary',
            )}
          >
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ecosystem View</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'workflow'}
            onClick={() => setViewMode('workflow')}
            className={cn(
              'inline-flex min-h-[38px] items-center gap-2 rounded-sm border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
              viewMode === 'workflow'
                ? 'border-signal bg-surface-elevated text-signal'
                : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary',
            )}
          >
            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Engineering Workflow</span>
          </button>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] text-text-muted">
          <span className="tabular-nums">
            {visibleGroups.length} domains · {totalTools} tools
          </span>
          {(selectedCategoryId || selectedSkill) && (
            <button
              type="button"
              onClick={handleReset}
              className="rounded-sm border border-border bg-surface px-2.5 py-1 text-[10.5px] uppercase tracking-wider text-text-primary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {viewMode === 'workflow' ? (
        <TechnologyWorkflow
          skillGroups={visibleGroups}
          projects={publishedProjects}
          selectedSkill={selectedSkill}
          onSelectSkill={handleSelectSkill}
          onReset={handleReset}
        />
      ) : (
        <>
          {/* Mobile / Tablet (<1024px): Expandable Category Accordion with inline tool & project inspection */}
          <div className="flex flex-col divide-y divide-border rounded-sm border border-border bg-surface/65 lg:hidden">
            {visibleGroups.map((group) => {
              const isExpanded = selectedCategoryId === group.id;
              const catProjects = isExpanded
                ? selectedSkill
                  ? findProjectsForSkill(selectedSkill, publishedProjects)
                  : findProjectsForCategory(group, publishedProjects).map(
                      (entry) => ({
                        project: entry.project,
                        matchedLabels: entry.matchedSkills,
                      }),
                    )
                : [];

              return (
                <div key={group.id} className="flex flex-col">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`stack-mobile-panel-${group.id}`}
                    onClick={() =>
                      handleSelectCategory(isExpanded ? null : group.id)
                    }
                    className={cn(
                      'flex min-h-[50px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
                      isExpanded
                        ? 'bg-surface-elevated/70 text-text-primary'
                        : 'text-text-secondary hover:text-text-primary',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-2 w-2 shrink-0 rounded-full',
                          isExpanded ? 'bg-signal' : 'bg-border-strong',
                        )}
                      />
                      <span className="truncate font-headline text-sm font-semibold text-text-primary">
                        {group.category}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="font-mono text-[10.5px] tabular-nums text-text-muted">
                        {group.items.length}{' '}
                        {group.items.length === 1 ? 'tool' : 'tools'}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          'h-4 w-4 text-text-muted transition-transform duration-200',
                          isExpanded && 'rotate-180 text-signal',
                        )}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div
                      id={`stack-mobile-panel-${group.id}`}
                      role="region"
                      aria-label={group.category}
                      className="flex flex-col gap-4 border-t border-border bg-bg/50 px-4 py-4"
                    >
                      {group.description?.trim() && (
                        <p className="font-body text-xs leading-relaxed text-text-secondary">
                          {group.description}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {group.items.map((item) => {
                          const isSkillSelected =
                            selectedSkill !== null &&
                            (selectedSkill.id ?? selectedSkill.name) ===
                              (item.id ?? item.name);
                          return (
                            <button
                              key={item.id ?? item.name}
                              type="button"
                              aria-pressed={isSkillSelected}
                              onClick={() =>
                                handleSelectSkill(
                                  isSkillSelected ? null : item,
                                  group.id,
                                )
                              }
                              className={cn(
                                'min-h-[38px] rounded-sm border px-3 py-1.5 font-body text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                                isSkillSelected
                                  ? 'border-signal bg-surface-elevated text-signal'
                                  : 'border-border bg-surface text-text-primary hover:border-border-strong',
                              )}
                            >
                              {item.name}
                            </button>
                          );
                        })}
                      </div>

                      <RelatedProjects
                        items={catProjects}
                        subjectLabel={
                          selectedSkill ? selectedSkill.name : group.category
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop (>=1024px): Interactive SVG Ecosystem + Keyboard Selector Strip + Detail Panel */}
          <div className="hidden flex-col gap-5 lg:flex">
            <TechnologyCategorySelector
              categories={visibleGroups}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={handleSelectCategory}
              onHoverCategory={setHoveredCategoryId}
            />

            <div className="grid grid-cols-12 items-stretch gap-6">
              <div className="col-span-7">
                <TechnologyGraph
                  layout={graphLayout}
                  selectedCategoryId={selectedCategoryId}
                  hoveredCategoryId={hoveredCategoryId}
                  onSelectCategory={(id) =>
                    handleSelectCategory(selectedCategoryId === id ? null : id)
                  }
                  onHoverCategory={setHoveredCategoryId}
                />
              </div>

              <div className="col-span-5">
                <TechnologyDetailPanel
                  skillGroups={visibleGroups}
                  selectedCategory={selectedCategory}
                  selectedSkill={selectedSkill}
                  projects={publishedProjects}
                  onSelectCategory={handleSelectCategory}
                  onSelectSkill={handleSelectSkill}
                  onReset={handleReset}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
