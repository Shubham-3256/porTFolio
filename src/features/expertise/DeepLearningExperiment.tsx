'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BrutalistButton } from '@/components/ui/brutalist';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/cn';
import {
  DEFAULT_NEURAL_INPUTS,
  evaluateDeepLearningLab,
} from '@/lib/experiments/deepLearningAdapter';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';

export function DeepLearningExperiment({
  discipline,
}: {
  discipline: DisciplineItem;
}) {
  const reducedMotion = useMotionPreference();
  const [inputs, setInputs] = useState<number[]>(() => [...DEFAULT_NEURAL_INPUTS]);
  const [activeLayerPulse, setActiveLayerPulse] = useState<number | null>(null);
  const pulseTimerRef = useRef<number[]>([]);

  const snapshot = useMemo(() => evaluateDeepLearningLab(inputs), [inputs]);

  useEffect(() => {
    return () => {
      pulseTimerRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const triggerPropagationPulse = () => {
    pulseTimerRef.current.forEach((id) => window.clearTimeout(id));
    pulseTimerRef.current = [];
    if (reducedMotion) {
      setActiveLayerPulse(null);
      return;
    }
    [0, 1, 2, 3, 4].forEach((layerIdx) => {
      const id = window.setTimeout(() => {
        setActiveLayerPulse(layerIdx);
      }, layerIdx * 95);
      pulseTimerRef.current.push(id);
    });
    const endId = window.setTimeout(() => setActiveLayerPulse(null), 580);
    pulseTimerRef.current.push(endId);
  };

  const handleRandomize = () => {
    const next = Array.from({ length: 8 }, () =>
      Number((Math.random() * 0.9 + 0.05).toFixed(2)),
    );
    setInputs(next);
    triggerPropagationPulse();
  };

  const handleReset = () => {
    setInputs([...DEFAULT_NEURAL_INPUTS]);
    setActiveLayerPulse(null);
  };

  const controls = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 border-b border-[var(--vi-outline-variant,#BEB9BC)] pb-3">
        <div>
          <span className="block font-mono text-[10.5px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
            Predicted Class
          </span>
          <span
            data-testid="dl-pred-readout"
            className="font-display text-2xl font-medium text-[var(--vi-accent,#0009F2)] tabular-nums"
          >
            C{snapshot.topClassIndex}
          </span>
        </div>
        <div>
          <span className="block font-mono text-[10.5px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
            Confidence
          </span>
          <span className="font-display text-2xl font-medium text-[var(--vi-ink,#000000)] tabular-nums">
            {(snapshot.topProbability * 100).toFixed(1)}%
          </span>
        </div>
      </div>

      {[0, 1, 2, 3].map((idx) => (
        <label key={idx} className="flex flex-col gap-1">
          <span className="flex justify-between font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--vi-ink,#000000)]">
            <span>Input Feature x{idx}</span>
            <span className="tabular-nums">{inputs[idx].toFixed(2)}</span>
          </span>
          <input
            aria-label={`Input feature x${idx}`}
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={inputs[idx]}
            onChange={(e) => {
              const val = Number(e.target.value);
              setInputs((prev) => prev.map((v, i) => (i === idx ? val : v)));
            }}
            className="h-2 w-full cursor-pointer accent-[#0009F2]"
          />
        </label>
      ))}

      <div className="grid grid-cols-2 gap-2">
        <BrutalistButton
          variant="primary"
          onClick={triggerPropagationPulse}
          className="w-full px-3 py-2.5"
        >
          Run Forward Pass
        </BrutalistButton>
        <BrutalistButton
          variant="secondary"
          onClick={handleRandomize}
          className="w-full px-3 py-2.5"
        >
          Randomize
        </BrutalistButton>
      </div>
      <BrutalistButton variant="secondary" onClick={handleReset} className="w-full py-2">
        Reset
      </BrutalistButton>
    </div>
  );

  const visualization = (
    <div className="flex flex-col gap-4">
      {/* 5-Layer Architectural Activation Blocks */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {snapshot.layerSummaries.map((layer) => {
          const isPulsed = activeLayerPulse === layer.layerIndex;
          const layerNeurons = snapshot.trace.neuronTraces.filter(
            (n) => n.layerIndex === layer.layerIndex,
          );
          return (
            <div
              key={layer.layerIndex}
              className={cn(
                'flex flex-col justify-between gap-3 border p-3 transition-colors duration-[220ms]',
                isPulsed
                  ? 'border-[var(--vi-accent,#0009F2)] bg-[var(--vi-surface,#EEECE9)]'
                  : 'border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface,#EEECE9)]',
              )}
            >
              <div className="flex items-baseline justify-between gap-1">
                <span className="font-mono text-[10.5px] font-medium uppercase text-[var(--vi-accent,#0009F2)]">
                  L{layer.layerIndex} · {layer.label}
                </span>
                <span className="font-mono text-[10px] text-[var(--vi-ink-variant,#4A4644)] tabular-nums">
                  {layer.neuronCount}N
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {layerNeurons.map((neuron) => {
                  const intensity = Math.max(0.08, Math.min(1, neuron.visualIntensity));
                  return (
                    <div
                      key={neuron.id}
                      title={`${neuron.id}: ${neuron.activationValue.toFixed(3)}`}
                      className="h-3.5 w-full border border-[var(--vi-outline-variant,#BEB9BC)] transition-colors duration-[220ms]"
                      style={{
                        backgroundColor: `rgba(0, 9, 242, ${intensity.toFixed(2)})`,
                      }}
                    />
                  );
                })}
              </div>

              <div className="border-t border-[var(--vi-outline-variant,#BEB9BC)] pt-2 font-mono text-[10.5px] text-[var(--vi-ink-variant,#4A4644)] tabular-nums">
                μ={layer.meanActivation.toFixed(2)} · {layer.activeCount}/{layer.neuronCount}
              </div>
            </div>
          );
        })}
      </div>

      {/* Softmax Output Probability Distribution */}
      <div className="border-t border-[var(--vi-outline-variant,#BEB9BC)] pt-4">
        <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
          <span>Output Layer · Softmax Posterior Probabilities</span>
          <span className="tabular-nums">SUM = 1.000</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {snapshot.outputProbabilities.map((prob, idx) => {
            const isTop = idx === snapshot.topClassIndex;
            return (
              <div
                key={idx}
                className={cn(
                  'border p-2.5',
                  isTop
                    ? 'border-[var(--vi-accent,#0009F2)] bg-[var(--vi-surface,#EEECE9)]'
                    : 'border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface,#EEECE9)]',
                )}
              >
                <div className="flex items-baseline justify-between font-mono text-xs tabular-nums">
                  <span className={isTop ? 'text-[var(--vi-accent,#0009F2)] font-medium' : ''}>
                    C{idx}
                  </span>
                  <span>{(prob * 100).toFixed(1)}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-[var(--vi-surface-container,#DCD8D4)]">
                  <div
                    className="h-full bg-[var(--vi-accent-graphic,#0009F2)] transition-all duration-[240ms]"
                    style={{ width: `${Math.round(prob * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <DisciplineExperimentFrame
      discipline={discipline}
      labTag="02 — DEEP LEARNING"
      formula="hₗ = ReLU(Wₗhₗ₋₁ + bₗ) · ŷ = softmax(W₅h₄ + b₅)"
      disclosure="Deterministic 8 → 14 → 18 → 14 → 4 MLP core · Seeded demonstration weights"
      footerMeta={`${snapshot.totalParameters} PARAMETERS`}
      controls={controls}
      visualization={visualization}
    />
  );
}
