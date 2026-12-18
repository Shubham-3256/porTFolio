'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import type { GitHubRepository } from '@/lib/github/types';

type VisualKind = 'fastdrop' | 'multi-agent' | 'ecotrack' | 'uav' | 'neural' | 'blueprint';

function resolveVisualKind(repo: GitHubRepository): VisualKind {
  const haystack = `${repo.name} ${repo.description ?? ''} ${repo.language ?? ''}`.toLowerCase();
  if (haystack.includes('fastdrop') || haystack.includes('transfer') || haystack.includes('webrtc')) {
    return 'fastdrop';
  }
  if (haystack.includes('agent') || haystack.includes('analyst') || haystack.includes('langgraph')) {
    return 'multi-agent';
  }
  if (haystack.includes('ecotrack') || haystack.includes('aqi') || haystack.includes('emission') || haystack.includes('weather')) {
    return 'ecotrack';
  }
  if (haystack.includes('uav') || haystack.includes('acoustic') || haystack.includes('trajectory') || haystack.includes('kalman')) {
    return 'uav';
  }
  if (haystack.includes('neural') || haystack.includes('network') || haystack.includes('deep')) {
    return 'neural';
  }
  return 'blueprint';
}

interface ProjectVisualPreviewProps {
  repository: GitHubRepository;
  index: number;
}

export function ProjectVisualPreview({ repository, index }: ProjectVisualPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const kind = resolveVisualKind(repository);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    const svg = svgRef.current;
    if (!el || !svg || reducedMotion) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      svg.style.transform = `translate3d(${(nx * 10).toFixed(1)}px, ${(ny * 8).toFixed(1)}px, 0) scale(1.02)`;
    };
    const onLeave = () => {
      svg.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [reducedMotion]);

  const animate = inView && !reducedMotion;

  return (
    <div
      ref={containerRef}
      className="group relative aspect-[16/10] w-full overflow-hidden border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)]"
    >
      {/* Architectural coordinate grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--vi-outline-variant) 1px, transparent 1px), linear-gradient(to bottom, var(--vi-outline-variant) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <svg
        ref={svgRef}
        viewBox="0 0 640 400"
        role="img"
        aria-label={`${repository.name} architectural system visualization`}
        className="relative z-10 h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      >
        {kind === 'fastdrop' && <FastDropSchematic animate={animate} />}
        {kind === 'multi-agent' && <MultiAgentSchematic animate={animate} />}
        {kind === 'ecotrack' && <EcoTrackSchematic animate={animate} />}
        {kind === 'uav' && <UavTrajectorySchematic animate={animate} />}
        {kind === 'neural' && <NeuralBlockSchematic animate={animate} />}
        {kind === 'blueprint' && (
          <GenericRepoBlueprint repository={repository} animate={animate} />
        )}
      </svg>

      {/* Top-left index stamp */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface)]/95 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vi-ink)] tabular-nums">
        SYS // {String(index + 1).padStart(2, '0')} · {repository.language || 'SOURCE'}
      </div>

      {/* Bottom-right live indicator */}
      <div className="pointer-events-none absolute bottom-3 right-3 z-20 flex items-center gap-2 border border-[var(--vi-outline-variant)] bg-[var(--vi-surface)]/95 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--vi-ink-variant)] tabular-nums">
        <span
          className={cn(
            'inline-block h-1.5 w-1.5 bg-[var(--vi-accent-graphic,#0009F2)]',
            animate && 'animate-pulse',
          )}
        />
        <span>{repository.stargazersCount} ★ · {repository.forksCount} FORKS</span>
      </div>
    </div>
  );
}

function FastDropSchematic({ animate }: { animate: boolean }) {
  return (
    <g>
      {/* Peer nodes */}
      <rect x="76" y="130" width="116" height="140" fill="var(--vi-surface)" stroke="var(--vi-ink)" strokeWidth="1.5" />
      <text x="134" y="195" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontFamily="monospace">PEER_A</text>
      <text x="134" y="216" textAnchor="middle" fill="var(--vi-ink-variant)" fontSize="10" fontFamily="monospace">CHUNKER</text>

      <rect x="448" y="130" width="116" height="140" fill="var(--vi-surface)" stroke="var(--vi-ink)" strokeWidth="1.5" />
      <text x="506" y="195" textAnchor="middle" fill="var(--vi-ink)" fontSize="13" fontFamily="monospace">PEER_B</text>
      <text x="506" y="216" textAnchor="middle" fill="var(--vi-ink-variant)" fontSize="10" fontFamily="monospace">VERIFIER</text>

      {/* Deterministic transfer lanes */}
      {[155, 185, 215, 245].map((y, idx) => (
        <g key={y}>
          <line x1="192" y1={y} x2="448" y2={y} stroke="var(--vi-outline-variant)" strokeWidth="1.5" strokeDasharray="6 4" />
          <rect
            x={220 + idx * 42}
            y={y - 7}
            width="28"
            height="14"
            fill="var(--vi-accent-graphic, #0009F2)"
            opacity={0.75 + idx * 0.06}
          >
            {animate && (
              <animate
                attributeName="x"
                values="196;416;196"
                dur={`${2.4 + idx * 0.35}s`}
                repeatCount="indefinite"
              />
            )}
          </rect>
        </g>
      ))}
    </g>
  );
}

