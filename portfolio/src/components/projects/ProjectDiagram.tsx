import { isSafeHttpOrLocalAssetPath } from '@/lib/validation/contact';
import type { ProjectDiagramKey } from '@/types/portfolio';

interface ProjectDiagramProps {
  diagramKey: ProjectDiagramKey;
  title?: string;
  customDiagramUrl?: string;
}

interface DiagramSpec {
  readonly label: string;
  readonly nodes: readonly { x: number; label: string; sub: string; accent: string }[];
}

const DIAGRAM_SPECS: Record<
  Exclude<ProjectDiagramKey, 'neural-engine' | 'custom'>,
  DiagramSpec
> = {
  'uav-trajectory': {
    label: 'Conceptual Pipeline — Acoustic 3D Trajectory Estimation',
    nodes: [
      { x: 30, label: 'Mic Array', sub: 'Multichannel Audio', accent: 'var(--color-signal)' },
      { x: 205, label: 'Features', sub: 'Log-Spec · GCC-PHAT', accent: 'var(--color-accent)' },
      { x: 380, label: 'Backbone', sub: 'ResNet · LSTM · Attn', accent: 'var(--color-violet)' },
      { x: 555, label: 'Regression', sub: '3D Trajectory (x,y,z)', accent: 'var(--color-signal)' },
    ],
  },
  'multi-agent': {
    label: 'Conceptual Architecture — Multi-Agent Analyst',
    nodes: [
      { x: 30, label: 'FastAPI', sub: 'Request Gateway', accent: 'var(--color-signal)' },
      { x: 205, label: 'LangGraph', sub: 'State Orchestrator', accent: 'var(--color-accent)' },
      { x: 380, label: 'Agents', sub: 'Coordinated Nodes', accent: 'var(--color-violet)' },
      { x: 555, label: 'Docker', sub: 'Container Output', accent: 'var(--color-signal)' },
    ],
  },
  ecotrack: {
    label: 'Conceptual Pipeline — EcoTrack AI Forecasting',
    nodes: [
      { x: 30, label: 'Usage Data', sub: 'Energy Telemetry', accent: 'var(--color-signal)' },
      { x: 205, label: 'Prophet', sub: 'Seasonal Trend', accent: 'var(--color-accent)' },
      { x: 380, label: 'XGBoost', sub: 'Residual Forecast', accent: 'var(--color-violet)' },
      { x: 555, label: 'Flask / Next', sub: 'Analytics UI', accent: 'var(--color-signal)' },
    ],
  },
  aqi: {
    label: 'Conceptual Pipeline — AQI Prediction',
    nodes: [
      { x: 30, label: 'Pollutants', sub: 'Sensor Inputs', accent: 'var(--color-signal)' },
      { x: 205, label: 'Pandas/NumPy', sub: 'Cleaning & Scaling', accent: 'var(--color-accent)' },
      { x: 380, label: 'Scikit-learn', sub: 'Reg / Classification', accent: 'var(--color-violet)' },
      { x: 555, label: 'AQI Output', sub: 'Index & Category', accent: 'var(--color-signal)' },
    ],
  },
  fastdrop: {
    label: 'Conceptual Architecture — FastDrop Local Transfer',
    nodes: [
      { x: 30, label: 'React / Tauri', sub: 'Win & Android UI', accent: 'var(--color-signal)' },
      { x: 205, label: 'Rust Core', sub: 'Local Peer Discovery', accent: 'var(--color-accent)' },
      { x: 380, label: 'Transport', sub: 'QUIC / HTTPS-TCP', accent: 'var(--color-violet)' },
      { x: 555, label: 'LAN Peer', sub: 'Offline-First Sync', accent: 'var(--color-signal)' },
    ],
  },
};

