'use client';

import { useMemo, useState } from 'react';
import { BrutalistButton } from '@/components/ui/brutalist';
import { cn } from '@/lib/cn';
import {
  ATTENTION_DEMO_INPUT,
  computeScaledDotProductAttention,
  DEFAULT_ATTENTION_TEMPERATURE,
} from '@/lib/experiments/attention';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';

export function AttentionExperiment({
  discipline,
}: {
  discipline: DisciplineItem;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [temperature, setTemperature] = useState(DEFAULT_ATTENTION_TEMPERATURE);

  const result = useMemo(
    () =>
      computeScaledDotProductAttention({
        example: ATTENTION_DEMO_INPUT,
        temperature,
      }),
    [temperature],
  );

  const activeToken = result.tokens[selectedIdx] ?? result.tokens[0];
  const activeOutput = result.contextualOutputs[selectedIdx] ?? [];
  const activeWeights = result.attentionWeights[selectedIdx] ?? [];
  const rowSum = activeWeights.reduce((acc, v) => acc + v, 0);

  const controls = (
    <div className="flex flex-col gap-4">
      <div className="border-b border-[var(--vi-outline-variant,#BEB9BC)] pb-3">
        <span className="block font-mono text-[10.5px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
          Active Query Token
        </span>
        <span
          data-testid="llm-active-token"
          className="font-display text-xl font-medium uppercase text-[var(--vi-accent,#0009F2)]"
        >
          [{activeToken}]
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-mono text-[11px] uppercase text-[var(--vi-ink,#000000)]">
          Select Query Token
        </span>
        <div className="grid grid-cols-2 gap-2">
          {result.tokens.map((tok, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={tok}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  'border py-2 font-mono text-xs uppercase transition-colors duration-[120ms]',
                  isSelected
                    ? 'border-[var(--vi-accent-fill,#0009F2)] bg-[var(--vi-accent-fill,#0009F2)] text-white'
                    : 'border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface,#EEECE9)] text-[var(--vi-ink,#000000)] hover:border-[var(--vi-ink,#000000)]',
                )}
              >
                [{tok}]
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex flex-col gap-1">
        <span className="flex justify-between font-mono text-[11px] uppercase text-[var(--vi-ink,#000000)]">
          <span>Temperature (τ)</span>
          <span className="tabular-nums">{temperature.toFixed(2)}</span>
        </span>
        <input
          aria-label="Attention temperature"
          type="range"
          min="0.25"
          max="2.5"
          step="0.05"
          value={temperature}
          onChange={(e) => setTemperature(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-[#0009F2]"
        />
      </label>

      <BrutalistButton
        variant="secondary"
        onClick={() => {
          setSelectedIdx(0);
          setTemperature(DEFAULT_ATTENTION_TEMPERATURE);
        }}
        className="w-full py-2"
      >
        Reset
      </BrutalistButton>
    </div>
  );

  const visualization = (
    <div className="flex flex-col gap-5">
      <div className="overflow-x-auto">
        <div
          className="grid min-w-[460px] gap-1 font-mono text-xs tabular-nums"
          style={{
            gridTemplateColumns: `minmax(72px, auto) repeat(${result.tokens.length}, minmax(60px, 1fr))`,
          }}
          role="grid"
          aria-label="Scaled dot-product attention weight matrix"
        >
          <div className="p-2 text-[10px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
            Q \ K
          </div>
          {result.tokens.map((tok) => (
            <div
              key={tok}
              className="border-b border-[var(--vi-outline-variant,#BEB9BC)] p-2 text-center text-[11px] font-medium uppercase text-[var(--vi-ink,#000000)]"
            >
              {tok}
            </div>
          ))}

          {result.tokens.map((rowTok, rIdx) => {
            const isRowSelected = rIdx === selectedIdx;
            const rowWeights = result.attentionWeights[rIdx] ?? [];
            return (
              <div key={rowTok} className="contents">
                <button
                  type="button"
                  onClick={() => setSelectedIdx(rIdx)}
                  className={cn(
                    'border p-2 text-left text-[11px] font-medium uppercase transition-colors',
                    isRowSelected
                      ? 'border-[var(--vi-accent-fill,#0009F2)] bg-[var(--vi-accent-fill,#0009F2)] text-white'
                      : 'border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface,#EEECE9)] text-[var(--vi-ink,#000000)]',
                  )}
                >
                  {rowTok}
                </button>
                {rowWeights.map((weight, cIdx) => {
                  const alpha = Math.max(0.06, Math.min(0.95, weight * 1.35));
                  const highText = alpha >= 0.45;
                  return (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      className={cn(
                        'flex items-center justify-center border p-2.5 transition-colors duration-[220ms]',
                        isRowSelected
                          ? 'border-[var(--vi-accent,#0009F2)]'
                          : 'border-[var(--vi-outline-variant,#BEB9BC)]',
                      )}
                      style={{
                        backgroundColor: `rgba(0, 9, 242, ${alpha.toFixed(2)})`,
                        color: highText ? '#FFFFFF' : 'var(--vi-ink, #000000)',
                      }}
                    >
                      {weight.toFixed(3)}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Contextual Output Vector for Selected Query Token */}
      <div className="border-t border-[var(--vi-outline-variant,#BEB9BC)] pt-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
          <span>Contextual Output Vector [{activeToken}]</span>
          <span className="tabular-nums">ROW SUM = {rowSum.toFixed(3)}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {result.dimensionLabels.map((dim, dIdx) => (
            <div
              key={dim}
              className="border border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface,#EEECE9)] p-2.5 font-mono tabular-nums"
            >
              <span className="block text-[10px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
                {dim}
              </span>
              <span className="text-sm font-medium text-[var(--vi-ink,#000000)]">
                {(activeOutput[dIdx] ?? 0).toFixed(3)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <DisciplineExperimentFrame
      discipline={discipline}
      labTag="04 — GENERATIVE AI & LLMS"
      formula="Attention(Q, K, V) = softmax(QKᵀ / (τ·√dₖ)) · V"
      disclosure="Educational attention demonstration (synthetic 4-D embeddings, not a pretrained LLM)"
      footerMeta={`dₖ = ${result.dk} · τ = ${temperature.toFixed(2)}`}
      controls={controls}
      visualization={visualization}
    />
  );
}
