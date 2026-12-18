'use client';

import type { ReactNode } from 'react';
import {
  EditorialHeading,
  StructuralGrid,
  SurfacePlane,
  TechnicalIndex,
} from '@/components/ui/brutalist';
import type { DisciplineItem } from '@/types/portfolio';

interface DisciplineExperimentFrameProps {
  discipline: DisciplineItem;
  labTag: string;
  formula: string;
  disclosure: string;
  controls: ReactNode;
  visualization: ReactNode;
  footerMeta?: ReactNode;
}

export function DisciplineExperimentFrame({
  discipline,
  labTag,
  formula,
  disclosure,
  controls,
  visualization,
  footerMeta,
}: DisciplineExperimentFrameProps) {
  return (
    <StructuralGrid gap="lg" className="pt-8">
      {/* Left: Title, Explanation, Formula, Tags & Controls */}
      <div className="col-span-4 flex flex-col justify-between gap-6 md:col-span-8 lg:col-span-4 lg:border-r lg:border-[var(--vi-outline-variant,#BEB9BC)] lg:pr-6">
        <div className="flex flex-col gap-3">
          <TechnicalIndex>{labTag}</TechnicalIndex>

          <EditorialHeading as="h3" variant="headline-md">
            {discipline.title}
          </EditorialHeading>

          <p className="font-body text-[15px] leading-relaxed text-[var(--vi-ink-variant,#4A4644)]">
            {discipline.description}
          </p>

          <div className="border border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface-low,#E6E3DF)] px-3 py-2 font-mono text-xs text-[var(--vi-ink,#000000)] tabular-nums">
            {formula}
          </div>

          {discipline.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {discipline.keywords.map((kw) => (
                <span
                  key={kw}
                  className="border border-[var(--vi-outline-variant,#BEB9BC)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--vi-ink-variant,#4A4644)]"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>

        {controls && (
          <SurfacePlane level="low" className="flex flex-col gap-4 p-4">
            {controls}
          </SurfacePlane>
        )}
      </div>

      {/* Right: Interactive Mathematical Visualization */}
      <div className="col-span-4 flex flex-col gap-2 md:col-span-8 lg:col-span-8">
        <SurfacePlane level="low" className="p-4 sm:p-5">
          {visualization}
        </SurfacePlane>

        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--vi-ink-variant,#4A4644)]">
          <span>{disclosure}</span>
          {footerMeta && <span className="tabular-nums">{footerMeta}</span>}
        </div>
      </div>
    </StructuralGrid>
  );
}
