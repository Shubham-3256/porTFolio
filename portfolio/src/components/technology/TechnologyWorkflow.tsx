'use client';

import { ArrowDown, ArrowRight, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  buildEngineeringWorkflowStages,
  findProjectsForSkill,
} from '@/lib/technologyRelationships';
import type { ProjectItem, SkillGroup, SkillItem } from '@/types/portfolio';
import { RelatedProjects } from './RelatedProjects';

interface TechnologyWorkflowProps {
  skillGroups: readonly SkillGroup[];
  projects: readonly ProjectItem[];
  selectedSkill: SkillItem | null;
  onSelectSkill: (skill: SkillItem | null, categoryId?: string) => void;
  onReset: () => void;
}

export function TechnologyWorkflow({
  skillGroups,
  projects,
  selectedSkill,
  onSelectSkill,
  onReset,
}: TechnologyWorkflowProps) {
  const workflow = buildEngineeringWorkflowStages(skillGroups, projects);
  const selectedMatches = selectedSkill
    ? findProjectsForSkill(selectedSkill, projects)
    : [];

  return (
    <div className="flex flex-col gap-5 rounded-sm border border-border bg-surface/75 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal">
            Engineering Workflow View
          </span>
          <p className="mt-1 font-body text-xs leading-relaxed text-text-secondary sm:text-sm">
            Representative stage assignment from Data through Deployment across
            configured portfolio tools. Individual systems use a focused subset of
            stages.
          </p>
        </div>

        {selectedSkill && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-border bg-bg px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Clear Selection</span>
          </button>
        )}
      </div>

      <ol className="grid grid-cols-1 gap-3 lg:grid-cols-5 lg:gap-4">
        {workflow.stages.map((stage, idx) => {
          const isLast = idx === workflow.stages.length - 1;
          return (
            <li
              key={stage.id}
              className="relative flex flex-col gap-3 rounded-sm border border-border bg-bg/65 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10.5px] tabular-nums text-signal">
                    {stage.index}
                  </span>
                  <h3 className="font-headline text-sm font-semibold text-text-primary">
                    {stage.label}
                  </h3>
                </div>
                {!isLast && (
                  <>
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden h-3.5 w-3.5 text-text-muted lg:block"
                    />
                    <ArrowDown
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-text-muted lg:hidden"
                    />
                  </>
                )}
              </div>

              <p className="font-body text-[11.5px] leading-relaxed text-text-muted">
                {stage.summary}
              </p>

              {stage.items.length === 0 ? (
                <p className="font-mono text-[10.5px] text-text-muted">
                  No configured tools mapped to this stage.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {stage.items.map(({ skill, category, relatedProjectCount }) => {
                    const isSelected =
                      selectedSkill !== null &&
                      (selectedSkill.id ?? selectedSkill.name) ===
                        (skill.id ?? skill.name);
                    return (
                      <button
                        key={`${stage.id}-${skill.id ?? skill.name}`}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          onSelectSkill(isSelected ? null : skill, category.id)
                        }
                        className={cn(
                          'inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border px-2.5 py-1 font-body text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                          isSelected
                            ? 'border-signal bg-surface-elevated text-signal'
                            : 'border-border bg-surface text-text-primary hover:border-border-strong',
                        )}
                      >
                        <span>{skill.name}</span>
                        {relatedProjectCount > 0 && (
                          <span
                            aria-hidden="true"
                            className="font-mono text-[10px] tabular-nums text-signal"
                          >
                            {relatedProjectCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {workflow.unmappedItems.length > 0 && (
        <div className="rounded-sm border border-border bg-bg/50 p-4">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
            Additional Configured Tools (Unassigned Stage)
          </span>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {workflow.unmappedItems.map(({ skill, category, relatedProjectCount }) => {
              const isSelected =
                selectedSkill !== null &&
                (selectedSkill.id ?? selectedSkill.name) ===
                  (skill.id ?? skill.name);
              return (
                <button
                  key={`unmapped-${skill.id ?? skill.name}`}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    onSelectSkill(isSelected ? null : skill, category.id)
                  }
                  className={cn(
                    'inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border px-2.5 py-1 font-body text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                    isSelected
                      ? 'border-signal bg-surface-elevated text-signal'
                      : 'border-border bg-surface text-text-primary hover:border-border-strong',
                  )}
                >
                  <span>{skill.name}</span>
                  {relatedProjectCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="font-mono text-[10px] tabular-nums text-signal"
                    >
                      {relatedProjectCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedSkill && (
        <RelatedProjects
          items={selectedMatches}
          subjectLabel={selectedSkill.name}
        />
      )}
    </div>
  );
}
