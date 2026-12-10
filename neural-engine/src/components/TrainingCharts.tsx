import type { EpochMetrics } from '../engine/model/training.types';

interface TrainingChartsProps {
  metrics: readonly EpochMetrics[];
}

function buildPolyline(
  points: readonly number[],
  width: number,
  height: number,
  minVal: number,
  maxVal: number,
): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const y =
      height - ((points[0] - minVal) / Math.max(1e-6, maxVal - minVal)) * height;
    return `0,${y.toFixed(1)} ${width},${y.toFixed(1)}`;
  }
  const range = Math.max(1e-6, maxVal - minVal);
  return points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((val - minVal) / range) * height;
      return `${x.toFixed(1)},${Math.max(1, Math.min(height - 1, y)).toFixed(1)}`;
    })
    .join(' ');
}

export function TrainingCharts({ metrics }: TrainingChartsProps) {
  if (metrics.length === 0) return null;

  const w = 236;
  const h = 56;
  const trainLosses = metrics.map((m) => m.trainLoss);
  const valLosses = metrics.map((m) => m.valLoss);
  const maxLoss = Math.max(0.5, ...trainLosses, ...valLosses);

  const trainAccs = metrics.map((m) => m.trainAccuracy);
  const valAccs = metrics.map((m) => m.valAccuracy);

  return (
    <div className="training-charts">
      <div className="chart-block">
        <div className="chart-label">
          <span>Loss</span>
          <span className="chart-legend">Train (Cyan) · Val (Violet)</span>
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} className="chart-svg" aria-label="Training and Validation Loss">
          <polyline
            fill="none"
            stroke="#06B6D4"
            strokeWidth="1.5"
            points={buildPolyline(trainLosses, w, h, 0, maxLoss)}
          />
          <polyline
            fill="none"
            stroke="#A78BFA"
            strokeWidth="1.5"
            points={buildPolyline(valLosses, w, h, 0, maxLoss)}
          />
        </svg>
      </div>

      <div className="chart-block">
        <div className="chart-label">
          <span>Accuracy</span>
          <span className="chart-legend">0% – 100%</span>
        </div>
        <svg viewBox={`0 0 ${w} ${h}`} className="chart-svg" aria-label="Training and Validation Accuracy">
          <polyline
            fill="none"
            stroke="#06B6D4"
            strokeWidth="1.5"
            points={buildPolyline(trainAccs, w, h, 0, 1)}
          />
          <polyline
            fill="none"
            stroke="#A78BFA"
            strokeWidth="1.5"
            points={buildPolyline(valAccs, w, h, 0, 1)}
          />
        </svg>
      </div>
    </div>
  );
}
