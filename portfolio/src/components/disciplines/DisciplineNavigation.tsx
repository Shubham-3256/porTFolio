'use client';

import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';
import type { DisciplineItem } from '@/types/portfolio';
import { DISCIPLINE_ICON_MAP } from './disciplineIcons';

interface DisciplineNavigationProps {
  disciplines: readonly DisciplineItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function DisciplineNavigation({
  disciplines,
  activeId,
  onSelect,
}: DisciplineNavigationProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const count = disciplines.length;
    if (count === 0) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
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
        onSelect(target.id);
        buttonRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Scientific disciplines"
      aria-orientation="vertical"
      className="flex flex-col divide-y divide-border border-y border-border"
    >
      {disciplines.map((item, idx) => {
        const Icon = DISCIPLINE_ICON_MAP[item.icon] ?? DISCIPLINE_ICON_MAP.ml;
        const isActive = item.id === activeId;

        return (
          <button
            key={item.id}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            id={`discipline-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`discipline-panel-${item.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onSelect(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cn(
              'group relative flex w-full items-start gap-3.5 px-3.5 py-4 text-left transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
              isActive
                ? 'bg-surface/90 text-text-primary'
                : 'bg-transparent text-text-secondary hover:bg-surface/45 hover:text-text-primary',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-y-0 left-0 w-[2.5px] origin-top bg-accent transition-[transform,opacity] duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none',
                isActive ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0',
              )}
            />

            <span
              className={cn(
                'mt-0.5 font-mono text-xs tabular-nums transition-colors',
                isActive ? 'text-accent' : 'text-text-muted group-hover:text-accent',
              )}
            >
              {item.index}
            </span>

            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-center gap-2">
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105',
                    isActive ? 'text-signal' : 'text-text-muted group-hover:text-signal',
                  )}
                  aria-hidden="true"
                />
                <span className="font-headline text-base font-medium leading-snug text-text-primary">
                  {item.title}
                </span>
              </div>

              <span className="truncate font-mono text-[10.5px] text-text-muted">
                {item.keywords.slice(0, 3).join(' · ')}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
