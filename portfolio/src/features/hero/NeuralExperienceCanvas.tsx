'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/Button';
import { TechnicalLabel } from '@/components/ui/TechnicalLabel';
import type { NeuralExperienceProps } from '@neural-engine/components/NeuralExperience';

const LazyNeuralExperience = dynamic<NeuralExperienceProps>(
  () =>
    import('@neural-engine/components/NeuralExperience').then(
      (mod) => mod.NeuralExperience,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex h-full w-full items-center justify-center text-xs font-mono text-text-muted"
        aria-hidden="true"
      />
    ),
  },
);

export interface NeuralExperienceCanvasProps {
  className?: string;
  height?: string | number;
  autoTour?: boolean;
  showHud?: boolean;
  seamless?: boolean;
  showZoomControl?: boolean;
  connectionMode?: 'significant' | 'full' | 'active';
}

export function NeuralExperienceCanvas({
  className = '',
  height = '100%',
  autoTour = false,
  showHud = true,
  seamless = false,
  showZoomControl = true,
  connectionMode = 'significant',
}: NeuralExperienceCanvasProps) {
  const { theme } = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [zoomUnlocked, setZoomUnlocked] = useState(false);
  const [readyToMount, setReadyToMount] = useState(false);

  // Defer WebGL scene initialization past first paint so typography & layout settle with zero blocking
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const raf = window.requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        if (!cancelled) setReadyToMount(true);
      }, 30);
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  // Prevent canvas wheel zoom from trapping ordinary page scrolling unless unlocked
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const handleWheelCapture = (event: WheelEvent) => {
      if (!zoomUnlocked || seamless) {
        event.stopPropagation();
      }
    };

    el.addEventListener('wheel', handleWheelCapture, {
      capture: true,
      passive: true,
    });
    return () => {
      el.removeEventListener('wheel', handleWheelCapture, { capture: true });
    };
  }, [zoomUnlocked, seamless]);

  return (
    <div
      ref={wrapperRef}
      style={{ height, touchAction: 'pan-y' }}
      className={`relative w-full overflow-hidden ${
        seamless
          ? 'bg-transparent'
          : 'rounded-sm border border-border bg-surface'
      } ${className}`.trim()}
    >
      {readyToMount ? (
        <LazyNeuralExperience
          theme={theme}
          quality="auto"
          cameraPreset="cinematic"
          connectionMode={connectionMode}
          autoPropagate
          autoTour={autoTour}
          interactive
          showBackground={!seamless}
          showHud={showHud}
          width="100%"
          height="100%"
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-wider text-text-muted"
          aria-hidden="true"
        >
          Initializing interactive 3D stage...
        </div>
      )}

      {showZoomControl && !seamless && (
        <div className="pointer-events-auto absolute bottom-3 right-3 z-20 flex items-center gap-2">
          <TechnicalLabel className="hidden sm:inline-flex">
            {zoomUnlocked ? '3D Zoom Active' : 'Page Scroll Safe'}
          </TechnicalLabel>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setZoomUnlocked((prev) => !prev)}
            aria-pressed={zoomUnlocked}
          >
            {zoomUnlocked ? 'Lock Page Scroll' : 'Unlock 3D Zoom'}
          </Button>
        </div>
      )}
    </div>
  );
}
