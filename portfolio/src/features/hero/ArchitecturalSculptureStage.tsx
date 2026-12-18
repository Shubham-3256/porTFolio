'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { type MutableRefObject, useCallback, useEffect, useState } from 'react';
import { DirectionalImageReveal } from '@/components/motion';
import { ArchitecturalFrame } from '@/components/ui/brutalist';
import { useTheme } from '@/hooks/useTheme';
import type { ArchitecturalSculptureCanvasProps } from './ArchitecturalSculptureCanvas';

const LazyArchitecturalSculptureCanvas =
  dynamic<ArchitecturalSculptureCanvasProps>(
    () =>
      import('./ArchitecturalSculptureCanvas').then(
        (mod) => mod.ArchitecturalSculptureCanvas,
      ),
    { ssr: false },
  );

interface ArchitecturalSculptureStageProps {
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: MutableRefObject<number>;
  isInView: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
  heroReady?: boolean;
  className?: string;
}

/**
 * Renders the static local fallback image immediately for zero-shift LCP,
 * then defers mounting the interactive 5-block R3F sculpture after first paint.
 */
export function ArchitecturalSculptureStage({
  pointerRef,
  scrollProgressRef,
  isInView,
  isFinePointer,
  reducedMotion,
  heroReady = true,
  className,
}: ArchitecturalSculptureStageProps) {
  const { theme } = useTheme();
  const [mountWebGL, setMountWebGL] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncWidth = () => setIsMobileViewport(window.innerWidth < 1024);
    syncWidth();
    window.addEventListener('resize', syncWidth, { passive: true });
    return () => window.removeEventListener('resize', syncWidth);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncVisibility = () => setIsTabVisible(!document.hidden);
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) return undefined;
    if (typeof window.WebGLRenderingContext === 'undefined') return undefined;

    let cancelled = false;
    let rafId = 0;
    let timerId = 0;

    rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const idleWin = window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof idleWin.requestIdleCallback === 'function') {
        timerId = idleWin.requestIdleCallback(
          () => {
            if (!cancelled) setMountWebGL(true);
          },
          { timeout: 140 },
        );
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) setMountWebGL(true);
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
  }, [reducedMotion]);

  const handleFirstFrame = useCallback(() => {
    setWebglReady(true);
  }, []);

  const handleContextLost = useCallback(() => {
    setContextLost(true);
    setWebglReady(false);
  }, []);

  const showLiveCanvas = mountWebGL && !reducedMotion && !contextLost;

  return (
    <DirectionalImageReveal immediate delayMs={140} className={className}>
      <ArchitecturalFrame
        id="hero-sculpture-frame"
        className="h-full w-full"
        style={{ touchAction: 'pan-y' }}
      >
        <Image
          id="hero-sculpture-img"
          src="/images/hero-sculpture-fallback.jpg"
          alt="Modular architectural concrete and ceramic interlocking sculpture with subtle electric-blue seam light"
          fill
          priority
          sizes="(min-width: 1024px) 54vw, 100vw"
          className={`object-cover transition-opacity duration-300 ${
            webglReady && showLiveCanvas ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {showLiveCanvas && (
          <div
            className={`absolute inset-0 transition-opacity duration-300 ${
              webglReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <LazyArchitecturalSculptureCanvas
              theme={theme}
              pointerRef={pointerRef}
              scrollProgressRef={scrollProgressRef}
              isActive={isInView && isTabVisible}
              isFinePointer={isFinePointer}
              isMobile={isMobileViewport}
              reducedMotion={reducedMotion}
              heroReady={heroReady}
              onFirstFrame={handleFirstFrame}
              onContextLost={handleContextLost}
            />
          </div>
        )}
      </ArchitecturalFrame>
    </DirectionalImageReveal>
  );
}
