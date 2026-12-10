import { TechnicalLabel } from '@/components/ui';
import { normalizeDatasetSplits } from '@/lib/projects/resultValidation';
import type { ExperimentalResultsData } from '@/types/portfolio';

interface MetricsSummaryProps {
  data: ExperimentalResultsData;
}

export function MetricsSummary({ data }: MetricsSummaryProps) {
  const splits = normalizeDatasetSplits(data);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TechnicalLabel tone={data.isSynthetic ? 'violet' : 'signal'}>
          {data.isSynthetic
            ? 'Synthetic Demonstration Experiment'
            : 'Verified Experimental Results'}
        </TechnicalLabel>
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
          {data.isSynthetic
            ? 'Controlled synthetic verification · Not real-world benchmark'
            : 'Verified evaluation'}
        </span>
      </div>

      {data.disclaimer && (
        <p className="rounded-sm border border-border bg-surface-elevated p-4 font-body text-xs leading-relaxed text-text-secondary md:text-sm">
          {data.disclaimer}
        </p>
      )}

      {data.metrics.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.metrics.map((metric) => (
            <div
              key={metric.label}
              className="flex flex-col justify-between gap-1.5 rounded-sm border border-border bg-surface p-4"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
                {metric.label}
              </span>
              <strong className="font-display text-2xl font-semibold text-text-primary tabular-nums">
                {metric.value}
              </strong>
              {metric.note && (
                <span className="font-mono text-[11px] text-signal">
                  {metric.note}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {splits && (
        <div className="rounded-sm border border-border bg-surface p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono text-xs uppercase tracking-wider text-text-muted">
              Dataset Split Allocation ({splits.total} Total Samples)
            </h3>
            <span className="font-mono text-[11px] text-text-secondary tabular-nums">
              {splits.trainPct}% / {splits.validationPct}% / {splits.testPct}%
            </span>
          </div>

          <div
            className="flex h-3 w-full overflow-hidden rounded-sm border border-border bg-bg"
            role="img"
            aria-label={`Dataset split: ${splits.train} training (${splits.trainPct}%), ${splits.validation} validation (${splits.validationPct}%), ${splits.test} test (${splits.testPct}%)`}
          >
            <div
              style={{ width: `${splits.trainPct}%` }}
              className="bg-signal"
              title={`Train: ${splits.train}`}
            />
            <div
              style={{ width: `${splits.validationPct}%` }}
              className="bg-accent"
              title={`Validation: ${splits.validation}`}
            />
            <div
              style={{ width: `${splits.testPct}%` }}
              className="bg-violet"
              title={`Test: ${splits.test}`}
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 font-mono text-xs tabular-nums sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-sm bg-signal" />
              <div>
                <span className="block text-text-muted">Training ({splits.trainPct}%)</span>
                <strong className="text-sm text-text-primary">{splits.train} samples</strong>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-sm bg-accent" />
              <div>
                <span className="block text-text-muted">Validation ({splits.validationPct}%)</span>
                <strong className="text-sm text-text-primary">{splits.validation} samples</strong>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-sm bg-violet" />
              <div>
                <span className="block text-text-muted">Held-out Test ({splits.testPct}%)</span>
                <strong className="text-sm text-text-primary">{splits.test} samples</strong>
              </div>
            </div>
          </div>

          {splits.note && (
            <p className="mt-3 border-t border-border/70 pt-3 font-body text-xs text-text-muted">
              {splits.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
