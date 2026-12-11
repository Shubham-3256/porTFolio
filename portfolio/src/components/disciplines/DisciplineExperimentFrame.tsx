import type { ReactNode } from 'react';
import type { DisciplineItem } from '@/types/portfolio';

interface DisciplineExperimentFrameProps {
  discipline: DisciplineItem;
  controls: ReactNode;
  visualization: ReactNode;
  readout?: ReactNode;
}

export function DisciplineExperimentFrame({
  discipline,
  controls,
  visualization,
  readout,
}: DisciplineExperimentFrameProps) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center lg:gap-7">
      <div className="flex flex-col gap-3.5 lg:col-span-5">
        <h3 className="font-headline text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
          {discipline.title}
        </h3>

        <p className="font-body text-sm leading-relaxed text-text-secondary">
          {discipline.description}
        </p>

        {discipline.keywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {discipline.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10px] text-text-muted"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">{controls}</div>
      </div>

      <div className="flex flex-col gap-2 lg:col-span-7">
        {visualization}
        {readout}
      </div>
    </div>
  );
}
