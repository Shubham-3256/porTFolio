'use client';

import { useState } from 'react';
import { TrendingUp } from 'lucide-react';

interface EnergyForecastPreviewProps {
  isFilteredOut?: boolean;
}

const HISTORICAL_SERIES = [42, 46, 44, 51, 55, 52, 48, 54, 59, 57, 61, 58];
const FORECAST_SERIES = [58, 60, 64, 63, 66, 68, 65];
const UPPER_BAND = [58, 63, 68, 69, 73, 76, 74];
const LOWER_BAND = [58, 57, 60, 58, 59, 60, 57];

export function EnergyForecastPreview(_props: EnergyForecastPreviewProps) {
  const [horizonIdx, setHorizonIdx] = useState(FORECAST_SERIES.length - 1);

  const width = 460;
  const height = 190;
  const padX = 32;
  const padY = 24;
  const totalPoints = HISTORICAL_SERIES.length + FORECAST_SERIES.length - 1;

  const toX = (i: number) =>
    padX + (i / (totalPoints - 1)) * (width - padX * 2);
  const toY = (v: number) =>
    height - padY - ((v - 30) / 55) * (height - padY * 2);

  const histPath = HISTORICAL_SERIES.map(
    (v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`,
  ).join(' ');

  const startIdx = HISTORICAL_SERIES.length - 1;
  const visibleForecast = FORECAST_SERIES.slice(0, horizonIdx + 1);
  const visibleUpper = UPPER_BAND.slice(0, horizonIdx + 1);
  const visibleLower = LOWER_BAND.slice(0, horizonIdx + 1);

  const forecastPath = visibleForecast
    .map(
      (v, j) =>
        `${j === 0 ? 'M' : 'L'} ${toX(startIdx + j).toFixed(1)} ${toY(v).toFixed(1)}`,
    )
    .join(' ');

  const bandPoints = [
    ...visibleUpper.map((v, j) => `${toX(startIdx + j).toFixed(1)},${toY(v).toFixed(1)}`),
    ...visibleLower
      .slice()
      .reverse()
      .map(
        (v, revJ) =>
          `${toX(startIdx + (visibleLower.length - 1 - revJ)).toFixed(1)},${toY(v).toFixed(1)}`,
      ),
  ].join(' ');

  return (
    <div className="flex flex-col gap-2.5 rounded-sm border border-border bg-bg/75 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-violet">
          <TrendingUp className="h-3 w-3" aria-hidden="true" />
          <span>Synthetic Illustrative Curve · Forecast Validation Pending</span>
        </span>
        <button
          type="button"
          onClick={() =>
            setHorizonIdx((prev) =>
              prev >= FORECAST_SERIES.length - 1 ? 2 : prev + 1,
            )
          }
          className="inline-flex min-h-[28px] items-center rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Step Horizon (+{horizonIdx})
        </button>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Illustrative Prophet seasonal decomposition and XGBoost residual energy forecast band"
        className="h-auto w-full rounded-sm border border-border bg-surface/50"
      >
        <line
          x1={toX(startIdx)}
          y1={padY - 4}
          x2={toX(startIdx)}
          y2={height - padY}
          stroke="var(--color-border-strong)"
          strokeDasharray="3 3"
          strokeWidth={1}
        />

        {visibleForecast.length > 1 && (
          <polygon
            points={bandPoints}
            fill="var(--color-violet)"
            opacity={0.14}
          />
        )}

        <path
          d={histPath}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth={2}
        />

        {visibleForecast.length > 1 && (
          <path
            d={forecastPath}
            fill="none"
            stroke="var(--color-violet)"
            strokeWidth={2}
            strokeDasharray="5 3"
          />
        )}

        <text
          x={toX(0)}
          y={height - 7}
          fill="var(--color-text-muted)"
          fontSize="8.5"
          style={{ fontFamily: 'var(--font-space-mono), monospace' }}
        >
          Historical Baseline
        </text>
        <text
          x={toX(startIdx)}
          y={padY - 8}
          textAnchor="middle"
          fill="var(--color-signal)"
          fontSize="8.5"
          style={{ fontFamily: 'var(--font-space-mono), monospace' }}
        >
          Forecast Boundary
        </text>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-text-muted">
        <span>Pipeline: Prophet (Seasonal) + XGBoost → Flask → Next.js</span>
        <span>Illustrative Units · Not Verified Telemetry</span>
      </div>
    </div>
  );
}
