'use client';

import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import {
  computeScaledDotProductAttention,
  DEFAULT_ATTENTION_TEMPERATURE,
} from '@/lib/experiments/attention';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';
import {
  ExperimentControlButton,
  ExperimentResetButton,
} from './ExperimentControls';
import { useExperimentActive } from './useExperimentActive';

export function AttentionExperiment({
  discipline,
}: {
  discipline: DisciplineItem;
}) {
  const { containerRef } = useExperimentActive();
  const [selectedTokenIndex, setSelectedTokenIndex] = useState(1);

  const attn = useMemo(
    () =>
      computeScaledDotProductAttention({
        temperature: DEFAULT_ATTENTION_TEMPERATURE,
      }),
    [],
  );

  const selectedRowWeights = attn.attentionWeights[selectedTokenIndex] ?? [];

  let peakKeyIdx = 0;
  let peakWeight = -1;
  selectedRowWeights.forEach((w, idx) => {
    if (w > peakWeight) {
      peakWeight = w;
      peakKeyIdx = idx;
    }
  });

  const rowSum = selectedRowWeights.reduce((acc, w) => acc + w, 0);

  return (
    <div ref={containerRef}>
      <DisciplineExperimentFrame
        discipline={discipline}
        controls={
          <>
            <ExperimentControlButton
              variant="primary"
              onClick={() =>
                setSelectedTokenIndex((prev) => (prev + 1) % attn.tokens.length)
              }
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{discipline.actionLabel?.trim() || 'Run Attention'}</span>
            </ExperimentControlButton>

            <ExperimentResetButton onReset={() => setSelectedTokenIndex(1)} />
          </>
        }
        visualization={
          <div className="flex flex-col gap-2 rounded-sm border border-border bg-bg p-3">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-text-muted">
              <span>Softmax(QKᵀ / √dₖ) Matrix</span>
              <span>dₖ = {attn.dk}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-center font-mono text-[10.5px]">
                <thead>
                  <tr>
                    <th className="p-1 text-left text-text-muted">Q \ K</th>
                    {attn.tokens.map((t, j) => (
                      <th
                        key={t}
                        className={`p-1 font-medium ${
                          j === peakKeyIdx ? 'text-signal' : 'text-text-muted'
                        }`}
                      >
                        {t.slice(0, 4)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {attn.tokens.map((rowToken, i) => {
                    const activeRow = i === selectedTokenIndex;
                    const rowValues = attn.attentionWeights[i];
                    return (
                      <tr
                        key={rowToken}
                        onClick={() => setSelectedTokenIndex(i)}
                        className={`cursor-pointer ${
                          activeRow
                            ? 'ring-1 ring-accent/70'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        <td
                          className={`p-1 text-left ${
                            activeRow
                              ? 'font-bold text-accent'
                              : 'text-text-secondary'
                          }`}
                        >
                          {rowToken}
                        </td>
                        {rowValues.map((val, j) => {
                          const bgAlpha = Math.max(
                            0.05,
                            Math.min(0.85, val * 1.45),
                          );
                          return (
                            <td
                              key={j}
                              className="border border-border/50 p-1 tabular-nums text-text-primary"
                              style={{
                                backgroundColor: `rgba(37, 99, 235, ${(activeRow ? bgAlpha : bgAlpha * 0.45).toFixed(2)})`,
                              }}
                            >
                              {val.toFixed(2)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        }
        readout={
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-text-muted">
            <span>
              Query “{attn.tokens[selectedTokenIndex]}” → Peak{' '}
              <strong className="text-signal">
                “{attn.tokens[peakKeyIdx]}” ({(peakWeight * 100).toFixed(1)}%)
              </strong>
            </span>
            <span>Σ weights = {rowSum.toFixed(4)}</span>
          </div>
        }
      />
    </div>
  );
}
