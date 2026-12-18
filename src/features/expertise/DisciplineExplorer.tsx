'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  EditorialHeading,
  StructuralGrid,
  TechnicalIndex,
} from '@/components/ui/brutalist';
import { cn } from '@/lib/cn';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineStage } from './DisciplineStage';

interface DisciplineExplorerProps {
  disciplines: readonly DisciplineItem[];
}

export function DisciplineExplorer({ disciplines }: DisciplineExplorerProps) {
  const [activeId, setActiveId] = useState<string>(
    () => disciplines[0]?.id ?? '',
  );
  const [hasSwitched, setHasSwitched] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!disciplines.some((d) => d.id === activeId)) {
      setActiveId(disciplines[0]?.id ?? '');
    }
  }, [disciplines, activeId]);

  if (disciplines.length === 0) return null;

  const activeDiscipline =
    disciplines.find((d) => d.id === activeId) ?? disciplines[0];

  const handleSelect = (nextId: string) => {
    if (nextId !== activeId) {
      setHasSwitched(true);
      setActiveId(nextId);
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = disciplines.length;
    if (count === 0) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = disciplines[nextIndex];
      if (target) {
        handleSelect(target.id);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <div className="flex flex-col">
      {/* Header + 4-Tab Brutalist Bar */}
      <StructuralGrid
        gap="lg"
        className="items-end border-b border-[var(--vi-outline-variant,#BEB9BC)] pb-8"
      >
        <div className="col-span-4 flex flex-col gap-2 md:col-span-8 lg:col-span-4">
          <TechnicalIndex>02 — EXPERTISE</TechnicalIndex>
          <EditorialHeading as="h2" id="heading-disciplines" variant="headline-lg">
            Intelligence Systems
          </EditorialHeading>
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-8">
          <div
            role="tablist"
            aria-label="Core technical expertise"
            aria-orientation="horizontal"
            className="grid grid-cols-2 border border-[var(--vi-outline-variant,#BEB9BC)] sm:grid-cols-4"
          >
            {disciplines.map((item, idx) => {
              const isActive = item.id === activeDiscipline.id;
              const numLabel = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`discipline-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`discipline-panel-${item.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => handleSelect(item.id)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className={cn(
                    'flex min-h-[68px] flex-col justify-between border-b border-r border-[var(--vi-outline-variant,#BEB9BC)] p-3.5 text-left transition-colors duration-[120ms] ease-[cubic-bezier(0.2,0,0,1)] last:border-r-0 sm:border-b-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--vi-accent,#0009F2)]',
                    isActive
                      ? 'bg-[var(--vi-accent-fill,#0009F2)] text-white'
                      : 'bg-[var(--vi-surface,#EEECE9)] text-[var(--vi-ink,#000000)] hover:bg-[var(--vi-surface-low,#E6E3DF)]',
                  )}
                >
                  <span
                    className={cn(
                      'font-mono text-[11px] uppercase tabular-nums',
                      isActive
                        ? 'text-white/85'
                        : 'text-[var(--vi-ink-variant,#4A4644)]',
                    )}
                  >
                    {numLabel}
                  </span>
                  <span className="mt-1.5 font-display text-xs font-medium uppercase tracking-[0.02em] sm:text-sm">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </StructuralGrid>

      <DisciplineStage
        discipline={activeDiscipline}
        animateTransition={hasSwitched}
      />
    </div>
  );
}
