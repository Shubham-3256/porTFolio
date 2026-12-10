interface ConfusionMatrixProps {
  labels: readonly string[];
  matrix: readonly (readonly number[])[];
  isSynthetic?: boolean;
}

export function ConfusionMatrix({
  labels,
  matrix,
  isSynthetic = true,
}: ConfusionMatrixProps) {
  if (labels.length === 0 || matrix.length === 0) return null;

  const maxCell = Math.max(
    1,
    ...matrix.flatMap((row) => row.map((v) => Number(v) || 0)),
  );

  return (
    <div className="rounded-sm border border-border bg-surface p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-mono text-xs uppercase tracking-wider text-text-muted">
          Held-Out Test Confusion Matrix
        </h3>
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-violet">
          {isSynthetic ? 'Synthetic Demonstration Split' : 'Verified Test Split'}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full max-w-md border-collapse font-mono text-xs tabular-nums">
          <caption className="sr-only">
            Confusion matrix showing true class rows versus predicted class columns.
          </caption>
          <thead>
            <tr>
              <th className="border border-border p-2.5 text-left text-text-muted">
                True \ Pred
              </th>
              {labels.map((lbl) => (
                <th
                  key={lbl}
                  scope="col"
                  className="border border-border p-2.5 text-center text-text-muted"
                >
                  {lbl}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, rIdx) => (
              <tr key={labels[rIdx] ?? rIdx}>
                <th
                  scope="row"
                  className="border border-border p-2.5 text-left text-text-muted"
                >
                  {labels[rIdx] ?? `C${rIdx}`}
                </th>
                {row.map((val, cIdx) => {
                  const isDiagonal = rIdx === cIdx;
                  const intensity = Math.max(0.08, Math.min(0.28, (val / maxCell) * 0.28));
                  return (
                    <td
                      key={cIdx}
                      style={
                        val > 0
                          ? {
                              backgroundColor: isDiagonal
                                ? `rgba(34, 211, 238, ${intensity})`
                                : `rgba(167, 139, 250, ${intensity})`,
                            }
                          : undefined
                      }
                      className={`border border-border p-2.5 text-center ${
                        isDiagonal && val > 0
                          ? 'font-bold text-text-primary'
                          : 'text-text-muted'
                      }`}
                    >
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
