'use client';

import { useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import {
  DEFAULT_NEURAL_INPUTS,
  evaluateDeepLearningLab,
} from '@/lib/experiments/deepLearningAdapter';
import { createSeededRng } from '@/lib/experiments/seededRandom';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';
import {
  ExperimentControlButton,
  ExperimentResetButton,
} from './ExperimentControls';
import { useExperimentActive } from './useExperimentActive';

const SVG_W = 460;
const SVG_H = 232;

const LAYER_COLORS = [
  'var(--color-signal)',
  'var(--color-accent)',
  '#6366F1',
  'var(--color-violet)',
  'var(--color-text-primary)',
] as const;

export function DeepLearningExperiment({
  discipline,
}: {
  discipline: DisciplineItem;
}) {
  const { containerRef, canAnimate } = useExperimentActive();

  const [inputs, setInputs] = useState<number[]>([...DEFAULT_NEURAL_INPUTS]);
  const [pulseWaveLayer, setPulseWaveLayer] = useState<number | null>(null);
  const [passCount, setPassCount] = useState(0);

  const snapshot = useMemo(() => evaluateDeepLearningLab(inputs), [inputs]);

  useEffect(() => {
    if (pulseWaveLayer === null || !canAnimate) return;
    if (pulseWaveLayer > 4) {
      setPulseWaveLayer(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setPulseWaveLayer((prev) => (prev === null ? null : prev + 1));
    }, 125);
    return () => window.clearTimeout(timer);
  }, [pulseWaveLayer, canAnimate]);

  const layoutPositions = useMemo(() => {
    const layers = snapshot.topology.layers;
    const xPad = 46;
    const usableW = SVG_W - xPad * 2;
    const coords = new Map<number, { x: number; y: number }>();

    snapshot.topology.neurons.forEach((neuron, idx) => {
      const layerCount = layers[neuron.layerIndex];
      const x = xPad + (neuron.layerIndex / (layers.length - 1)) * usableW;
      const maxSpanY = 172;
      const yStep = layerCount > 1 ? maxSpanY / (layerCount - 1) : 0;
      const yStart = (SVG_H - 26 - (layerCount - 1) * yStep) * 0.5 + 6;
      const y = yStart + neuron.neuronIndex * yStep;
      coords.set(idx, { x, y });
    });

    return coords;
  }, [snapshot.topology]);

  const handleRunForwardPass = () => {
    const nextPass = passCount + 1;
    setPassCount(nextPass);
    const rng = createSeededRng(107 + nextPass * 59);
    setInputs(
      Array.from({ length: 8 }, () => Number((0.08 + rng() * 0.88).toFixed(2))),
    );
    if (canAnimate) {
      setPulseWaveLayer(0);
    }
  };

  const handleReset = () => {
    setInputs([...DEFAULT_NEURAL_INPUTS]);
    setPassCount(0);
    setPulseWaveLayer(null);
  };

  return (
    <div ref={containerRef}>
      <DisciplineExperimentFrame
        discipline={discipline}
        controls={
          <>
            <ExperimentControlButton
              variant="primary"
              onClick={handleRunForwardPass}
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{discipline.actionLabel?.trim() || 'Run Forward Pass'}</span>
            </ExperimentControlButton>

            <ExperimentResetButton onReset={handleReset} />
          </>
        }
        visualization={
          <div className="overflow-hidden rounded-sm border border-border bg-bg">
            <svg
              role="img"
              aria-label="5-layer neural network forward propagation schematic with 58 neurons and weighted connections"
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="block h-auto w-full select-none"
            >
              {snapshot.highlightedEdges.map((edge) => {
                const p1 = layoutPositions.get(edge.sourceIndex);
                const p2 = layoutPositions.get(edge.targetIndex);
                if (!p1 || !p2) return null;
                const waveActive =
                  pulseWaveLayer !== null && edge.sourceLayer === pulseWaveLayer;
                return (
                  <line
                    key={edge.id}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={
                      waveActive
                        ? 'var(--color-signal)'
                        : edge.isNegative
                          ? 'var(--color-violet)'
                          : 'var(--color-accent)'
                    }
                    strokeWidth={waveActive ? 1.45 : 0.65 + edge.intensity * 0.45}
                    strokeOpacity={
                      waveActive ? 0.82 : 0.1 + edge.intensity * 0.28
                    }
                  />
                );
              })}

              {snapshot.topology.neurons.map((neuron, idx) => {
                const pos = layoutPositions.get(idx);
                if (!pos) return null;
                const trace = snapshot.trace.neuronTraces[idx];
                const act = trace?.visualIntensity ?? 0.1;
                const isWave =
                  pulseWaveLayer !== null && neuron.layerIndex === pulseWaveLayer;
                const color = LAYER_COLORS[neuron.layerIndex % LAYER_COLORS.length];
                const r =
                  (neuron.layerIndex === 4 ? 4.8 : 3.1) *
                  (0.88 + act * 0.45) *
                  (isWave ? 1.28 : 1);

                return (
                  <g key={neuron.id}>
                    {(act > 0.45 || isWave) && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={r * 1.9}
                        fill={color}
                        fillOpacity={isWave ? 0.28 : 0.12}
                      />
                    )}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={r}
                      fill={color}
                      fillOpacity={0.25 + act * 0.75}
                    />
                  </g>
                );
              })}

              {snapshot.layerSummaries.map((layer) => {
                const x = 46 + (layer.layerIndex / 4) * (SVG_W - 92);
                return (
                  <text
                    key={layer.layerIndex}
                    x={x}
                    y={SVG_H - 9}
                    textAnchor="middle"
                    className="font-mono text-[9px]"
                    fill="var(--color-text-muted)"
                  >
                    {layer.label} ({layer.neuronCount})
                  </text>
                );
              })}
            </svg>
          </div>
        }
        readout={
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-text-muted">
            <span>8 → 14 → 18 → 14 → 4</span>
            <span>
              Prediction{' '}
              <strong className="text-signal">
                Class {snapshot.topClassIndex} (
                {(snapshot.topProbability * 100).toFixed(1)}%)
              </strong>
            </span>
          </div>
        }
      />
    </div>
  );
}
