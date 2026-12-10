'use client';

import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useExperimentActive } from '@/components/disciplines/useExperimentActive';
import { TrajectoryComparison } from '@/components/projects/results/TrajectoryComparison';
import {
  DEFAULT_ACOUSTIC_CONFIG,
  MICROPHONE_ARRAY,
  stepAcousticLocalization,
  type LocalizationSample,
} from '@/lib/experiments/acousticLocalization';

function advanceSampleList(
  prev: readonly LocalizationSample[],
  noiseMeters: number,
): LocalizationSample[] {
  const last = prev[prev.length - 1];
  const tick = last ? last.tick + 1 : 0;
  const t = last ? last.t + DEFAULT_ACOUSTIC_CONFIG.dt : 0;
  const next = stepAcousticLocalization({
    tick,
    t,
    noiseMeters,
    baseSeed: DEFAULT_ACOUSTIC_CONFIG.seed,
    previousEstimate: last?.estimatedPos,
  });
  return [...prev.slice(-30), next];
}

function buildSeededTrajectory(noiseMeters: number): LocalizationSample[] {
  let list: LocalizationSample[] = [];
  for (let i = 0; i < 8; i++) {
    list = advanceSampleList(list, noiseMeters);
  }
  return list;
}

export function ResearchTrajectory() {
  const { containerRef, canRunTimer } = useExperimentActive();
  const [noiseMeters, setNoiseMeters] = useState<number>(
    DEFAULT_ACOUSTIC_CONFIG.noiseMeters,
  );
  const [samples, setSamples] = useState<LocalizationSample[]>(() =>
    buildSeededTrajectory(DEFAULT_ACOUSTIC_CONFIG.noiseMeters),
  );
  const [running, setRunning] = useState(false);

  const canAdvance = running && canRunTimer;

  useEffect(() => {
    if (!canAdvance) return;
    const id = window.setInterval(() => {
      setSamples((prev) => advanceSampleList(prev, noiseMeters));
    }, 220);
    return () => window.clearInterval(id);
  }, [canAdvance, noiseMeters]);

  const latest = samples[samples.length - 1] ?? null;

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-3 rounded-sm border border-border bg-bg/75 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-violet">
            Spatial Localization Concept Exhibit
          </span>
          <p className="mt-0.5 font-mono text-[10px] text-text-muted">
            Synthetic 2D planar illustration · Not empirical UAV flight data
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={running}
            onClick={() => setRunning((r) => !r)}
            className="inline-flex min-h-[30px] items-center gap-1 rounded-sm border border-border bg-surface px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wider text-text-primary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {running ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>Simulate Path</span>
              </>
            )}
          </button>
          <button
            type="button"
            aria-label="Advance trajectory step"
            onClick={() => setSamples((prev) => advanceSampleList(prev, noiseMeters))}
            className="inline-flex min-h-[30px] items-center rounded-sm border border-border bg-surface px-2 text-text-secondary hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <StepForward className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Reset spatial illustration"
            onClick={() => {
              setRunning(false);
              setSamples(buildSeededTrajectory(noiseMeters));
            }}
            className="inline-flex min-h-[30px] items-center rounded-sm border border-border bg-surface px-2 text-text-secondary hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      <TrajectoryComparison
        mics={MICROPHONE_ARRAY}
        samples={samples}
        latest={latest}
        isSynthetic
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-2.5">
        <label className="flex items-center gap-2 font-mono text-[10.5px] text-text-secondary">
          <span>Simulated Range Noise:</span>
          <input
            type="range"
            min={0}
            max={1.2}
            step={0.1}
            value={noiseMeters}
            onChange={(e) => {
              const nextNoise = Number(e.target.value);
              setNoiseMeters(nextNoise);
              setSamples(buildSeededTrajectory(nextNoise));
            }}
            className="h-1.5 w-24 accent-signal"
          />
          <span className="tabular-nums text-signal">±{noiseMeters.toFixed(1)}m</span>
        </label>

        {latest && (
          <span className="font-mono text-[10px] text-text-muted tabular-nums">
            Illustrative residual: {latest.instantaneousError.toFixed(2)}m (2D synthetic)
          </span>
        )}
      </div>
    </div>
  );
}
