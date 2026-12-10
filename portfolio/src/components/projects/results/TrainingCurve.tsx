export interface TrainingCurvePoint {
  readonly epoch: number;
  readonly trainValue: number;
  readonly valValue?: number;
}

interface TrainingCurveProps {
  title: string;
  yLabel: string;
  points: readonly TrainingCurvePoint[];
  isSynthetic?: boolean;
}

/**
 * Renders an actual epoch series chart strictly when real per-epoch data points exist.
 * Never fabricates intermediate curves from final summary metrics.
 */
export function TrainingCurve({
  title,
  yLabel,
  points,
  isSynthetic = false,
}: TrainingCurveProps) {
  if (points.length < 2) return null;

  const width = 560;
  const height = 180;
  const padX = 40;
  const padY = 20;

  const minEpoch = points[0].epoch;
  const maxEpoch = points[points.length - 1].epoch;
  const allVals = points.flatMap((p) =>
    p.valValue !== undefined ? [p.trainValue, p.valValue] : [p.trainValue],
  );
  const minVal = Math.min(...allVals);
  const maxVal = Math.max(...allVals);
  const valSpan = Math.max(1e-6, maxVal - minVal);
  const epochSpan = Math.max(1, maxEpoch - minEpoch);

  const toX = (epoch: number) =>
    padX + ((epoch - minEpoch) / epochSpan) * (width - padX * 2);
  const toY = (val: number) =>
    height - padY - ((val - minVal) / valSpan) * (height - padY * 2);

  const trainPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(p.epoch).toFixed(1)} ${toY(p.trainValue).toFixed(1)}`)
    .join(' ');
  const valPoints = points.filter((p) => p.valValue !== undefined);
  const valPath =
    valPoints.length >= 2
      ? valPoints
          .map(
            (p, i) =>
              `${i === 0 ? 'M' : 'L'} ${toX(p.epoch).toFixed(1)} ${toY(p.valValue!).toFixed(1)}`,
          )
          .join(' ')
      : '';

  return (
    <div className="rounded-sm border border-border bg-surface p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-mono text-xs uppercase tracking-wider text-text-muted">
          {title}
        </h3>
        <span className="font-mono text-[10.5px] text-text-muted">
          {yLabel} · {isSynthetic ? 'Synthetic Curve' : 'Measured Series'}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${title} across ${points.length} epochs`}
        className="h-auto w-full"
      >
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="var(--color-border-strong)"
          strokeWidth={1}
        />
        <line
          x1={padX}
          y1={padY}
          x2={padX}
          y2={height - padY}
          stroke="var(--color-border-strong)"
          strokeWidth={1}
        />
        <path
          d={trainPath}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth={2}
        />
        {valPath && (
          <path
            d={valPath}
            fill="none"
            stroke="var(--color-violet)"
            strokeWidth={1.75}
            strokeDasharray="4 3"
          />
        )}
      </svg>
    </div>
  );
}