function MultiAgentSchematic({ animate }: { animate: boolean }) {
  return (
    <g>
      {/* Edges */}
      <path d="M160 200 L280 120 L420 120 L510 200" fill="none" stroke="var(--vi-accent-graphic, #0009F2)" strokeWidth="2" />
      <path d="M160 200 L280 280 L420 280 L510 200" fill="none" stroke="var(--vi-outline-variant)" strokeWidth="1.5" />
      <line x1="280" y1="120" x2="280" y2="280" stroke="var(--vi-outline-variant)" strokeWidth="1.5" strokeDasharray="4 4" />
      <line x1="420" y1="120" x2="420" y2="280" stroke="var(--vi-accent-graphic, #0009F2)" strokeWidth="1.5" />

      {/* Nodes */}
      {[
        { x: 96, y: 174, label: 'INGEST', active: false },
        { x: 236, y: 94, label: 'RETRIEVE', active: true },
        { x: 236, y: 254, label: 'QUANT', active: false },
        { x: 376, y: 94, label: 'VERIFY', active: true },
        { x: 376, y: 254, label: 'CRITIC', active: false },
        { x: 468, y: 174, label: 'SYNTH', active: true },
      ].map((n, i) => (
        <g key={n.label}>
          <rect
            x={n.x}
            y={n.y}
            width="88"
            height="52"
            fill={n.active ? 'var(--vi-brand, #0009F2)' : 'var(--vi-surface)'}
            stroke={n.active ? 'var(--vi-accent-graphic, #0009F2)' : 'var(--vi-ink)'}
            strokeWidth="1.5"
          />
          <text
            x={n.x + 44}
            y={n.y + 30}
            textAnchor="middle"
            fill={n.active ? '#FFFFFF' : 'var(--vi-ink)'}
            fontSize="11"
            fontFamily="monospace"
          >
            {n.label}
          </text>
          {animate && n.active && (
            <rect x={n.x - 4} y={n.y - 4} width="96" height="60" fill="none" stroke="var(--vi-accent-graphic, #0009F2)" strokeWidth="1">
              <animate attributeName="opacity" values="0.9;0.1;0.9" dur={`${2 + i * 0.3}s`} repeatCount="indefinite" />
            </rect>
          )}
        </g>
      ))}
    </g>
  );
}

function EcoTrackSchematic({ animate }: { animate: boolean }) {
  return (
    <g>
      {/* Stepped contour bars */}
      {[90, 140, 190, 240, 290, 340, 390, 440, 490].map((x, i) => {
        const h = [90, 130, 110, 175, 210, 155, 195, 120, 145][i] ?? 120;
        const isSpike = i === 4 || i === 6;
        return (
          <rect
            key={x}
            x={x}
            y={310 - h}
            width="32"
            height={h}
            fill={isSpike ? 'var(--vi-accent-graphic, #0009F2)' : 'var(--vi-surface)'}
            stroke={isSpike ? 'var(--vi-accent-graphic, #0009F2)' : 'var(--vi-outline-variant)'}
            strokeWidth="1.5"
            opacity={isSpike ? 0.85 : 1}
          />
        );
      })}
      {/* Telemetry threshold line */}
      <line x1="70" y1="150" x2="570" y2="150" stroke="var(--vi-ink)" strokeWidth="1" strokeDasharray="5 5" />
      {/* Signal trace */}
      <polyline
        points="106,220 156,180 206,200 256,135 306,100 356,155 406,115 456,190 506,165"
        fill="none"
        stroke="var(--vi-accent-graphic, #0009F2)"
        strokeWidth="2.5"
      />
      <circle cx="306" cy="100" r="6" fill="var(--vi-accent-graphic, #0009F2)">
        {animate && <animate attributeName="r" values="5;9;5" dur="2.2s" repeatCount="indefinite" />}
      </circle>
    </g>
  );
}

