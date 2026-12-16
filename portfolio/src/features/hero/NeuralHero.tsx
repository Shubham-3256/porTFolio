'use client';

import dynamic from 'next/dynamic';
import {
  type MutableRefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { RotateCcw } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { NeuralFallbackDiagram } from './NeuralFallbackDiagram';
import type { PortfolioNeuralStageProps } from './PortfolioNeuralStage';

const LazyPortfolioNeuralStage = dynamic<PortfolioNeuralStageProps>(
  () =>
    import('./PortfolioNeuralStage').then((mod) => mod.PortfolioNeuralStage),
  {
    ssr: false,
  },
);

export type NeuralHeroStatus = 'initializing' | 'ready' | 'fallback';

interface NeuralHeroProps {
  className?: string;
  pointerRef?: MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef?: MutableRefObject<number>;
  isInView?: boolean;
  isFinePointer?: boolean;
  reducedMotion?: boolean;
  onActiveNeuronChange?: (label: string | null) => void;
  onStatusChange?: (status: NeuralHeroStatus) => void;
}

export function NeuralHero({
  className = '',
  pointerRef: externalPointerRef,
  scrollProgressRef: externalScrollRef,
  isInView = true,
  isFinePointer = true,
  reducedMotion = false,
  onActiveNeuronChange,
  onStatusChange,
}: NeuralHeroProps) {
  const { theme } = useTheme();
  const fallbackPointerRef = useRef({ x: 0, y: 0 });
  const fallbackScrollRef = useRef(0);
  const pointerRef = externalPointerRef ?? fallbackPointerRef;
  const scrollProgressRef = externalScrollRef ?? fallbackScrollRef;

  // Defers mounting WebGL until after initial paint without creating a redundant probe context
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [webglReady, setWebglReady] = useState(false);
  const [hasOrbited, setHasOrbited] = useState(false);
  const [resetToken, setResetToken] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const hasInterface = typeof window.WebGLRenderingContext !== 'undefined';
    if (!hasInterface) {
      setWebglSupported(false);
      return undefined;
    }

    let cancelled = false;
    let rafId = 0;
    let timerId = 0;

    // Schedule WebGL initialization slightly after first paint so FCP/LCP stay unblocked
    rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const idleWin = window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof idleWin.requestIdleCallback === 'function') {
        timerId = idleWin.requestIdleCallback(
          () => {
            if (!cancelled) setWebglSupported(true);
          },
          { timeout: 120 },
        );
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) setWebglSupported(true);
        }, 40);
      }
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      const idleWin = window as unknown as {
        cancelIdleCallback?: (id: number) => void;
      };
      if (timerId) {
        if (typeof idleWin.cancelIdleCallback === 'function') {
          idleWin.cancelIdleCallback(timerId);
        } else {
          window.clearTimeout(timerId);
        }
      }
    };
  }, []);

  const status: NeuralHeroStatus =
    webglSupported === false
      ? 'fallback'
      : webglReady
        ? 'ready'
        : 'initializing';

  useEffect(() => {
    onStatusChange?.(status);
  }, [status, onStatusChange]);

  const handleFirstFrame = useCallback(() => {
    setWebglReady(true);
  }, []);

  const handleWebGLUnavailable = useCallback(() => {
    setWebglSupported(false);
    setWebglReady(false);
  }, []);

  const handleResetView = useCallback(() => {
    setResetToken((prev) => prev + 1);
    setHasOrbited(false);
  }, []);

  return (
    <div
      data-neural-status={status}
      style={{ touchAction: 'pan-y' }}
      className={`relative w-full select-none overflow-hidden ${className}`.trim()}
    >
      {/* Static fallback renders only when JavaScript is disabled */}
      <noscript>
        <div className="pointer-events-none absolute inset-0">
          <NeuralFallbackDiagram theme={theme} />
        </div>
      </noscript>

      {/* Static fallback renders in JS only if WebGL is unavailable or context is lost */}
      {webglSupported === false && (
        <div className="pointer-events-none absolute inset-0">
          <NeuralFallbackDiagram theme={theme} showNotice />
        </div>
      )}

      {/* Single Three.js WebGL stage mounts lazily with 1 single WebGL context */}
      {webglSupported === true && (
        <div
          className={`absolute inset-0 transition-opacity ${
            reducedMotion ? 'duration-0' : 'duration-500'
          } ${webglReady ? 'opacity-100' : 'opacity-0'}`}
        >
          <LazyPortfolioNeuralStage
            theme={theme}
            connectionMode="significant"
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
            isInView={isInView}
            isFinePointer={isFinePointer}
            reducedMotion={reducedMotion}
            onFirstFrame={handleFirstFrame}
            onWebGLUnavailable={handleWebGLUnavailable}
            onHoverNeuronChange={onActiveNeuronChange}
            onManualOrbitChange={setHasOrbited}
            resetToken={resetToken}
          />
        </div>
      )}

      {hasOrbited && status === 'ready' && isFinePointer && !reducedMotion && (
        <button
          type="button"
          onClick={handleResetView}
          className="pointer-events-auto absolute bottom-14 right-5 z-20 inline-flex items-center gap-1.5 rounded-sm border border-border bg-bg/90 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-accent hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:bottom-16 lg:right-8"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Reset Camera</span>
        </button>
      )}
    </div>
  );
}