export function ProjectDiagram({
  diagramKey,
  title,
  customDiagramUrl,
}: ProjectDiagramProps) {
  if (
    customDiagramUrl &&
    isSafeHttpOrLocalAssetPath(customDiagramUrl)
  ) {
    return (
      <figure className="overflow-hidden rounded-sm border border-border bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={customDiagramUrl}
          alt={title ?? 'Custom system architecture diagram'}
          className="h-auto w-full object-contain bg-bg p-3"
        />
        <figcaption className="border-t border-border px-4 py-2 font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
          {title ?? 'System Architecture Diagram'}
        </figcaption>
      </figure>
    );
  }

  if (diagramKey === 'neural-engine' || diagramKey === 'custom') {
    const layers = [
      { x: 75, count: 8, label: 'Input (8)', color: 'var(--color-signal)' },
      { x: 215, count: 14, label: 'Hidden I (14)', color: 'var(--color-accent)' },
      { x: 355, count: 18, label: 'Hidden II (18)', color: 'var(--color-accent)' },
      { x: 495, count: 14, label: 'Hidden III (14)', color: 'var(--color-violet)' },
      { x: 635, count: 4, label: 'Output (4)', color: 'var(--color-text-primary)' },
    ];

    return (
      <figure className="rounded-sm border border-border bg-surface p-4 sm:p-6">
        <figcaption className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-text-muted">
          <span>
            {title ?? 'Complete Topology (58 Neurons) · Schematic Connections — 8 → 14 → 18 → 14 → 4'}
          </span>
          <span className="text-signal">Forward (Cyan) · Backprop (Violet)</span>
        </figcaption>

        <svg
          viewBox="0 0 710 290"
          className="h-auto w-full"
          role="img"
          aria-label="5-layer neural network architecture showing all 58 neurons and schematic layer connections"
        >
          {/* Representative schematic connections between all adjacent layers */}
          {layers.slice(0, -1).map((src, idx) => {
            const dst = layers[idx + 1];
            const lines = [];
            for (let s = 0; s < src.count; s++) {
              const sy = 36 + ((s + 0.5) / src.count) * 195;
              for (let d = 0; d < dst.count; d++) {
                // Draw clean representative subset (672 full connections in live 3D engine)
                if ((s + d) % 3 !== 0) continue;
                const dy = 36 + ((d + 0.5) / dst.count) * 195;
                lines.push(
                  <line
                    key={`${idx}-${s}-${d}`}
                    x1={src.x}
                    y1={sy}
                    x2={dst.x}
                    y2={dy}
                    stroke="var(--color-border-strong)"
                    strokeWidth="0.55"
                    strokeOpacity="0.4"
                  />,
                );
              }
            }
            return lines;
          })}

          {/* Direction arrows */}
          <line
            x1="80"
            y1="18"
            x2="625"
            y2="18"
            stroke="var(--color-signal)"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x="355"
            y="12"
            textAnchor="middle"
            fill="var(--color-signal)"
            fontSize="9"
            fontFamily="var(--font-space-mono)"
          >
            FORWARD PROPAGATION (ReLU → Softmax)
          </text>

          <line
            x1="625"
            y1="248"
            x2="80"
            y2="248"
            stroke="var(--color-violet)"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x="355"
            y="262"
            textAnchor="middle"
            fill="var(--color-violet)"
            fontSize="9"
            fontFamily="var(--font-space-mono)"
          >
            BACKPROPAGATION GRADIENTS (Web Worker SGD)
          </text>

          {/* All 58 Neurons & Layer Labels */}
          {layers.map((layer) => (
            <g key={layer.label}>
              {Array.from({ length: layer.count }).map((_, nIdx) => {
                const cy = 36 + ((nIdx + 0.5) / layer.count) * 195;
                return (
                  <circle
                    key={nIdx}
                    cx={layer.x}
                    cy={cy}
                    r={layer.count === 4 ? 4.5 : layer.count === 18 ? 3.1 : 3.5}
                    fill={layer.color}
                  />
                );
              })}
              <text
                x={layer.x}
                y="281"
                textAnchor="middle"
                fill="var(--color-text-muted)"
                fontSize="9.5"
                fontFamily="var(--font-space-mono)"
              >
                {layer.label}
              </text>
            </g>
          ))}
        </svg>
      </figure>
    );
  }

  const spec = DIAGRAM_SPECS[diagramKey];

  return (
    <figure className="rounded-sm border border-border bg-surface p-4 sm:p-5">
      <figcaption className="mb-3 font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
        {title ?? spec.label}
      </figcaption>
      <svg
        viewBox="0 0 720 110"
        className="h-auto w-full"
        role="img"
        aria-label={spec.label}
      >
        {spec.nodes.slice(0, -1).map((node, idx) => (
          <line
            key={node.label}
            x1={node.x + 136}
            y1={55}
            x2={spec.nodes[idx + 1].x}
            y2={55}
            stroke="var(--color-border-strong)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        ))}
        {spec.nodes.map((node) => (
          <g key={node.label}>
            <rect
              x={node.x}
              y={20}
              width={136}
              height={70}
              rx={3}
              fill="var(--color-surface-elevated)"
              stroke={node.accent}
              strokeWidth="1.2"
            />
            <text
              x={node.x + 68}
              y={49}
              textAnchor="middle"
              fill="var(--color-text-primary)"
              fontSize="12"
              fontWeight="600"
              fontFamily="var(--font-space-grotesk)"
            >
              {node.label}
            </text>
            <text
              x={node.x + 68}
              y={69}
              textAnchor="middle"
              fill="var(--color-text-muted)"
              fontSize="9.5"
              fontFamily="var(--font-space-mono)"
            >
              {node.sub}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
