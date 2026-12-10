'use client';

import { useEffect, useMemo, useState } from 'react';
import { Play, Shuffle } from 'lucide-react';
import {
  DEFAULT_NEURAL_INPUTS,
  evaluateDeepLearningLab,
} from '@/lib/experiments/deepLearningAdapter';
import { createSeededRng } from '@/lib/experiments/seededRandom';
import {
  ExperimentControlButton,
  ExperimentResetButton,
  ExperimentSlider,
} from './ExperimentControls';
import { ExperimentMetrics } from './ExperimentMetrics';
import { useExperimentActive } from './useExperimentActive';

const SVG_W = 480;
const SVG_H = 248;

const LAYER_COLORS = [
  'var(--color-signal)',
  'var(--color-accent)',
  '#6366F1',
  'var(--color-violet)',
  'var(--color-text-primary)',
] as const;

export function DeepLearningExperiment() {
  const { containerRef, canAnimate } = useExperimentActive();

  const [inputs, setInputs] = useState<number[]>([...DEFAULT_NEURAL_INPUTS]);
  const [pulseWaveLayer, setPulseWaveLayer] = useState<number | null>(null);
  const [randCounter, setRandCounter] = useState(1);

  const snapshot = useMemo(() => evaluateDeepLearningLab(inputs), [inputs]);

  // Brief staged layer pulse animation when triggered explicitly
  useEffect(() => {
    if (pulseWaveLayer === null || !canAnimate) return;
    if (pulseWaveLayer > 4) {
      setPulseWaveLayer(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setPulseWaveLayer((prev) => (prev === null ? null : prev + 1));
    }, 130);
    return () => window.clearTimeout(timer);
  }, [pulseWaveLayer, canAnimate]);

  const layoutPositions = useMemo(() => {
    const layers = snapshot.topology.layers;
    const xPad = 48;
    const usableW = SVG_W - xPad * 2;
    const coords = new Map<number, { x: number; y: number }>();

    snapshot.topology.neurons.forEach((neuron, idx) => {
      const layerCount = layers[neuron.layerIndex];
      const x = xPad + (neuron.layerIndex / (layers.length - 1)) * usableW;
      const maxSpanY = 186;
      const yStep = layerCount > 1 ? maxSpanY / (layerCount - 1) : 0;
      const yStart = (SVG_H - 28 - (layerCount - 1) * yStep) * 0.5 + 8;
      const y = yStart + neuron.neuronIndex * yStep;
      coords.set(idx, { x, y });
    });

    return coords;
  }, [snapshot.topology]);

  const triggerForwardPulse = () => {
    if (canAnimate) {
      setPulseWaveLayer(0);
    }
  };

  const handleRandomize = () => {
    const rng = createSeededRng(42 + randCounter * 73);
    setRandCounter((c) => c + 1);
    setInputs(
      Array.from({ length: 8 }, () => Number((0.08 + rng() * 0.88).toFixed(2))),
    );
    triggerForwardPulse();
  };

  const handleReset = () => {
    setInputs([...DEFAULT_NEURAL_INPUTS]);
    setPulseWaveLayer(null);
  };

  const activeHiddenTotal = snapshot.layerSummaries
    .slice(1, 4)
    .reduce((sum, l) => sum + l.activeCount, 0);

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="overflow-hidden rounded-sm border border-border bg-bg xl:col-span-8">
          <svg
            role="img"
            aria-label="5-layer neural network forward propagation schematic with 58 neurons and weighted pathways"
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="block h-auto w-full select-none"
          >
            {/* Active mathematical connections */}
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

            {/* Neurons across all 5 layers */}
            {snapshot.topology.neurons.map((neuron, idx) => {
              const pos = layoutPositions.get(idx);
              if (!pos) return null;
              const trace = snapshot.trace.neuronTraces[idx];
              const act = trace?.visualIntensity ?? 0.1;
              const isWave =
                pulseWaveLayer !== null && neuron.layerIndex === pulseWaveLayer;
              const color = LAYER_COLORS[neuron.layerIndex % LAYER_COLORS.length];
              const r =
                (neuron.layerIndex === 4 ? 5.0 : 3.2) *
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

            {/* Bottom layer labels */}
            {snapshot.layerSummaries.map((layer) => {
              const x = 48 + (layer.layerIndex / 4) * (SVG_W - 96);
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

        {/* Softmax output distribution */}
        <div className="flex flex-col justify-between gap-3 rounded-sm border border-border bg-bg/70 p-3.5 xl:col-span-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Softmax Output Head
          </div>

          <div className="flex flex-col gap-2.5">
            {snapshot.outputProbabilities.map((prob, idx) => {
              const isWinner = idx === snapshot.topClassIndex;
              return (
                <div key={idx} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span
                      className={
                        isWinner ? 'font-bold text-signal' : 'text-text-secondary'
                      }
                    >
                      Class {idx}
                    </span>
                    <span className="tabular-nums text-text-primary">
                      {(prob * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-sm bg-border">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isWinner ? 'bg-signal' : 'bg-accent/70'
                      }`}
                      style={{ width: `${(prob * 100).toFixed(1)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-border pt-2 font-mono text-[10px] text-text-muted">
            {snapshot.totalParameters} learned/seeded params
          </div>
        </div>
      </div>

      <ExperimentMetrics
        columns={3}
        metrics={[
          {
            label: 'Top Output',
            value: `Class ${snapshot.topClassIndex} (${(snapshot.topProbability * 100).toFixed(1)}%)`,
            tone: 'signal',
          },
          {
            label: 'Active Hidden',
            value: `${activeHiddenTotal} / 46`,
            tone: 'accent',
          },
          {
            label: 'Active Edges',
            value: `${snapshot.highlightedEdges.length} / 672`,
            tone: 'violet',
          },
        ]}
      />

      {/* 8 Real Model Input Sliders */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-sm border border-border bg-bg/50 p-3.5 sm:grid-cols-4">
        {inputs.map((val, idx) => (
          <ExperimentSlider
            key={idx}
            id={`dl-input-${idx}`}
            label={`x${idx}`}
            value={val}
            min={0}
            max={1}
            step={0.05}
            valueDisplay={val.toFixed(2)}
            onChange={(nextVal) => {
              setInputs((prev) => prev.map((v, i) => (i === idx ? nextVal : v)));
            }}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <ExperimentControlButton variant="primary" onClick={triggerForwardPulse}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Run Forward Pass</span>
          </ExperimentControlButton>

          <ExperimentControlButton onClick={handleRandomize}>
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Randomize Inputs</span>
          </ExperimentControlButton>
        </div>

        <ExperimentResetButton onReset={handleReset} />
      </div>
    </div>
  );
}
