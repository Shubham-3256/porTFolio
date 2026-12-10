'use client';

import { useEffect, useState } from 'react';
import { Laptop, Pause, Play, Smartphone, Wifi } from 'lucide-react';
import { useExperimentActive } from '@/components/disciplines/useExperimentActive';

interface FileTransferPreviewProps {
  coverImage?: string;
  coverAlt?: string;
  isFilteredOut?: boolean;
}

export function FileTransferPreview({
  coverImage,
  coverAlt,
  isFilteredOut = false,
}: FileTransferPreviewProps) {
  const { containerRef, canRunTimer } = useExperimentActive();
  const [packetTick, setPacketTick] = useState(0);
  const [simulating, setSimulating] = useState(false);

  const canAdvance = simulating && canRunTimer && !isFilteredOut;

  useEffect(() => {
    if (!canAdvance) return;
    const id = window.setInterval(() => {
      setPacketTick((t) => (t + 1) % 6);
    }, 340);
    return () => window.clearInterval(id);
  }, [canAdvance]);

  if (coverImage) {
    return (
      <div className="overflow-hidden rounded-sm border border-border bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverImage}
          alt={coverAlt || 'FastDrop application interface'}
          className="aspect-[16/9] w-full object-cover"
        />
      </div>
    );
  }

  const packetX = 128 + (packetTick / 5) * 184;

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-2.5 rounded-sm border border-border bg-bg/75 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-violet">
          <Wifi className="h-3 w-3" aria-hidden="true" />
          <span>Simulated Conceptual LAN Flow · No Live Transfer</span>
        </span>

        <button
          type="button"
          onClick={() => setSimulating((s) => !s)}
          aria-pressed={simulating}
          className="inline-flex min-h-[28px] items-center gap-1 rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {simulating ? (
            <>
              <Pause className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Animate Flow</span>
            </>
          )}
        </button>
      </div>

      <svg
        viewBox="0 0 440 120"
        role="img"
        aria-label="Conceptual direct peer-to-peer LAN file stream diagram from desktop peer to mobile peer over QUIC or HTTPS/TCP"
        className="h-auto w-full rounded-sm border border-border bg-surface/50"
      >
        <line
          x1={118}
          y1={56}
          x2={322}
          y2={56}
          stroke="var(--color-border-strong)"
          strokeDasharray="4 4"
          strokeWidth={1.5}
        />

        {/* Sender Peer */}
        <rect
          x={22}
          y={26}
          width={96}
          height={60}
          rx={3}
          fill="var(--color-surface-elevated)"
          stroke="var(--color-signal)"
          strokeWidth={1.2}
        />
        <text
          x={70}
          y={52}
          textAnchor="middle"
          fill="var(--color-text-primary)"
          fontSize="10.5"
          fontWeight="600"
          style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
        >
          Sender Peer
        </text>
        <text
          x={70}
          y={68}
          textAnchor="middle"
          fill="var(--color-text-muted)"
          fontSize="8.5"
          style={{ fontFamily: 'var(--font-space-mono), monospace' }}
        >
          Rust · Tauri
        </text>

        {/* Transport Label */}
        <text
          x={220}
          y={38}
          textAnchor="middle"
          fill="var(--color-text-muted)"
          fontSize="8.5"
          style={{ fontFamily: 'var(--font-space-mono), monospace' }}
        >
          LAN P2P · QUIC / HTTPS-TCP
        </text>

        {/* Conceptual Packet Dots */}
        <circle
          cx={packetX}
          cy={56}
          r={5}
          fill={simulating ? 'var(--color-signal)' : 'var(--color-accent)'}
        />

        {/* Receiver Peer */}
        <rect
          x={322}
          y={26}
          width={96}
          height={60}
          rx={3}
          fill="var(--color-surface-elevated)"
          stroke="var(--color-accent)"
          strokeWidth={1.2}
        />
        <text
          x={370}
          y={52}
          textAnchor="middle"
          fill="var(--color-text-primary)"
          fontSize="10.5"
          fontWeight="600"
          style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
        >
          Receiver Peer
        </text>
        <text
          x={370}
          y={68}
          textAnchor="middle"
          fill="var(--color-text-muted)"
          fontSize="8.5"
          style={{ fontFamily: 'var(--font-space-mono), monospace' }}
        >
          Win · Android
        </text>
      </svg>

      <div className="flex items-center justify-between font-mono text-[10px] text-text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Laptop className="h-3 w-3 text-signal" aria-hidden="true" />
          <span>Offline Local Discovery</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Smartphone className="h-3 w-3 text-accent" aria-hidden="true" />
          <span>Packet Step {(packetTick % 6) + 1}/6</span>
        </span>
      </div>
    </div>
  );
}
