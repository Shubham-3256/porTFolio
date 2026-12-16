import { useMemo } from 'react';
import { MODEL_CONFIG } from '@neural-engine/config/model.config';
import { NETWORK_CONFIG } from '@neural-engine/config/network.config';
import { runForwardPass } from '@neural-engine/engine/model/forwardPropagation';
import { createNeuralModel } from '@neural-engine/engine/model/neuralModel';
import { buildNetworkTopology } from '@neural-engine/engine/topology';
import type { ThemeMode } from '@/config/theme.config';

interface NeuralFallbackDiagramProps {
  theme: ThemeMode;
  className?: string;
  showNotice?: boolean;
  noticeText?: string;
}

const LAYER_COLORS: Record<ThemeMode, readonly string[]> = {
  dark: ['#22D3EE', '#3B82F6', '#6366F1', '#A78BFA', '#E2E8F0'],
  light: ['#0891B2', '#2563EB', '#4F46E5', '#7C3AED', '#0F172A'],
};

/**
 * Deterministic 2D oblique projection of the authentic 8-14-18-14-4 topology.
 * Serves both as zero-latency SSR/loading poster and accessible WebGL fallback.
 */
export function NeuralFallbackDiagram({
  theme,
  className = '',
  showNotice = false,
  noticeText = 'Static Architecture View · WebGL Fallback',
}: NeuralFallbackDiagramProps) {
  const projection = useMemo(() => {
    const topology = buildNetworkTopology(NETWORK_CONFIG);
    const model = createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed);
    const trace = runForwardPass(model, MODEL_CONFIG.defaultInput, topology);

    const viewW = 920;
    const viewH = 540;
    const cx = viewW * 0.52;
    const cy = viewH * 0.5;
    const scaleX = 52;
    const scaleY = 58;
    const skewX = 11.5;
    const skewY = -6.5;

    const projectedNeurons = topology.neurons.map((neuron, index) => {
      const [nx, ny, nz] = neuron.position;
      const sx = cx + nx * scaleX + nz * skewX;
      const sy = cy - ny * scaleY + nz * skewY;
      const intensity = trace.neuronTraces[index]?.visualIntensity ?? 0.35;
      const depthNorm = Math.max(0, Math.min(1, (nz + 3.2) / 6.4));

      return {
        id: neuron.id,
        layerIndex: neuron.layerIndex,
        x: Number(sx.toFixed(2)),
        y: Number(sy.toFixed(2)),
        radius:
          (neuron.layerIndex === topology.layers.length - 1 ? 5.6 : 3.9) *
          (0.86 + depthNorm * 0.28),
        intensity,
      };
    });

    const significantEdges: {
      id: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      strength: number;
      isNegative: boolean;
    }[] = [];

    for (let i = 0; i < topology.connections.length; i++) {
      const conn = topology.connections[i];
      const cTrace = trace.connectionTraces[i];
      const strength = cTrace?.visualIntensity ?? 0;
      if (strength < 0.35) continue;

      const src = projectedNeurons[conn.sourceIndex];
      const dst = projectedNeurons[conn.targetIndex];
      if (!src || !dst) continue;

      significantEdges.push({
        id: conn.id,
        x1: src.x,
        y1: src.y,
        x2: dst.x,
        y2: dst.y,
        strength,
        isNegative: (cTrace?.weightedContribution ?? 0) < 0,
      });
    }

    return {
      viewW,
      viewH,
      neurons: projectedNeurons,
      edges: significantEdges,
    };
  }, []);

  const palette = LAYER_COLORS[theme];
  const posEdgeColor = theme === 'dark' ? '#38BDF8' : '#0284C7';
  const negEdgeColor = theme === 'dark' ? '#8B5CF6' : '#6D28D9';
  const baseEdgeFactor = theme === 'dark' ? 0.34 : 0.42;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center ${className}`.trim()}
    >
      <svg
        role="img"
        aria-label="Architectural diagram of the 5-layer neural network (8 to 14 to 18 to 14 to 4)"
        viewBox={`0 0 ${projection.viewW} ${projection.viewH}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full select-none"
      >
        <g>
          {projection.edges.map((edge) => (
            <line
              key={edge.id}
              x1={edge.x1}
              y1={edge.y1}
              x2={edge.x2}
              y2={edge.y2}
              stroke={edge.isNegative ? negEdgeColor : posEdgeColor}
              strokeWidth={edge.strength > 0.68 ? 1.15 : 0.75}
              strokeOpacity={Number(
                ((0.16 + edge.strength * 0.55) * baseEdgeFactor).toFixed(3),
              )}
            />
          ))}
        </g>

        <g>
          {projection.neurons.map((node) => {
            const color = palette[node.layerIndex % palette.length];
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.radius * 2.15}
                  fill={color}
                  fillOpacity={theme === 'dark' ? 0.14 : 0.08}
                />
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.radius}
                  fill={color}
                  fillOpacity={theme === 'dark' ? 0.92 : 0.88}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {showNotice && (
        <div className="pointer-events-none absolute right-3 top-2 z-20 rounded-sm border border-border bg-bg/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-text-muted lg:top-auto lg:bottom-14 lg:right-8">
          {noticeText}
        </div>
      )}
    </div>
  );
}
