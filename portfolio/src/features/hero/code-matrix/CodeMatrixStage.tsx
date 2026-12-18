'use client';

import { type MutableRefObject, useRef, useState } from 'react';
import { Pause, Play, StepForward } from 'lucide-react';
import { DirectionalImageReveal } from '@/components/motion';
import { ArchitecturalFrame } from '@/components/ui/brutalist';
import { useTheme } from '@/hooks/useTheme';
import { CodeMatrix, type CodeMatrixHandle } from './CodeMatrix';
import { SYMBOL_REGISTRY } from './symbolRegistry';
import type { SymbolDefinition } from './types';

interface CodeMatrixStageProps {
  scrollProgressRef: MutableRefObject<number>;
  isInView: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
  heroReady?: boolean;
  className?: string;
}

export function CodeMatrixStage({
  scrollProgressRef,
  isInView,
  isFinePointer,
  reducedMotion,
  heroReady = true,
  className,
}: CodeMatrixStageProps) {
  const { theme } = useTheme();
  const matrixRef = useRef<CodeMatrixHandle>(null);
  const [activeSymbol, setActiveSymbol] = useState<SymbolDefinition>(
    SYMBOL_REGISTRY[0],
  );
  const [paused, setPaused] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <DirectionalImageReveal immediate delayMs={120} className={className}>
        <ArchitecturalFrame id="code-matrix-frame" className="h-full w-full">
          <CodeMatrix
            ref={matrixRef}
            theme={theme}
            scrollProgressRef={scrollProgressRef}
            isInView={isInView}
            isFinePointer={isFinePointer}
            reducedMotion={reducedMotion}
            heroReady={heroReady}
            onSymbolChange={setActiveSymbol}
            onPauseChange={setPaused}
          />
        </ArchitecturalFrame>
      </DirectionalImageReveal>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--vi-ink-variant,var(--color-text-muted))]">
        <span data-testid="code-matrix-caption" className="tabular-nums">
          <span className="text-[var(--vi-accent,#0009F2)]">{activeSymbol.glyph}</span>
          {' — '}
          {activeSymbol.meaning}
        </span>

        {!reducedMotion && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={paused ? 'Play symbol sequence' : 'Pause symbol sequence'}
              aria-pressed={paused}
              onClick={() => {
                const nextPaused = matrixRef.current?.togglePause() ?? false;
                setPaused(nextPaused);
              }}
              className="inline-flex h-7 items-center gap-1.5 border border-[var(--vi-outline-variant,#BEB9BC)] px-2 text-[10px] text-[var(--vi-ink,#000000)] transition-colors hover:border-[var(--vi-accent,#0009F2)] hover:text-[var(--vi-accent,#0009F2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,#0009F2)]"
            >
              {paused ? (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Next symbol"
              onClick={() => matrixRef.current?.triggerNext()}
              className="inline-flex h-7 items-center gap-1 border border-[var(--vi-outline-variant,#BEB9BC)] px-2 text-[10px] text-[var(--vi-ink,#000000)] transition-colors hover:border-[var(--vi-accent,#0009F2)] hover:text-[var(--vi-accent,#0009F2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi-accent,#0009F2)]"
            >
              <span>Next</span>
              <StepForward className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
