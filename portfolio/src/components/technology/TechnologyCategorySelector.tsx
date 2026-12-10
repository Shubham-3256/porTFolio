'use client';

import type { SkillGroup } from '@/types/portfolio';
import { cn } from '@/lib/cn';

interface TechnologyCategorySelectorProps {
  categories: readonly SkillGroup[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onHoverCategory?: (categoryId: string | null) => void;
}

export function TechnologyCategorySelector({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onHoverCategory,
}: TechnologyCategorySelectorProps) {
  return (
    <div
      role="group"
      aria-label="Filter technical stack by category"
      className="flex flex-wrap gap-2"
    >
      <button
        type="button"
        aria-pressed={selectedCategoryId === null}
        onClick={() => onSelectCategory(null)}
        className={cn(
          'min-h-[36px] rounded-sm border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          selectedCategoryId === null
            ? 'border-signal bg-surface-elevated text-signal'
            : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary',
        )}
      >
        Show All ({categories.length})
      </button>

      {categories.map((group) => {
        const isSelected = selectedCategoryId === group.id;
        return (
          <button
            key={group.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() =>
              onSelectCategory(isSelected ? null : group.id)
            }
            onMouseEnter={() => onHoverCategory?.(group.id)}
            onMouseLeave={() => onHoverCategory?.(null)}
            className={cn(
              'min-h-[36px] rounded-sm border px-3 py-1.5 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              isSelected
                ? 'border-signal bg-surface-elevated font-medium text-text-primary'
                : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary',
            )}
          >
            <span>{group.category}</span>
            <span className="ml-1.5 text-[10px] tabular-nums text-text-muted">
              {group.items.length}
            </span>
          </button>
        );
      })}
    </div>
  );
}
