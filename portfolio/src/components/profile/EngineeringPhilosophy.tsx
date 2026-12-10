'use client';

import { ArrowRight } from 'lucide-react';
import { ENGINEERING_PHILOSOPHY_STAGES } from '@/lib/identityAndJourney';

export function EngineeringPhilosophy() {
  return (
    <div
      className="rounded-sm border border-border bg-surface/75 p-4 sm:p-5"
      aria-label="Engineering workflow philosophy: Understand, Experiment, Engineer"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-signal">
          Engineering Methodology
        </span>
        <span className="font-mono text-[10px] text-text-muted">
          Iterative Process Model
        </span>
      </div>

      <ol className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
        {ENGINEERING_PHILOSOPHY_STAGES.map((stage, index) => {
          const isLast = index === ENGINEERING_PHILOSOPHY_STAGES.length - 1;
          return (
            <li
              key={stage.key}
              className="group relative flex flex-col justify-between gap-2 rounded-sm border border-border bg-bg/60 p-3.5 transition-colors hover:border-border-strong"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10.5px] font-medium tabular-nums text-signal">
                    {stage.index}
                  </span>
                  <h3 className="font-headline text-sm font-semibold tracking-tight text-text-primary">
                    {stage.label}
                  </h3>
                </div>
                {!isLast && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden h-3.5 w-3.5 text-text-muted transition-transform duration-200 group-hover:translate-x-0.5 md:block"
                  />
                )}
              </div>
              <p className="font-body text-xs leading-relaxed text-text-secondary">
                {stage.cue}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