function UavTrajectorySchematic({ animate }: { animate: boolean }) {
  return (
    <g>
      {/* Microphone array baseline */}
      {[120, 220, 320, 420, 520].map((x) => (
        <g key={x}>
          <rect x={x - 10} y="300" width="20" height="20" fill="var(--vi-surface)" stroke="var(--vi-ink)" strokeWidth="1.5" />
          <line x1={x} y1="300" x2="365" y2="130" stroke="var(--vi-outline-variant)" strokeWidth="1" strokeDasharray="3 4" />
        </g>
      ))}
      {/* Estimated Kalman trajectory */}
      <path
        d="M90 250 Q 220 110, 365 130 T 560 95"
        fill="none"
        stroke="var(--vi-accent-graphic, #0009F2)"
        strokeWidth="2.5"
      />
      {/* Ground truth dashed */}
      <path
        d="M90 255 Q 225 125, 365 142 T 560 105"
        fill="none"
        stroke="var(--vi-ink)"
        strokeWidth="1.25"
        strokeDasharray="6 4"
      />
      <rect x="357" y="122" width="16" height="16" fill="var(--vi-accent-graphic, #0009F2)">
        {animate && <animate attributeName="opacity" values="1;0.45;1" dur="1.8s" repeatCount="indefinite" />}
      </rect>
    </g>
  );
}

function NeuralBlockSchematic({ animate }: { animate: boolean }) {
  const layers = [
    { x: 100, count: 4 },
    { x: 205, count: 6 },
    { x: 310, count: 8 },
    { x: 415, count: 6 },
    { x: 520, count: 3 },
  ];
  return (
    <g>
      {layers.map((layer, li) =>
        Array.from({ length: layer.count }).map((_, ni) => {
          const y = 200 - (layer.count * 26) / 2 + ni * 26;
          const active = (li + ni) % 3 === 0;
          return (
            <rect
              key={`${li}-${ni}`}
              x={layer.x}
              y={y}
              width="24"
              height="18"
              fill={active ? 'var(--vi-accent-graphic, #0009F2)' : 'var(--vi-surface)'}
              stroke={active ? 'var(--vi-accent-graphic, #0009F2)' : 'var(--vi-outline-variant)'}
              strokeWidth="1.2"
              opacity={active ? 0.85 : 1}
            >
              {animate && active && (
                <animate attributeName="opacity" values="0.9;0.35;0.9" dur={`${1.8 + li * 0.25}s`} repeatCount="indefinite" />
              )}
            </rect>
          );
        }),
      )}
    </g>
  );
}

function GenericRepoBlueprint({
  repository,
  animate,
}: {
  repository: GitHubRepository;
  animate: boolean;
}) {
  return (
    <g>
      <rect x="84" y="76" width="472" height="248" fill="var(--vi-surface)" stroke="var(--vi-ink)" strokeWidth="1.5" />
      <line x1="84" y1="126" x2="556" y2="126" stroke="var(--vi-outline-variant)" strokeWidth="1" />
      <text x="108" y="106" fill="var(--vi-ink)" fontSize="14" fontFamily="monospace">
        {repository.name.toUpperCase()}
      </text>
      <rect x="108" y="152" width="190" height="140" fill="var(--vi-surface-low)" stroke="var(--vi-outline-variant)" strokeWidth="1" />
      <rect x="322" y="152" width="210" height="62" fill="var(--vi-brand, #0009F2)" opacity="0.95" />
      <text x="427" y="188" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="monospace">
        {(repository.language || 'REPOSITORY').toUpperCase()}
      </text>
      <rect x="322" y="230" width="210" height="62" fill="var(--vi-surface-low)" stroke="var(--vi-outline-variant)" strokeWidth="1" />
      <line x1="128" y1="185" x2="278" y2="185" stroke="var(--vi-accent-graphic, #0009F2)" strokeWidth="2" />
      <line x1="128" y1="215" x2="250" y2="215" stroke="var(--vi-ink)" strokeWidth="1.5" />
      <line x1="128" y1="245" x2="264" y2="245" stroke="var(--vi-outline-variant)" strokeWidth="1.5" />
      {animate && (
        <rect x="128" y="268" width="40" height="6" fill="var(--vi-accent-graphic, #0009F2)">
          <animate attributeName="width" values="40;140;40" dur="3s" repeatCount="indefinite" />
        </rect>
      )}
    </g>
  );
}
