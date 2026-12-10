import type { PercentageMetricBar } from '@/lib/projects/resultValidation';

interface ModelComparisonProps {
  title?: string;
  caption?: string;
  bars: readonly PercentageMetricBar[];
}

export function ModelComparison({
  title = 'Configured Accuracy & Evaluation Split Comparison',
  caption,
  bars,
}: ModelComparisonProps) {
  if (bars.length === 0) return null;

  return (
    <div className="rounded-sm border border-border bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-mono text-xs uppercase tracking-wider text-text-muted">
          {title}
        </h3>
        {caption && (
          <span className="font-mono text-[10.5px] text-text-muted">
            {caption}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3.5">
        {bars.map((bar, idx) => {
          const fillClass =
            idx % 3 === 0
              ? 'bg-signal'
              : idx % 3 === 1
                ? 'bg-accent'
                : 'bg-violet';

          return (
            <div key={bar.label} className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
                <span className="font-medium text-text-primary">
                  {bar.label}
                  {bar.note ? ` · ${bar.note}` : ''}
                </span>
                <span className="font-semibold text-signal tabular-nums">
                  {bar.displayValue}
                </span>
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-sm border border-border bg-bg"
                aria-hidden="true"
              >
                <div
                  style={{ width: `${Math.max(2, Math.min(100, bar.percentage))}%` }}
                  className={`h-full ${fillClass}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
