'use client';

import { useMemo, useState } from 'react';
import {
  computeScaledDotProductAttention,
  DEFAULT_ATTENTION_TEMPERATURE,
} from '@/lib/experiments/attention';
import {
  ExperimentControlButton,
  ExperimentResetButton,
  ExperimentSlider,
} from './ExperimentControls';
import { ExperimentMetrics } from './ExperimentMetrics';
import { useExperimentActive } from './useExperimentActive';

export function AttentionExperiment() {
  const { containerRef, canAnimate } = useExperimentActive();

  const [selectedTokenIndex, setSelectedTokenIndex] = useState(1);
  const [temperature, setTemperature] = useState<number>(
    DEFAULT_ATTENTION_TEMPERATURE,
  );
  const [inspectMode, setInspectMode] = useState<'weights' | 'scores'>('weights');

  const attn = useMemo(
    () => computeScaledDotProductAttention({ temperature }),
    [temperature],
  );

  const selectedRowWeights = attn.attentionWeights[selectedTokenIndex] ?? [];
  const selectedRowScores = attn.rawScores[selectedTokenIndex] ?? [];
  const selectedOutput = attn.contextualOutputs[selectedTokenIndex] ?? [];
  const selectedQuery = attn.qVectors[selectedTokenIndex] ?? [];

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
    <div ref={containerRef} className="flex flex-col gap-4">
      {/* Query token selection strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
          Select Query Token:
        </span>
        {attn.tokens.map((token, idx) => {
          const isSelected = idx === selectedTokenIndex;
          return (
            <button
              key={token}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedTokenIndex(idx)}
              className={`min-h-[34px] rounded-sm border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                isSelected
                  ? 'border-accent-fill bg-accent-fill text-accent-foreground'
                  : 'border-border bg-bg text-text-secondary hover:border-border-strong hover:text-text-primary'
              }`}
            >
              {token}
            </button>
          );
        })}
      </div>

      {/* Attention relationships + 6x6 matrix & output representation */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Matrix heatmap */}
        <div className="flex flex-col gap-2 rounded-sm border border-border bg-bg p-3 xl:col-span-7">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-text-muted">
            <span>
              {inspectMode === 'weights'
                ? 'Softmax(QKᵀ / √dₖ) Matrix'
                : 'Raw Dot-Product (QKᵀ) Matrix'}
            </span>
            <span>dₖ = {attn.dk}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-center font-mono text-[10px]">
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
                  const rowValues =
                    inspectMode === 'weights'
                      ? attn.attentionWeights[i]
                      : attn.rawScores[i];
                  return (
                    <tr
                      key={rowToken}
                      onClick={() => setSelectedTokenIndex(i)}
                      className={`cursor-pointer ${
                        activeRow ? 'ring-1 ring-accent/70' : 'opacity-75 hover:opacity-100'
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
                        const weight = attn.attentionWeights[i][j] ?? 0;
                        const bgAlpha = Math.max(0.05, Math.min(0.85, weight * 1.45));
                        return (
                          <td
                            key={j}
                            className="border border-border/50 p-1 tabular-nums text-text-primary"
                            style={{
                              backgroundColor: `rgba(37, 99, 235, ${(activeRow ? bgAlpha : bgAlpha * 0.48).toFixed(2)})`,
                            }}
                          >
                            {inspectMode === 'weights'
                              ? val.toFixed(2)
                              : val.toFixed(1)}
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

        {/* Selected token Query->Key attention flow & Contextual Output V blend */}
        <div className="flex flex-col justify-between gap-3 rounded-sm border border-border bg-bg p-3 xl:col-span-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Query “{attn.tokens[selectedTokenIndex]}” → Key Weights
            </div>
            <div className="mt-2 flex flex-col gap-1.5">
              {attn.tokens.map((keyToken, j) => {
                const w = selectedRowWeights[j] ?? 0;
                const s = selectedRowScores[j] ?? 0;
                const isPeak = j === peakKeyIdx;
                return (
                  <div key={keyToken} className="flex flex-col gap-0.5">
                    <div className="flex items-center justify-between font-mono text-[10.5px]">
                      <span
                        className={
                          isPeak ? 'font-bold text-signal' : 'text-text-secondary'
                        }
                      >
                        → {keyToken}
                      </span>
                      <span className="tabular-nums text-text-primary">
                        {(w * 100).toFixed(1)}% (z={s.toFixed(2)})
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-sm bg-border">
                      <div
                        className={`h-full ${
                          canAnimate ? 'transition-all duration-300' : ''
                        } ${isPeak ? 'bg-signal' : 'bg-accent/75'}`}
                        style={{ width: `${(w * 100).toFixed(1)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border pt-2.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              Output Vector Σ Aᵢⱼ Vⱼ vs Query Vector Qᵢ
            </div>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5 font-mono text-[10px]">
              {selectedOutput.map((val, d) => (
                <div
                  key={d}
                  className="rounded-sm border border-border bg-surface px-1.5 py-1 text-center"
                >
                  <div className="text-[9px] text-text-muted">d{d}</div>
                  <div className="font-bold text-signal tabular-nums">
                    {val.toFixed(2)}
                  </div>
                  <div className="text-[9px] text-text-muted tabular-nums">
                    q:{(selectedQuery[d] ?? 0).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ExperimentMetrics
        columns={3}
        metrics={[
          {
            label: 'Peak Attended Key',
            value: `${attn.tokens[peakKeyIdx]} (${(peakWeight * 100).toFixed(1)}%)`,
            tone: 'signal',
          },
          {
            label: 'Temperature τ',
            value: temperature.toFixed(2),
            tone: 'accent',
          },
          {
            label: 'Row Softmax Sum',
            value: rowSum.toFixed(4),
            tone: 'violet',
          },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-bg/50 p-3.5">
        <div className="min-w-[200px] flex-1">
          <ExperimentSlider
            id="attn-temp-slider"
            label="Attention Temperature (τ)"
            value={temperature}
            min={0.3}
            max={2.2}
            step={0.05}
            valueDisplay={temperature.toFixed(2)}
            onChange={setTemperature}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ExperimentControlButton
            ariaPressed={inspectMode === 'scores'}
            onClick={() =>
              setInspectMode((m) => (m === 'weights' ? 'scores' : 'weights'))
            }
          >
            <span>
              {inspectMode === 'weights' ? 'Inspect Raw Scores' : 'Inspect Softmax'}
            </span>
          </ExperimentControlButton>

          <ExperimentResetButton
            onReset={() => {
              setSelectedTokenIndex(1);
              setTemperature(DEFAULT_ATTENTION_TEMPERATURE);
              setInspectMode('weights');
            }}
          />
        </div>
      </div>
    </div>
  );
}
