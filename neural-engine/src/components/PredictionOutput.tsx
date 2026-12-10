import type { PropagationPhase } from '../engine/signal.types';

interface PredictionOutputProps {
  probabilities: readonly number[];
  predictedClass: number;
  phase: PropagationPhase;
  modelLabel: string;
  inferenceId: string;
}

export function PredictionOutput({
  probabilities,
  predictedClass,
  phase,
  modelLabel,
  inferenceId,
}: PredictionOutputProps) {
  const isRevealed = phase === 'Output' || phase === 'Cycle complete';
  const maxProb = probabilities[predictedClass] ?? 0;

  return (
    <aside className="prediction-panel" aria-label="Output Probabilities">
      <div className="prediction-header">
        <div className="prediction-title-row">
          <span className="prediction-title">Output Probabilities</span>
          <span className="prediction-inf-id">{inferenceId}</span>
        </div>
        <span className="prediction-model-label">{modelLabel}</span>
      </div>

      <div className="prediction-bars">
        {probabilities.map((prob, idx) => {
          const isWinner = isRevealed && idx === predictedClass;
          const pct = (prob * 100).toFixed(1);
          return (
            <div
              key={idx}
              className={`prediction-row ${isWinner ? 'prediction-row-winner' : ''}`}
            >
              <span className="prediction-class">Class {idx}</span>
              <div className="prediction-track">
                <div
                  className="prediction-fill"
                  style={{ width: isRevealed ? `${pct}%` : '0%' }}
                />
              </div>
              <span className="prediction-pct">
                {isRevealed ? `${pct}%` : '—'}
              </span>
            </div>
          );
        })}
      </div>
      <div className="prediction-summary">
        <span>
          Predicted: <strong>{isRevealed ? `Class ${predictedClass}` : '—'}</strong>
        </span>
        <span>
          Max: <strong>{isRevealed ? `${(maxProb * 100).toFixed(1)}%` : '—'}</strong>
        </span>
      </div>
    </aside>
  );
}
