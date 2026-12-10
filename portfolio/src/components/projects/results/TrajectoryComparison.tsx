import { ACOUSTIC_FIELD, type LocalizationSample, type MicPosition2D } from '@/lib/experiments/acousticLocalization';

interface TrajectoryComparisonProps {
  mics: readonly MicPosition2D[];
  samples: readonly LocalizationSample[];
  latest: LocalizationSample | null;
  isSynthetic?: boolean;
  caption?: string;
}

export function TrajectoryComparison({
  mics,
  samples,
  latest,
  isSynthetic = true,
  caption,
}: TrajectoryComparisonProps) {
  const width = 440;
  const height = 270;
  const padX = 28;
  const padY = 22;

  const span = ACOUSTIC_FIELD.max - ACOUSTIC_FIELD.min;
  const mapX = (x: number) =>
    padX + ((x - ACOUSTIC_FIELD.min) / span) * (width - padX * 2);
  const mapY = (y: number) =>
    height - padY - ((y - ACOUSTIC_FIELD.min) / span) * (height - padY * 2);

  const truePath = samples
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(s.truePos.x).toFixed(1)} ${mapY(s.truePos.y).toFixed(1)}`)
    .join(' ');
  const estPath = samples
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(s.estimatedPos.x).toFixed(1)} ${mapY(s.estimatedPos.y).toFixed(1)}`)
    .join(' ');

  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={
          caption ||
          'Spatial acoustic trajectory plot comparing reference ground truth path against TDOA estimates across microphone array'
        }
        className="h-auto w-full rounded-sm border border-border bg-bg/75"
      >
        {/* Coordinate crosshairs */}
        <line
          x1={mapX(0)}
          y1={padY}
          x2={mapX(0)}
          y2={height - padY}
          stroke="var(--color-border)"
          strokeDasharray="3 4"
          strokeWidth={1}
        />
        <line
          x1={padX}
          y1={mapY(0)}
          x2={width - padX}
          y2={mapY(0)}
          stroke="var(--color-border)"
          strokeDasharray="3 4"
          strokeWidth={1}
        />

        {/* True and estimated trajectory paths */}
        {truePath && (
          <path
            d={truePath}
            fill="none"
            stroke="var(--color-signal)"
            strokeWidth={2}
            strokeDasharray="5 3"
          />
        )}
        {estPath && (
          <path
            d={estPath}
            fill="none"
            stroke="var(--color-violet)"
            strokeWidth={2}
          />
        )}

        {/* Residual instantaneous error vector */}
        {latest && (
          <line
            x1={mapX(latest.truePos.x)}
            y1={mapY(latest.truePos.y)}
            x2={mapX(latest.estimatedPos.x)}
            y2={mapY(latest.estimatedPos.y)}
            stroke="var(--color-accent)"
            strokeWidth={1.5}
          />
        )}

        {/* Microphone Array Nodes */}
        {mics.map((m) => (
          <g key={m.id} transform={`translate(${mapX(m.x)}, ${mapY(m.y)})`}>
            <rect
              x={-4}
              y={-4}
              width={8}
              height={8}
              rx={1}
              fill="var(--color-surface-elevated)"
              stroke="var(--color-border-strong)"
              strokeWidth={1.2}
            />
            <text
              x={8}
              y={3}
              fill="var(--color-text-muted)"
              fontSize="9"
              style={{ fontFamily: 'var(--font-space-mono), monospace' }}
            >
              {m.id}
            </text>
          </g>
        ))}

        {/* Current markers: Diamond = Ground Truth, Circle = TDOA Estimate */}
        {latest && (
          <>
            <polygon
              points={`${mapX(latest.truePos.x)},${mapY(latest.truePos.y) - 6} ${mapX(latest.truePos.x) + 6},${mapY(latest.truePos.y)} ${mapX(latest.truePos.x)},${mapY(latest.truePos.y) + 6} ${mapX(latest.truePos.x) - 6},${mapY(latest.truePos.y)}`}
              fill="var(--color-signal)"
            />
            <circle
              cx={mapX(latest.estimatedPos.x)}
              cy={mapY(latest.estimatedPos.y)}
              r={5}
              fill="var(--color-violet)"
              stroke="var(--color-bg)"
              strokeWidth={1.2}
            />
          </>
        )}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-text-muted">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rotate-45 bg-signal" />
            <span>Reference Path</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-violet" />
            <span>TDOA Estimate</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2 w-2 border border-border-strong bg-surface-elevated" />
            <span>Mic Node</span>
          </span>
        </div>
        <span className="text-violet">
          {isSynthetic ? 'Synthetic 2D Educational Model' : 'Measured Array Track'}
        </span>
      </div>
    </div>
  );
}
