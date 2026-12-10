'use client';

import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { DisciplineItem } from '@/types/portfolio';
import { DISCIPLINE_ICON_MAP } from './disciplineIcons';
import { DisciplineNavigation } from './DisciplineNavigation';
import { DisciplineStage } from './DisciplineStage';

interface DisciplineExplorerProps {
  disciplines: readonly DisciplineItem[];
}

export function DisciplineExplorer({ disciplines }: DisciplineExplorerProps) {
  const [activeId, setActiveId] = useState<string>(
    () => disciplines[0]?.id ?? '',
  );
  const [hasSwitched, setHasSwitched] = useState(false);
  const [layoutMode, setLayoutMode] = useState<'ssr' | 'desktop' | 'mobile'>(
    'ssr',
  );

  // Sync active discipline if admin reorders/removes items dynamically
  useEffect(() => {
    if (!disciplines.some((d) => d.id === activeId)) {
      setActiveId(disciplines[0]?.id ?? '');
    }
  }, [disciplines, activeId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncLayout = () => {
      setLayoutMode(mq.matches ? 'desktop' : 'mobile');
    };
    syncLayout();
    mq.addEventListener('change', syncLayout);
    return () => mq.removeEventListener('change', syncLayout);
  }, []);

  if (disciplines.length === 0) return null;

  const activeDiscipline =
    disciplines.find((d) => d.id === activeId) ?? disciplines[0];

  const handleSelect = (nextId: string) => {
    if (nextId !== activeId) {
      setHasSwitched(true);
      setActiveId(nextId);
    }
  };

  // Mobile/Tablet (<1024px): compact accessible accordion mounting ONLY the active visualization directly beneath its selector
  if (layoutMode === 'mobile') {
    return (
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {disciplines.map((item) => {
          const Icon = DISCIPLINE_ICON_MAP[item.icon] ?? DISCIPLINE_ICON_MAP.ml;
          const isOpen = item.id === activeDiscipline.id;

          return (
            <div key={item.id} className="flex flex-col">
              <button
                id={`discipline-accordion-btn-${item.id}`}
                type="button"
                aria-expanded={isOpen}
                aria-controls={`discipline-accordion-panel-${item.id}`}
                onClick={() => handleSelect(item.id)}
                className={cn(
                  'flex min-h-[52px] w-full items-center justify-between gap-3 px-2 py-3.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent',
                  isOpen ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary',
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-mono text-xs text-accent tabular-nums">
                    {item.index}
                  </span>
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isOpen ? 'text-signal' : 'text-text-muted',
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate font-headline text-base font-medium text-text-primary">
                    {item.title}
                  </span>
                </div>

                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 text-text-muted transition-transform duration-200',
                    isOpen ? 'rotate-180 text-accent' : '',
                  )}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="pb-4 pt-1">
                  <DisciplineStage
                    discipline={item}
                    animateTransition={hasSwitched}
                    isAccordionPanel
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Desktop (>=1024px) & SSR: two-column 35-40% left selectors / 60-65% shared stage
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5 xl:col-span-4">
        <DisciplineNavigation
          disciplines={disciplines}
          activeId={activeDiscipline.id}
          onSelect={handleSelect}
        />
      </div>

      <div className="lg:col-span-7 xl:col-span-8">
        <DisciplineStage
          discipline={activeDiscipline}
          animateTransition={hasSwitched}
        />
      </div>
    </div>
  );
}
