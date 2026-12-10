'use client';

import { useEffect, useState } from 'react';
import { Pause, Play, StepForward } from 'lucide-react';
import { useExperimentActive } from '@/components/disciplines/useExperimentActive';
import {
  DEFAULT_ACOUSTIC_CONFIG,
  MICROPHONE_ARRAY,
  stepAcousticLocalization,
  type LocalizationSample,
} from '@/lib/experiments/acousticLocalization';
import { TrajectoryComparison } from '../results/TrajectoryComparison';

interface UAVTrajectoryPreviewProps {
  isFilteredOut?: boolean;
}

function advanceSampleList(
  prev: readonly LocalizationSample[],
): LocalizationSample[] {
  const last = prev[prev.length - 1];
  const tick = last ? last.tick + 1 : 0;
  const t = last ? last.t + DEFAULT_ACOUSTIC_CONFIG.dt : 0;
  const next = stepAcousticLocalization({
    tick,
    t,
    noiseMeters: DEFAULT_ACOUSTIC_CONFIG.noiseMeters,
    baseSeed: DEFAULT_ACOUSTIC_CONFIG.seed,
    previousEstimate: last?.estimatedPos,
  });
  return [...prev.slice(-26), next];
}

function buildInitialSamples(): LocalizationSample[] {
  let list: LocalizationSample[] = [];
  for (let i = 0; i < 6; i++) {
    list = advanceSampleList(list);
  }
  return list;
}

export function UAVTrajectoryPreview({
  isFilteredOut = false,
}: UAVTrajectoryPreviewProps) {
  const { containerRef, canRunTimer } = useExperimentActive();
  const [samples, setSamples] = useState<LocalizationSample[]>(buildInitialSamples);
  const [running, setRunning] = useState(false);

  const canStep = running && canRunTimer && !isFilteredOut;

  useEffect(() => {
    if (!canStep) return;
    const id = window.setInterval(() => {
      setSamples((prev) => advanceSampleList(prev));
    }, 240);
    return () => window.clearInterval(id);
  }, [canStep]);

  const latest = samples[samples.length - 1] ?? null;

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-2.5 rounded-sm border border-border bg-bg/75 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-violet">
          Synthetic 2D Educational Preview · Distinct from 3D UAV Model
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            aria-pressed={running}
            className="inline-flex min-h-[28px] items-center gap-1 rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {running ? (
              <>
                <Pause className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Simulate</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSamples((prev) => advanceSampleList(prev))}
            aria-label="Step synthetic trajectory"
            className="inline-flex min-h-[28px] items-center gap-1 rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <StepForward className="h-2.5 w-2.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <TrajectoryComparison
        mics={MICROPHONE_ARRAY}
        samples={samples}
        latest={latest}
        isSynthetic
      />
    </div>
  );
}
