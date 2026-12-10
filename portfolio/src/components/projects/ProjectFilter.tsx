'use client';

import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { CategoryFilterOption } from '@/lib/projects/previewRegistry';
import type { ProjectCategory } from '@/types/portfolio';

interface ProjectFilterProps {
  options: readonly CategoryFilterOption[];
  activeCategory: 'All' | ProjectCategory;
  filteredCount: number;
  totalCount: number;
  onSelectCategory: (cat: 'All' | ProjectCategory) => void;
  onReset: () => void;
}

export function ProjectFilter({
  options,
  activeCategory,
  filteredCount,
  totalCount,
  onSelectCategory,
  onReset,
}: ProjectFilterProps) {
  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label="Filter projects by category"
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => {
          const isActive = activeCategory === option.category;
          return (
            <button
              key={option.category}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectCategory(option.category)}
              className={cn(
                'min-h-[36px] rounded-sm border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                isActive
                  ? 'border-accent-fill bg-accent-fill text-accent-foreground'
                  : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary',
              )}
            >
              <span>{option.label}</span>
              <span
                className={cn(
                  'ml-1.5 tabular-nums',
                  isActive ? 'text-accent-foreground' : 'text-text-muted',
                )}
              >
                ({option.count})
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-text-muted">
        <span className="tabular-nums">
          Showing {filteredCount} of {totalCount} published{' '}
          {totalCount === 1 ? 'system' : 'systems'}
          {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
        </span>

        {activeCategory !== 'All' && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1 text-[10.5px] uppercase tracking-wider text-text-primary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset Filter</span>
          </button>
        )}
      </div>
    </div>
  );
}
