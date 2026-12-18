'use client';

import {
  type MutableRefObject,
  useEffect,
  useImperativeHandle,
  useRef,
  forwardRef,
} from 'react';
import { DecodeEngine } from './decodeEngine';
import { getMatrixColors, selectMatrixResolution } from './matrixConfig';
import {
  computePointerCellInfluence,
  createInitialPointer,
  stepPointerTelemetry,
} from './pointerInteraction';
import { applyScrollDispersion } from './scrollInfluence';
import type { GridDimensions, SymbolDefinition } from './types';

export interface CodeMatrixHandle {
  triggerNext: () => void;
  togglePause: () => boolean;
}

interface CodeMatrixProps {
  theme: 'light' | 'dark';
  scrollProgressRef: MutableRefObject<number>;
  isInView: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
  heroReady: boolean;
  onSymbolChange?: (symbol: SymbolDefinition) => void;
  onPauseChange?: (paused: boolean) => void;
}

export const CodeMatrix = forwardRef<CodeMatrixHandle, CodeMatrixProps>(
  function CodeMatrix(
    {
      theme,
      scrollProgressRef,
      isInView,
      isFinePointer,
      reducedMotion,
      heroReady,
      onSymbolChange,
      onPauseChange,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const dimsRef = useRef<GridDimensions>({ cols: 65, rows: 35 });
    const engineRef = useRef<DecodeEngine | null>(null);
    if (!engineRef.current) {
      engineRef.current = new DecodeEngine(dimsRef.current, false);
    }

    const pointerRef = useRef(createInitialPointer());
    const activeBufRef = useRef<Float32Array>(new Float32Array(65 * 35));
    const transBufRef = useRef<Float32Array>(new Float32Array(65 * 35));
    const lastScrollRef = useRef(0);
    const isDirtyRef = useRef(true);
    const isTabVisibleRef = useRef(true);
    const themeRef = useRef(theme);
    themeRef.current = theme;

    const lastAnnouncedIdRef = useRef<string>('');
    const rafIdRef = useRef<number>(0);

    const notifySymbolIfChanged = () => {
      const engine = engineRef.current;
      if (!engine || !onSymbolChange) return;
      const sym = engine.displaySymbol;
      if (sym.id !== lastAnnouncedIdRef.current) {
        lastAnnouncedIdRef.current = sym.id;
        onSymbolChange(sym);
      }
    };

    const drawFrame = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      const engine = engineRef.current;
      if (!canvas || !container || !engine) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const dims = dimsRef.current;
      const colors = getMatrixColors(themeRef.current);

      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, rect.width, rect.height);

      const total = dims.cols * dims.rows;
      if (activeBufRef.current.length !== total) {
        activeBufRef.current = new Float32Array(total);
        transBufRef.current = new Float32Array(total);
      }

      const activeBuf = activeBufRef.current;
      const transBuf = transBufRef.current;
      engine.sampleGrid(activeBuf, transBuf);

      const scrollP = reducedMotion ? 0 : scrollProgressRef.current;
      applyScrollDispersion(activeBuf, dims, scrollP);

      const pad = Math.min(rect.width, rect.height) * 0.06;
      const availW = Math.max(40, rect.width - pad * 2);
      const availH = Math.max(40, rect.height - pad * 2);

      const gapRatio = 0.28;
      const pitchX = availW / (dims.cols - gapRatio);
      const pitchY = availH / (dims.rows - gapRatio);
      const pitch = Math.floor(Math.min(pitchX, pitchY) * 10) / 10;
      const cellSize = Math.max(2, Math.floor(pitch * (1 - gapRatio)));
      const gap = Math.max(1, pitch - cellSize);
      const step = cellSize + gap;

      const gridW = dims.cols * step - gap;
      const gridH = dims.rows * step - gap;
      const originX = Math.floor((rect.width - gridW) / 2);
      const originY = Math.floor((rect.height - gridH) / 2);

      const pointer = pointerRef.current;
      const hasPointer = !reducedMotion && isFinePointer && pointer.strength > 0.01;

      // Batch inactive cells first for minimal state switches
      ctx.fillStyle = colors.inactive;
      for (let r = 0; r < dims.rows; r++) {
        const y = originY + r * step;
        for (let c = 0; c < dims.cols; c++) {
          const idx = r * dims.cols + c;
          const act = activeBuf[idx] ?? 0;
          const pInf = hasPointer
            ? computePointerCellInfluence(c, r, dims, pointer)
            : 0;
          if (act <= 0.02 && pInf <= 0.02) {
            ctx.fillRect(originX + c * step, y, cellSize, cellSize);
          }
        }
      }

      // Render active, transitional, and pointer-influenced cells
      for (let r = 0; r < dims.rows; r++) {
        const y = originY + r * step;
        for (let c = 0; c < dims.cols; c++) {
          const idx = r * dims.cols + c;
          const act = activeBuf[idx] ?? 0;
          const trans = transBuf[idx] ?? 0;
          const pInf = hasPointer
            ? computePointerCellInfluence(c, r, dims, pointer)
            : 0;

          if (act <= 0.02 && pInf <= 0.02) continue;

          const x = originX + c * step;
          // Draw base inactive slot under partial cells
          if (act < 0.98) {
            ctx.fillStyle = colors.inactive;
            ctx.fillRect(x, y, cellSize, cellSize);
          }

          if (act > 0.02) {
            ctx.globalAlpha = Math.max(0.08, Math.min(1, act));
            ctx.fillStyle = trans > 0.2 ? colors.transitional : colors.active;
            ctx.fillRect(x, y, cellSize, cellSize);
          }

          if (pInf > 0.02) {
            ctx.globalAlpha = Math.min(0.85, pInf);
            ctx.fillStyle = colors.pointerHighlight;
            ctx.fillRect(x, y, cellSize, cellSize);
          }

          ctx.globalAlpha = 1;
        }
      }
    };

    useImperativeHandle(
      ref,
      () => ({
        triggerNext: () => {
          if (reducedMotion || !engineRef.current) return;
          engineRef.current.triggerNext(true);
          notifySymbolIfChanged();
          isDirtyRef.current = true;
        },
        togglePause: () => {
          if (!engineRef.current) return false;
          const paused = engineRef.current.togglePause();
          onPauseChange?.(paused);
          isDirtyRef.current = true;
          return paused;
        },
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [reducedMotion],
    );

    // Sync heroReady / reducedMotion with engine lifecycle
    useEffect(() => {
      const engine = engineRef.current;
      if (!engine) return;
      if (reducedMotion) {
        engine.setStaticBrand();
        notifySymbolIfChanged();
        isDirtyRef.current = true;
        drawFrame();
        return;
      }
      if (heroReady && engine.phase === 'INITIALIZING') {
        engine.startInitialDecode();
        notifySymbolIfChanged();
        isDirtyRef.current = true;
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [heroReady, reducedMotion]);

    // Theme changes mark frame dirty immediately
    useEffect(() => {
      isDirtyRef.current = true;
      drawFrame();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [theme]);

    // ResizeObserver for crisp container-based grid resolution
    useEffect(() => {
      const el = containerRef.current;
      if (!el || typeof ResizeObserver === 'undefined') return;

      const syncSize = (width: number) => {
        const nextDims = selectMatrixResolution(width);
        if (
          nextDims.cols !== dimsRef.current.cols ||
          nextDims.rows !== dimsRef.current.rows
        ) {
          dimsRef.current = nextDims;
          engineRef.current?.setDimensions(nextDims);
        }
        isDirtyRef.current = true;
        drawFrame();
      };

      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) syncSize(entry.contentRect.width);
      });
      observer.observe(el);
      syncSize(el.getBoundingClientRect().width);
      return () => observer.disconnect();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Visibility listener to pause in background tabs
    useEffect(() => {
      const onVis = () => {
        isTabVisibleRef.current = !document.hidden;
        if (!document.hidden) isDirtyRef.current = true;
      };
      document.addEventListener('visibilitychange', onVis);
      return () => document.removeEventListener('visibilitychange', onVis);
    }, []);

    // Main delta-normalized animation loop with idle sleep
    useEffect(() => {
      if (reducedMotion) return undefined;

      let lastTime = performance.now();
      let active = true;

      const tick = (now: number) => {
        if (!active) return;
        const rawDeltaMs = now - lastTime;
        lastTime = now;
        const deltaMs = Math.min(50, Math.max(0, rawDeltaMs));

        const engine = engineRef.current;
        if (engine && isInView && isTabVisibleRef.current) {
          const phaseChanged = engine.step(deltaMs);
          if (phaseChanged) {
            notifySymbolIfChanged();
          }

          const pointerMoved = stepPointerTelemetry(
            pointerRef.current,
            deltaMs / 1000,
          );
          const scrollChanged =
            Math.abs(scrollProgressRef.current - lastScrollRef.current) > 0.002;
          if (scrollChanged) {
            lastScrollRef.current = scrollProgressRef.current;
          }

          if (
            engine.isAnimating() ||
            pointerMoved ||
            scrollChanged ||
            isDirtyRef.current
          ) {
            drawFrame();
            isDirtyRef.current = false;
          }
        }

        rafIdRef.current = window.requestAnimationFrame(tick);
      };

      rafIdRef.current = window.requestAnimationFrame(tick);
      return () => {
        active = false;
        if (rafIdRef.current) window.cancelAnimationFrame(rafIdRef.current);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isInView, reducedMotion]);

    const updatePointerFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (reducedMotion || !isFinePointer || e.pointerType !== 'mouse') return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.active = true;
      pointerRef.current.targetX = (e.clientX - rect.left) / rect.width;
      pointerRef.current.targetY = (e.clientY - rect.top) / rect.height;
      isDirtyRef.current = true;
    };

    return (
      <div
        ref={containerRef}
        data-testid="code-matrix-container"
        className="relative h-full w-full select-none overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          data-testid="code-matrix-canvas"
          role="img"
          aria-label="Interactive Code Matrix visualization decoding programming, computer science, and mathematical symbols"
          onPointerEnter={updatePointerFromEvent}
          onPointerMove={updatePointerFromEvent}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          onClick={() => {
            if (!reducedMotion && engineRef.current) {
              engineRef.current.triggerNext(true);
              notifySymbolIfChanged();
              isDirtyRef.current = true;
            }
          }}
          className="block h-full w-full cursor-pointer"
          style={{ touchAction: 'pan-y' }}
        />
      </div>
    );
  },
);
