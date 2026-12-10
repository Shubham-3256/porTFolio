import { cn } from '@/lib/cn';

export interface ExperimentMetricEntry {
  readonly label: string;
  readonly value: string;
  readonly tone?: 'default' | 'accent' | 'signal' | 'violet';
}

const VALUE_TONE_CLASS = {
  default: 'text-text-primary',
  accent: 'text-accent',
  signal: 'text-signal',
  violet: 'text-violet',
} as const;

export function ExperimentMetrics({
  metrics,
  columns = 3,
  className,
}: {
  metrics: readonly ExperimentMetricEntry[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const gridCols =
    columns === 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : columns === 2
        ? 'grid-cols-2'
        : 'grid-cols-2 sm:grid-cols-3';

  return (
    <dl className={cn('grid gap-2.5', gridCols, className)}>
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-sm border border-border bg-bg/70 px-3 py-2"
        >
          <dt className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            {metric.label}
          </dt>
          <dd
            className={cn(
              'mt-0.5 font-mono text-sm font-bold tabular-nums transition-colors duration-200',
              VALUE_TONE_CLASS[metric.tone ?? 'default'],
            )}
          >
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
