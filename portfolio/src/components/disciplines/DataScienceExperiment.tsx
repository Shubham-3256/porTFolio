'use client';

import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  computeDistributionStats,
  computeHistogramBins,
  DEFAULT_STATS_CONFIG,
  generateGaussianSamples,
  normalPdf,
} from '@/lib/experiments/statistics';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';
import {
  ExperimentControlButton,
  ExperimentResetButton,
} from './ExperimentControls';
import { useExperimentActive } from './useExperimentActive';

const SVG_W = 460;
const SVG_H = 232;
const PAD_L = 32;
const PAD_R = 16;
const PAD_T = 22;
const PAD_B = 30;

const DOMAIN_MIN = -5.5;
const DOMAIN_MAX = 5.5;

function toSvgX(x: number): number {
  const norm = (x - DOMAIN_MIN) / (DOMAIN_MAX - DOMAIN_MIN);
  return PAD_L + Math.max(0, Math.min(1, norm)) * (SVG_W - PAD_L - PAD_R);
}

export function DataScienceExperiment({
  discipline,
}: {
  discipline: DisciplineItem;
}) {
  const { containerRef, canAnimate } = useExperimentActive();
  const [seed, setSeed] = useState<number>(DEFAULT_STATS_CONFIG.seed);

  const samples = useMemo(
    () =>
      generateGaussianSamples({
        seed,
        mean: DEFAULT_STATS_CONFIG.mean,
        stdDev: DEFAULT_STATS_CONFIG.stdDev,
        count: DEFAULT_STATS_CONFIG.count,
      }),
    [seed],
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

  const binWidth = (DOMAIN_MAX - DOMAIN_MIN) / DEFAULT_STATS_CONFIG.binCount;
  const maxBinCount = Math.max(
    6,
    ...bins.map((b) => b.count),
    Math.ceil(
      normalPdf(
        DEFAULT_STATS_CONFIG.mean,
        DEFAULT_STATS_CONFIG.mean,
        DEFAULT_STATS_CONFIG.stdDev,
      ) *
        DEFAULT_STATS_CONFIG.count *
        binWidth *
        1.15,
    ),
  );

  const plotH = SVG_H - PAD_T - PAD_B;
  const toSvgY = (valCount: number) =>
    SVG_H - PAD_B - Math.min(1, valCount / maxBinCount) * plotH;

  const pdfPath = useMemo(() => {
    const steps = 64;
    const cmds: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = DOMAIN_MIN + (i / steps) * (DOMAIN_MAX - DOMAIN_MIN);
      const expected =
        normalPdf(x, DEFAULT_STATS_CONFIG.mean, DEFAULT_STATS_CONFIG.stdDev) *
        DEFAULT_STATS_CONFIG.count *
        binWidth;
      const px = toSvgX(x).toFixed(1);
      const py = toSvgY(expected).toFixed(1);
      cmds.push(`${i === 0 ? 'M' : 'L'} ${px} ${py}`);
    }
    return cmds.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [binWidth, maxBinCount]);

  return (
    <div ref={containerRef}>
      <DisciplineExperimentFrame
        discipline={discipline}
        controls={
          <>
            <ExperimentControlButton
              variant="primary"
              onClick={() => setSeed((prev) => prev + 29)}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{discipline.actionLabel?.trim() || 'Generate Data'}</span>
            </ExperimentControlButton>

            <ExperimentResetButton
              onReset={() => setSeed(DEFAULT_STATS_CONFIG.seed)}
            />
          </>
        }
        visualization={
          <div className="overflow-hidden rounded-sm border border-border bg-bg">
            <svg
              role="img"
              aria-label="Gaussian sample histogram with sample mean, median, and Normal curve"
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="block h-auto w-full select-none"
            >
              <line
                x1={PAD_L}
                y1={SVG_H - PAD_B}
                x2={SVG_W - PAD_R}
                y2={SVG_H - PAD_B}
                stroke="var(--color-border-strong)"
                strokeWidth={1}
              />

              {[-4, -2, 0, 2, 4].map((tick) => (
                <g key={tick}>
                  <line
                    x1={toSvgX(tick)}
                    y1={SVG_H - PAD_B}
                    x2={toSvgX(tick)}
                    y2={SVG_H - PAD_B + 4}
                    stroke="var(--color-border-strong)"
                    strokeWidth={1}
                  />
                  <text
                    x={toSvgX(tick)}
                    y={SVG_H - PAD_B + 15}
                    textAnchor="middle"
                    className="font-mono text-[9.5px]"
                    fill="var(--color-text-muted)"
                  >
                    {tick}
                  </text>
                </g>
              ))}

              {bins.map((bin) => {
                const x1 = toSvgX(bin.start) + 1.5;
                const x2 = toSvgX(bin.end) - 1.5;
                const barW = Math.max(2, x2 - x1);
                const barY = toSvgY(bin.count);
                const barH = Math.max(0, SVG_H - PAD_B - barY);

                return (
                  <rect
                    key={bin.index}
                    x={x1}
                    y={barY}
                    width={barW}
                    height={barH}
                    rx={1}
                    fill="var(--color-accent)"
                    fillOpacity={0.34}
                    stroke="var(--color-accent)"
                    strokeOpacity={0.75}
                    strokeWidth={1}
                    className={
                      canAnimate ? 'transition-all duration-300 ease-out' : undefined
                    }
                  />
                );
              })}

              <path
                d={pdfPath}
                fill="none"
                stroke="var(--color-signal)"
                strokeWidth={2}
              />

              <line
                x1={toSvgX(stats.sampleMean)}
                y1={PAD_T}
                x2={toSvgX(stats.sampleMean)}
                y2={SVG_H - PAD_B}
                stroke="var(--color-signal)"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />

              <line
                x1={toSvgX(stats.median)}
                y1={PAD_T}
                x2={toSvgX(stats.median)}
                y2={SVG_H - PAD_B}
                stroke="var(--color-violet)"
                strokeWidth={1.5}
                strokeDasharray="2 3"
              />

              <g className="font-mono text-[9px]" fill="var(--color-text-muted)">
                <text x={PAD_L} y={14} fill="var(--color-signal)">
                  ── PDF / Mean
                </text>
                <text x={PAD_L + 95} y={14} fill="var(--color-violet)">
                  ┄ Median
                </text>
                <text x={SVG_W - PAD_R} y={14} textAnchor="end">
                  N = {stats.count}
                </text>
              </g>
            </svg>
          </div>
        }
        readout={
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-text-muted">
            <span>
              Mean <strong className="text-signal">{stats.sampleMean.toFixed(3)}</strong>
              {' · '}
              SD <strong className="text-text-primary">{stats.sampleStdDev.toFixed(3)}</strong>
            </span>
            <span>
              Median <strong className="text-violet">{stats.median.toFixed(3)}</strong>
            </span>
          </div>
        }
      />
    </div>
  );
}
