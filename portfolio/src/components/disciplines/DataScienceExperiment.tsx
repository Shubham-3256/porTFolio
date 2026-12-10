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
import {
  ExperimentControlButton,
  ExperimentResetButton,
  ExperimentSlider,
} from './ExperimentControls';
import { ExperimentMetrics } from './ExperimentMetrics';
import { useExperimentActive } from './useExperimentActive';

const SVG_W = 480;
const SVG_H = 248;
const PAD_L = 34;
const PAD_R = 16;
const PAD_T = 24;
const PAD_B = 34;

const DOMAIN_MIN = -5.5;
const DOMAIN_MAX = 5.5;

function toSvgX(x: number): number {
  const norm = (x - DOMAIN_MIN) / (DOMAIN_MAX - DOMAIN_MIN);
  return PAD_L + Math.max(0, Math.min(1, norm)) * (SVG_W - PAD_L - PAD_R);
}

export function DataScienceExperiment() {
  const { containerRef, canAnimate } = useExperimentActive();

  const [seed, setSeed] = useState<number>(DEFAULT_STATS_CONFIG.seed);
  const [mean, setMean] = useState<number>(DEFAULT_STATS_CONFIG.mean);
  const [stdDev, setStdDev] = useState<number>(DEFAULT_STATS_CONFIG.stdDev);
  const [count, setCount] = useState<number>(DEFAULT_STATS_CONFIG.count);
  const [showCurve, setShowCurve] = useState(true);

  const samples = useMemo(
    () => generateGaussianSamples({ seed, mean, stdDev, count }),
    [seed, mean, stdDev, count],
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
    Math.ceil(normalPdf(mean, mean, stdDev) * count * binWidth * 1.15),
  );

  const plotH = SVG_H - PAD_T - PAD_B;
  const toSvgY = (valCount: number) =>
    SVG_H - PAD_B - Math.min(1, valCount / maxBinCount) * plotH;

  const pdfPath = useMemo(() => {
    const steps = 64;
    const cmds: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = DOMAIN_MIN + (i / steps) * (DOMAIN_MAX - DOMAIN_MIN);
      const expected = normalPdf(x, mean, stdDev) * count * binWidth;
      const px = toSvgX(x).toFixed(1);
      const py = toSvgY(expected).toFixed(1);
      cmds.push(`${i === 0 ? 'M' : 'L'} ${px} ${py}`);
    }
    return cmds.join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mean, stdDev, count, binWidth, maxBinCount]);

  const handleReset = () => {
    setSeed(DEFAULT_STATS_CONFIG.seed);
    setMean(DEFAULT_STATS_CONFIG.mean);
    setStdDev(DEFAULT_STATS_CONFIG.stdDev);
    setCount(DEFAULT_STATS_CONFIG.count);
    setShowCurve(true);
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-sm border border-border bg-bg">
        <svg
          role="img"
          aria-label="Empirical Gaussian sample histogram with sample mean, median, and theoretical Normal curve"
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="block h-auto w-full select-none"
        >
          {/* Baseline */}
          <line
            x1={PAD_L}
            y1={SVG_H - PAD_B}
            x2={SVG_W - PAD_R}
            y2={SVG_H - PAD_B}
            stroke="var(--color-border-strong)"
            strokeWidth={1}
          />

          {/* X-axis tick labels */}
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
                y={SVG_H - PAD_B + 16}
                textAnchor="middle"
                className="font-mono text-[9.5px]"
                fill="var(--color-text-muted)"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Histogram bars */}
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

          {/* Theoretical Gaussian PDF */}
          {showCurve && (
            <path
              d={pdfPath}
              fill="none"
              stroke="var(--color-signal)"
              strokeWidth={2}
            />
          )}

          {/* Empirical Sample Mean marker */}
          <line
            x1={toSvgX(stats.sampleMean)}
            y1={PAD_T}
            x2={toSvgX(stats.sampleMean)}
            y2={SVG_H - PAD_B}
            stroke="var(--color-signal)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />

          {/* Empirical Sample Median marker */}
          <line
            x1={toSvgX(stats.median)}
            y1={PAD_T}
            x2={toSvgX(stats.median)}
            y2={SVG_H - PAD_B}
            stroke="var(--color-violet)"
            strokeWidth={1.5}
            strokeDasharray="2 3"
          />

          {/* Top legend */}
          <g className="font-mono text-[9px]" fill="var(--color-text-muted)">
            <text x={PAD_L} y={14} fill="var(--color-signal)">
              ── PDF / Sample Mean
            </text>
            <text x={PAD_L + 132} y={14} fill="var(--color-violet)">
              ┄ Median
            </text>
            <text x={SVG_W - PAD_R} y={14} textAnchor="end">
              N = {stats.count} samples
            </text>
          </g>
        </svg>
      </div>

      <ExperimentMetrics
        columns={4}
        metrics={[
          {
            label: 'Sample Mean',
            value: stats.sampleMean.toFixed(3),
            tone: 'signal',
          },
          {
            label: 'Sample SD',
            value: stats.sampleStdDev.toFixed(3),
            tone: 'accent',
          },
          {
            label: 'Median',
            value: stats.median.toFixed(3),
            tone: 'violet',
          },
          {
            label: 'IQR',
            value: stats.iqr.toFixed(3),
            tone: 'default',
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 rounded-sm border border-border bg-bg/50 p-3.5 sm:grid-cols-3">
        <ExperimentSlider
          id="ds-mean-slider"
          label="Target Mean (μ)"
          value={mean}
          min={-2.0}
          max={2.0}
          step={0.1}
          valueDisplay={mean.toFixed(1)}
          onChange={setMean}
        />
        <ExperimentSlider
          id="ds-std-slider"
          label="Target Std Dev (σ)"
          value={stdDev}
          min={0.4}
          max={2.0}
          step={0.05}
          valueDisplay={stdDev.toFixed(2)}
          onChange={setStdDev}
        />
        <ExperimentSlider
          id="ds-count-slider"
          label="Sample Count (N)"
          value={count}
          min={40}
          max={300}
          step={10}
          valueDisplay={String(count)}
          onChange={setCount}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <ExperimentControlButton
            variant="primary"
            onClick={() => setSeed((prev) => prev + 29)}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Regenerate Sample</span>
          </ExperimentControlButton>

          <ExperimentControlButton
            ariaPressed={showCurve}
            onClick={() => setShowCurve((prev) => !prev)}
          >
            <span>{showCurve ? 'Hide Normal PDF' : 'Show Normal PDF'}</span>
          </ExperimentControlButton>
        </div>

        <ExperimentResetButton onReset={handleReset} />
      </div>
    </div>
  );
}
