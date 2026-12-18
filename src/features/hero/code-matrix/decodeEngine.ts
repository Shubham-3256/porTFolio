import { getSymbolMask } from './bitmapGenerator';
import { MATRIX_TIMING } from './matrixConfig';
import { SYMBOL_REGISTRY } from './symbolRegistry';
import type { DecodePhase, GridDimensions, SymbolDefinition } from './types';

function hashCell(seed: number, index: number): number {
  let x = (seed ^ (index * 374761393)) >>> 0;
  x = ((x ^ (x >>> 13)) * 1274126177) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
}

export class DecodeEngine {
  phase: DecodePhase = 'INITIALIZING';
  currentIndex = 0;
  targetIndex = 0;
  phaseElapsedMs = 0;
  decodeDurationMs: number = MATRIX_TIMING.decodeMs;
  seed = 101;
  private pausedFromPhase: DecodePhase = 'HOLDING';
  private dims: GridDimensions;

  constructor(dims: GridDimensions, startImmediately = false) {
    this.dims = dims;
    if (startImmediately) {
      this.startInitialDecode();
    }
  }

  setDimensions(dims: GridDimensions): void {
    this.dims = dims;
  }

  get currentSymbol(): SymbolDefinition {
    return SYMBOL_REGISTRY[this.currentIndex] ?? SYMBOL_REGISTRY[0];
  }

  get targetSymbol(): SymbolDefinition {
    return SYMBOL_REGISTRY[this.targetIndex] ?? SYMBOL_REGISTRY[0];
  }

  get displaySymbol(): SymbolDefinition {
    if (this.phase === 'DECODING' || this.phase === 'SETTLING') {
      return this.targetSymbol;
    }
    return this.currentSymbol;
  }

  startInitialDecode(): void {
    this.currentIndex = 0;
    this.targetIndex = 0;
    this.phase = 'DECODING';
    this.phaseElapsedMs = 0;
    this.decodeDurationMs = MATRIX_TIMING.decodeMs;
    this.seed = 42;
  }

  setStaticBrand(): void {
    this.currentIndex = 0;
    this.targetIndex = 0;
    this.phase = 'HOLDING';
    this.phaseElapsedMs = 0;
  }

  togglePause(): boolean {
    if (this.phase === 'PAUSED') {
      this.phase = this.pausedFromPhase;
      return false;
    }
    this.pausedFromPhase =
      this.phase === 'INITIALIZING' ? 'HOLDING' : this.phase;
    this.phase = 'PAUSED';
    return true;
  }

  triggerNext(accelerated = true): void {
    const baseIdx =
      this.phase === 'DECODING' || this.phase === 'SETTLING'
        ? this.targetIndex
        : this.currentIndex;
    const nextIdx = (baseIdx + 1) % SYMBOL_REGISTRY.length;
    this.currentIndex = baseIdx;
    this.targetIndex = nextIdx;
    this.phase = 'DECODING';
    this.phaseElapsedMs = 0;
    this.decodeDurationMs = accelerated
      ? MATRIX_TIMING.acceleratedDecodeMs
      : MATRIX_TIMING.decodeMs;
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
  }

  step(deltaMs: number): boolean {
    if (this.phase === 'INITIALIZING' || this.phase === 'PAUSED') {
      return false;
    }

    const prevPhase = this.phase;
    this.phaseElapsedMs += deltaMs;

    if (this.phase === 'HOLDING' && this.phaseElapsedMs >= MATRIX_TIMING.holdMs) {
      this.phase = 'DECONSTRUCTING';
      this.phaseElapsedMs = 0;
      this.targetIndex = (this.currentIndex + 1) % SYMBOL_REGISTRY.length;
      this.seed = (this.seed + 7919) >>> 0;
    } else if (
      this.phase === 'DECONSTRUCTING' &&
      this.phaseElapsedMs >= MATRIX_TIMING.deconstructMs
    ) {
      this.phase = 'DECODING';
      this.phaseElapsedMs = 0;
      this.decodeDurationMs = MATRIX_TIMING.decodeMs;
    } else if (
      this.phase === 'DECODING' &&
      this.phaseElapsedMs >= this.decodeDurationMs
    ) {
      this.currentIndex = this.targetIndex;
      this.phase = 'SETTLING';
      this.phaseElapsedMs = 0;
    } else if (
      this.phase === 'SETTLING' &&
      this.phaseElapsedMs >= MATRIX_TIMING.settleMs
    ) {
      this.phase = 'HOLDING';
      this.phaseElapsedMs = 0;
    }

    return prevPhase !== this.phase;
  }

