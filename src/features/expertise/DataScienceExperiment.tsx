'use client';

import { useMemo, useState } from 'react';
import { BrutalistButton } from '@/components/ui/brutalist';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import {
  computeDistributionStats,
  computeHistogramBins,
  DEFAULT_STATS_CONFIG,
  generateGaussianSamples,
  normalPdf,
} from '@/lib/experiments/statistics';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';

const SVG_W = 640;
const SVG_H = 360;
const PAD_L = 44;
const PAD_R = 20;
const PAD_T = 24;
const PAD_B = 36;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;
const DOMAIN_MIN = -5;
const DOMAIN_MAX = 5;

function xToSvg(x: number): number {
  return PAD_L + ((x - DOMAIN_MIN) / (DOMAIN_MAX - DOMAIN_MIN)) * PLOT_W;
}

export function DataScienceExperiment({
  discipline,
}: {
  discipline: DisciplineItem;
}) {
  const reducedMotion = useMotionPreference();
  const [mean, setMean] = useState<number>(DEFAULT_STATS_CONFIG.mean);
  const [stdDev, setStdDev] = useState<number>(DEFAULT_STATS_CONFIG.stdDev);
  const [sampleCount, setSampleCount] = useState<number>(DEFAULT_STATS_CONFIG.count);
  const [seed, setSeed] = useState<number>(DEFAULT_STATS_CONFIG.seed);

  const samples = useMemo(
    () => generateGaussianSamples({ mean, stdDev, count: sampleCount, seed }),
    [mean, stdDev, sampleCount, seed],
  );
  const stats = useMemo(() => computeDistributionStats(samples), [samples]);
  const bins = useMemo(
    () =>
      computeHistogramBins(
        samples,
        DEFAULT_STATS_CONFIG.binCount,
        DOMAIN_MIN,
        DOMAIN_MAX,
      ),
    [samples],
  );

  const maxDensity = useMemo(() => {
    let peak = normalPdf(mean, mean, stdDev);
    for (const bin of bins) {
      if (bin.density > peak) peak = bin.density;
    }
    return Math.max(0.25, peak * 1.15);
  }, [bins, mean, stdDev]);

  const pdfPath = useMemo(() => {
    const pts: string[] = [];
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const x = DOMAIN_MIN + (i / steps) * (DOMAIN_MAX - DOMAIN_MIN);
      const yVal = normalPdf(x, mean, stdDev);
      const sx = xToSvg(x).toFixed(1);
      const sy = (PAD_T + PLOT_H - (yVal / maxDensity) * PLOT_H).toFixed(1);
      pts.push(`${i === 0 ? 'M' : 'L'}${sx},${sy}`);
    }
    return pts.join(' ');
  }, [mean, stdDev, maxDensity]);

  const handleResample = () => setSeed((s) => s + 13);
  const handleReset = () => {
    setMean(DEFAULT_STATS_CONFIG.mean);
    setStdDev(DEFAULT_STATS_CONFIG.stdDev);
    setSampleCount(DEFAULT_STATS_CONFIG.count);
    setSeed(DEFAULT_STATS_CONFIG.seed);
  };

  const controls = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2 border-b border-[var(--vi-outline-variant,#BEB9BC)] pb-3">
        <div>
          <span className="block font-mono text-[10px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
            Mean
          </span>
          <span
            data-testid="ds-mean-readout"
            className="font-display text-lg font-medium text-[var(--vi-accent,#0009F2)] tabular-nums"
          >
            {stats.sampleMean.toFixed(2)}
          </span>
        </div>
        <div>
          <span className="block font-mono text-[10px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
            Std Dev
          </span>
          <span className="font-display text-lg font-medium text-[var(--vi-ink,#000000)] tabular-nums">
            {stats.sampleStdDev.toFixed(2)}
          </span>
        </div>
        <div>
          <span className="block font-mono text-[10px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
            Median
          </span>
          <span className="font-display text-lg font-medium text-[var(--vi-ink,#000000)] tabular-nums">
            {stats.median.toFixed(2)}
          </span>
        </div>
      </div>

      <label className="flex flex-col gap-1">
        <span className="flex justify-between font-mono text-[11px] uppercase text-[var(--vi-ink,#000000)]">
          <span>Target μ</span>
          <span className="tabular-nums">{mean.toFixed(1)}</span>
        </span>
        <input
          aria-label="Target mean"
          type="range"
          min="-2"
          max="2"
          step="0.2"
          value={mean}
          onChange={(e) => setMean(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-[#0009F2]"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="flex justify-between font-mono text-[11px] uppercase text-[var(--vi-ink,#000000)]">
          <span>Target σ</span>
          <span className="tabular-nums">{stdDev.toFixed(1)}</span>
        </span>
        <input
          aria-label="Target standard deviation"
          type="range"
          min="0.5"
          max="2.0"
          step="0.1"
          value={stdDev}
          onChange={(e) => setStdDev(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-[#0009F2]"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="flex justify-between font-mono text-[11px] uppercase text-[var(--vi-ink,#000000)]">
          <span>Samples (N)</span>
          <span className="tabular-nums">{sampleCount}</span>
        </span>
        <input
          aria-label="Sample count"
          type="range"
          min="80"
          max="500"
          step="40"
          value={sampleCount}
          onChange={(e) => setSampleCount(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-[#0009F2]"
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <BrutalistButton
          variant="primary"
          onClick={handleResample}
          className="w-full px-3 py-2.5"
        >
          Resample
        </BrutalistButton>
        <BrutalistButton
          variant="secondary"
          onClick={handleReset}
          className="w-full px-3 py-2.5"
        >
          Reset
        </BrutalistButton>
      </div>
    </div>
  );

  const xTicks = [-4, -2, 0, 2, 4];

  const visualization = (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      className="h-[260px] w-full sm:h-[340px]"
      role="img"
      aria-label="Box-Muller Gaussian sample histogram and analytical normal PDF curve"
    >
      <line
        x1={PAD_L}
        y1={PAD_T + PLOT_H}
        x2={SVG_W - PAD_R}
        y2={PAD_T + PLOT_H}
        stroke="var(--vi-outline, #9C9390)"
        strokeWidth="1"
      />
      <line
        x1={PAD_L}
        y1={PAD_T}
        x2={PAD_L}
        y2={PAD_T + PLOT_H}
        stroke="var(--vi-outline, #9C9390)"
        strokeWidth="1"
      />

      {xTicks.map((t) => (
        <g key={t}>
          <line
            x1={xToSvg(t)}
            y1={PAD_T}
            x2={xToSvg(t)}
            y2={PAD_T + PLOT_H}
            stroke="var(--vi-outline-variant, #BEB9BC)"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <text
            x={xToSvg(t)}
            y={PAD_T + PLOT_H + 18}
            textAnchor="middle"
            className="fill-[var(--vi-ink-variant,#4A4644)] font-mono text-[10px]"
          >
            {t}
          </text>
        </g>
      ))}

      {bins.map((bin, idx) => {
        const x1 = xToSvg(bin.start);
        const x2 = xToSvg(bin.end);
        const barW = Math.max(2, x2 - x1 - 3);
        const barH = (bin.density / maxDensity) * PLOT_H;
        const y = PAD_T + PLOT_H - barH;
        return (
          <rect
            key={idx}
            x={x1 + 1.5}
            y={y}
            width={barW}
            height={barH}
            fill="var(--vi-ink, #000000)"
            fillOpacity="0.18"
            stroke="var(--vi-outline, #9C9390)"
            strokeWidth="1"
            style={{
              transition: reducedMotion
                ? 'none'
                : 'height 240ms cubic-bezier(0.2, 0, 0, 1), y 240ms cubic-bezier(0.2, 0, 0, 1)',
            }}
          />
        );
      })}

      <path
        d={pdfPath}
        fill="none"
        stroke="var(--vi-accent-graphic, #0009F2)"
        strokeWidth="2.5"
        style={{
          transition: reducedMotion
            ? 'none'
            : 'd 240ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      />
    </svg>
  );

  return (
    <DisciplineExperimentFrame
      discipline={discipline}
      labTag="03 — DATA SCIENCE"
      formula="f(x) = (1 / √(2πσ²)) · exp(−(x − μ)² / (2σ²))"
      disclosure="Box-Muller normal sampling · Statistics computed from displayed array"
      footerMeta={`${DEFAULT_STATS_CONFIG.binCount} BINS · N = ${sampleCount} · SEED ${seed}`}
      controls={controls}
      visualization={visualization}
    />
  );
}
