import { extractComparablePercentageMetrics } from '@/lib/projects/resultValidation';
import type { ExperimentalResultsData } from '@/types/portfolio';
import {
  ConfusionMatrix,
  MetricsSummary,
  ModelComparison,
} from './results';

interface ExperimentalResultsProps {
  data: ExperimentalResultsData;
}

export function ExperimentalResults({ data }: ExperimentalResultsProps) {
  const comparableBars = extractComparablePercentageMetrics(data);

  return (
    <div className="flex flex-col gap-6">
      <MetricsSummary data={data} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {comparableBars.length > 0 && (
          <div className={data.confusionMatrix ? 'lg:col-span-6' : 'lg:col-span-12'}>
            <ModelComparison
              title="Split Evaluation Comparison"
              caption={
                data.isSynthetic
                  ? 'Synthetic seed 1337 verification'
                  : 'Verified evaluation splits'
              }
              bars={comparableBars}
            />
          </div>
        )}

        {data.confusionMatrix && (
          <div className={comparableBars.length > 0 ? 'lg:col-span-6' : 'lg:col-span-12'}>
            <ConfusionMatrix
              labels={data.confusionMatrix.labels}
              matrix={data.confusionMatrix.matrix}
              isSynthetic={data.isSynthetic}
            />
          </div>
        )}
      </div>
    </div>
  );
}
