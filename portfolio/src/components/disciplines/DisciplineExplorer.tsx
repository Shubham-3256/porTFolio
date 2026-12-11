'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import type { DisciplineItem } from '@/types/portfolio';
import { DISCIPLINE_ICON_MAP } from './disciplineIcons';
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

  // Sync active discipline if admin reorders/removes items dynamically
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
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label="Core technical expertise"
        aria-orientation="horizontal"
        className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
      >
        {disciplines.map((item, idx) => {
          const Icon = DISCIPLINE_ICON_MAP[item.icon] ?? DISCIPLINE_ICON_MAP.ml;
          const isActive = item.id === activeDiscipline.id;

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
                'group relative flex min-h-[44px] items-center gap-2 rounded-sm border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-4',
                isActive
                  ? 'border-accent bg-surface text-text-primary'
                  : 'border-border bg-transparent text-text-secondary hover:border-border-strong hover:bg-surface/40 hover:text-text-primary',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-0 bottom-0 h-[2px] bg-accent transition-opacity duration-200 motion-reduce:transition-none',
                  isActive ? 'opacity-100' : 'opacity-0',
                )}
              />
              <Icon
                className={cn(
                  'h-3.5 w-3.5 shrink-0 transition-colors',
                  isActive ? 'text-signal' : 'text-text-muted group-hover:text-signal',
                )}
                aria-hidden="true"
              />
              <span className="truncate font-mono text-[11px] font-medium sm:text-xs">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      <DisciplineStage
        discipline={activeDiscipline}
        animateTransition={hasSwitched}
      />
    </div>
  );
}