  isAnimating(): boolean {
    return (
      this.phase === 'DECONSTRUCTING' ||
      this.phase === 'DECODING' ||
      this.phase === 'SETTLING'
    );
  }

  /**
   * Computes deterministic per-cell activation [0..1] and transitional weight [0..1]
   * into caller-owned buffers without allocating memory.
   */
  sampleGrid(outActive: Float32Array, outTransition: Float32Array): void {
    const total = this.dims.cols * this.dims.rows;
    const curMask = getSymbolMask(this.currentSymbol, this.dims);
    const tgtMask = getSymbolMask(this.targetSymbol, this.dims);

    if (this.phase === 'INITIALIZING') {
      outActive.fill(0);
      outTransition.fill(0);
      return;
    }

    if (this.phase === 'HOLDING' || this.phase === 'PAUSED') {
      const mask =
        this.pausedFromPhase === 'DECODING' && this.phase === 'PAUSED'
          ? tgtMask
          : curMask;
      for (let i = 0; i < total; i++) {
        outActive[i] = mask[i] ?? 0;
        outTransition[i] = 0;
      }
      return;
    }

    if (this.phase === 'SETTLING') {
      const t = Math.min(1, this.phaseElapsedMs / MATRIX_TIMING.settleMs);
      const transFade = 1 - t;
      for (let i = 0; i < total; i++) {
        outActive[i] = tgtMask[i] ?? 0;
        outTransition[i] = (tgtMask[i] ?? 0) * transFade * 0.35;
      }
      return;
    }

    if (this.phase === 'DECONSTRUCTING') {
      const t = Math.min(1, this.phaseElapsedMs / MATRIX_TIMING.deconstructMs);
      for (let i = 0; i < total; i++) {
        const cur = curMask[i] ?? 0;
        const tgt = tgtMask[i] ?? 0;
        if (cur && tgt) {
          outActive[i] = 1;
          outTransition[i] = 0;
        } else if (cur) {
          const threshold = hashCell(this.seed, i) * 0.85;
          const alive = t < threshold ? 1 : Math.max(0, 1 - (t - threshold) * 5);
          outActive[i] = alive;
          outTransition[i] = alive > 0 && alive < 1 ? 0.8 : 0;
        } else {
          // Restrained transitional scatter
          const r = hashCell(this.seed + 31, i);
          const scatter = r > 0.94 && t > 0.2 ? Math.sin(t * Math.PI) * 0.45 : 0;
          outActive[i] = scatter;
          outTransition[i] = scatter > 0 ? 1 : 0;
        }
      }
      return;
    }

    // DECODING
    const t = Math.min(1, this.phaseElapsedMs / Math.max(1, this.decodeDurationMs));
    for (let i = 0; i < total; i++) {
      const cur = curMask[i] ?? 0;
      const tgt = tgtMask[i] ?? 0;
      const h = hashCell(this.seed + 97, i);

      if (cur && tgt && this.currentIndex !== this.targetIndex) {
        outActive[i] = 1;
        outTransition[i] = 0;
      } else if (tgt) {
        const start = h * 0.65;
        const local = Math.max(0, Math.min(1, (t - start) / 0.35));
        outActive[i] = local;
        outTransition[i] = local > 0 && local < 1 ? 1 - local * 0.5 : 0;
      } else {
        // Scattered residual resolves to 0
        const pulse =
          h > 0.91 && t < 0.7 ? Math.sin((t / 0.7) * Math.PI) * 0.35 : 0;
        outActive[i] = pulse;
        outTransition[i] = pulse > 0 ? 1 : 0;
      }
    }
  }
}
