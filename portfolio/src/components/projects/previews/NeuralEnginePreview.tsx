'use client';

import { useEffect, useMemo, useState } from 'react';
import { Image as ImageIcon, Play, Pause, Sparkles } from 'lucide-react';
import { useExperimentActive } from '@/components/disciplines/useExperimentActive';
import { SafeResponsiveImage } from '@/components/ui/SafeResponsiveImage';
import { cn } from '@/lib/cn';
import {
  DEFAULT_NEURAL_INPUTS,
  evaluateDeepLearningLab,
  getPreviewNeuronY,
  selectStratifiedPreviewEdges,
} from '@/lib/experiments/deepLearningAdapter';

interface NeuralEnginePreviewProps {
  coverImage?: string;
  coverAlt?: string;
  compact?: boolean;
  isFilteredOut?: boolean;
}

const LAYER_XS = [72, 184, 300, 416, 528] as const;

export function NeuralEnginePreview({
  coverImage,
  coverAlt,
  compact = false,
  isFilteredOut = false,
}: NeuralEnginePreviewProps) {
  const { containerRef, canRunTimer } = useExperimentActive();
  const snapshot = useMemo(
    () => evaluateDeepLearningLab(DEFAULT_NEURAL_INPUTS),
    [],
  );

  const [viewMode, setViewMode] = useState<'topology' | 'screenshot'>('topology');
  const [pulseLayer, setPulseLayer] = useState<number>(0);
  const [playing, setPlaying] = useState(false);

  const canPulse = playing && canRunTimer && !isFilteredOut && viewMode === 'topology';

  useEffect(() => {
    if (!canPulse) return;
    const id = window.setInterval(() => {
      setPulseLayer((prev) => (prev + 1) % 4);
    }, 340);
    return () => window.clearInterval(id);
  }, [canPulse]);

  const layers = snapshot.topology.layers;
  const previewEdges = useMemo(
    () => selectStratifiedPreviewEdges(snapshot.highlightedEdges, layers.length - 1, 16),
    [snapshot.highlightedEdges, layers.length],
  );

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-2.5 rounded-sm border border-border bg-bg/75 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-signal">
          <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>8 → 14 → 18 → 14 → 4 · 58 Neurons · 672 Weights · 50 Biases · 722 Params</span>
        </div>

        <div className="flex items-center gap-1.5">
          {viewMode === 'topology' && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={playing}
              className="inline-flex min-h-[28px] items-center gap-1 rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {playing ? (
                <>
                  <Pause className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Pulse</span>
                </>
              )}
            </button>
          )}
          {coverImage && (
            <button
              type="button"
              onClick={() =>
                setViewMode((prev) =>
                  prev === 'topology' ? 'screenshot' : 'topology',
                )
              }
              className={cn(
                'inline-flex min-h-[28px] items-center gap-1 rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
                viewMode === 'screenshot'
                  ? 'border-signal bg-surface-elevated text-signal'
                  : 'border-border bg-surface text-text-secondary hover:border-border-strong',
              )}
            >
              <ImageIcon className="h-2.5 w-2.5" aria-hidden="true" />
              <span>{viewMode === 'screenshot' ? 'Topology SVG' : 'App Capture'}</span>
            </button>
          )}
        </div>
      </div>

      {viewMode === 'screenshot' && coverImage ? (
        <div className="overflow-hidden rounded-sm border border-border bg-surface">
          <SafeResponsiveImage
            src={coverImage}
            alt={coverAlt || 'Neural Engine application capture'}
            sizes="(max-width: 1024px) 100vw, 680px"
            className={`w-full object-cover ${compact ? 'aspect-[16/9]' : 'max-h-[340px]'}`}
          />
        </div>
      ) : (
        <svg
          viewBox="0 0 600 210"
          role="img"
          aria-label="Neural Engine 5-layer topology (8, 14, 18, 14, 4) with stratified forward-pass activations across all layer transitions"
          className="h-auto w-full"
        >
          {/* Stratified representative pathways connecting true local neuron positions across all 4 transitions */}
          {previewEdges.map((edge) => {
            const x1 = LAYER_XS[edge.sourceLayer];
            const x2 = LAYER_XS[edge.sourceLayer + 1];
            const c1 = layers[edge.sourceLayer] ?? 8;
            const c2 = layers[edge.sourceLayer + 1] ?? 14;
            const y1 = getPreviewNeuronY(edge.sourceLocalIndex, c1);
            const y2 = getPreviewNeuronY(edge.targetLocalIndex, c2);
            const isWaveEdge = playing && edge.sourceLayer === pulseLayer;

            return (
              <line
                key={edge.id}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={
                  isWaveEdge
                    ? 'var(--color-signal)'
                    : edge.isNegative
                      ? 'var(--color-violet)'
                      : 'var(--color-border-strong)'
                }
                strokeWidth={isWaveEdge ? 1.45 : 0.72}
                opacity={isWaveEdge ? 0.92 : 0.34 + edge.intensity * 0.28}
              />
            );
          })}

          {/* All 58 neurons positioned accurately per layer */}
          {layers.map((count, layerIdx) => {
            const cx = LAYER_XS[layerIdx];
            const isActiveWave =
              playing && (layerIdx === pulseLayer || layerIdx === pulseLayer + 1);
            const color =
              layerIdx === 0
                ? 'var(--color-signal)'
                : layerIdx === layers.length - 1
                  ? 'var(--color-violet)'
                  : 'var(--color-accent)';

            return (
              <g key={`layer-${layerIdx}`}>
                {Array.from({ length: count }).map((_, nIdx) => {
                  const cy = getPreviewNeuronY(nIdx, count);
                  return (
                    <circle
                      key={`${layerIdx}-${nIdx}`}
                      cx={cx}
                      cy={cy}
                      r={isActiveWave ? 4.0 : count === 18 ? 2.6 : 3.2}
                      fill={isActiveWave ? 'var(--color-signal)' : color}
                      opacity={0.92}
                    />
                  );
                })}
                <text
                  x={cx}
                  y={198}
                  textAnchor="middle"
                  fill="var(--color-text-muted)"
                  fontSize="9"
                  style={{ fontFamily: 'var(--font-space-mono), monospace' }}
                >
                  L{layerIdx} ({count})
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
