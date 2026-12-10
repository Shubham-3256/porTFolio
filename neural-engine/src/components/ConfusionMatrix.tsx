import type { EvaluationResult } from '../engine/model/training.types';

interface ConfusionMatrixProps {
  evaluation: EvaluationResult;
}

export function ConfusionMatrix({ evaluation }: ConfusionMatrixProps) {
  return (
    <div className="confusion-section">
      <div className="chart-label">
        <span>Test Evaluation (Synthetic)</span>
        <span>
          {(evaluation.accuracy * 100).toFixed(1)}% · Loss{' '}
          {evaluation.loss.toFixed(3)}
        </span>
      </div>
      <table className="confusion-table" aria-label="4-Class Confusion Matrix">
        <thead>
          <tr>
            <th>T\P</th>
            <th>C0</th>
            <th>C1</th>
            <th>C2</th>
            <th>C3</th>
          </tr>
        </thead>
        <tbody>
          {evaluation.confusionMatrix.map((row, rIdx) => (
            <tr key={rIdx}>
              <th>C{rIdx}</th>
              {row.map((count, cIdx) => (
                <td
                  key={cIdx}
                  className={rIdx === cIdx ? 'confusion-diag' : ''}
                >
                  {count}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
