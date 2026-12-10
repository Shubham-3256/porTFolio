import { ANIMATION_CONFIG } from '../config/animation.config';
import type { NetworkTopology } from './types';
import type { SignalDirection, SignalInstance } from './signal.types';

/**
 * Pre-allocated object pool for neural signals.
 * Guarantees bounded memory and zero per-frame allocations during prolonged playback.
 */
export class SignalPool {
  readonly signals: SignalInstance[];
  readonly capacity: number;
  private activeCount = 0;

  constructor(capacity = ANIMATION_CONFIG.maxSimultaneousSignals) {
    this.capacity = capacity;
    this.signals = Array.from({ length: capacity }, (_, id) => ({
      id,
      active: false,
      connectionIndex: -1,
      connectionId: '',
      sourceIndex: -1,
      targetIndex: -1,
      sourceLayer: -1,
      targetLayer: -1,
      progress: 0,
      speed: 1 / ANIMATION_CONFIG.signalTravelDuration,
      intensity: 1,
      startTime: 0,
      weightedContribution: null,
      direction: 'forward',
    }));
  }

  getActiveCount(): number {
    return this.activeCount;
  }

  acquire(
    topology: NetworkTopology,
    connectionIndex: number,
    startTime: number,
    intensity = 1,
    weightedContribution: number | null = null,
    direction: SignalDirection = 'forward',
  ): SignalInstance | null {
    const conn = topology.connections[connectionIndex];
    if (!conn) return null;

    for (let i = 0; i < this.capacity; i++) {
      const s = this.signals[i];
      if (!s.active) {
        s.active = true;
        s.connectionIndex = connectionIndex;
        s.connectionId = conn.id;
        s.sourceIndex = conn.sourceIndex;
        s.targetIndex = conn.targetIndex;
        s.sourceLayer = conn.sourceLayer;
        s.targetLayer = conn.targetLayer;
        s.progress = 0;
        s.speed = 1 / ANIMATION_CONFIG.signalTravelDuration;
        s.intensity = Math.max(0.15, Math.min(1, intensity));
        s.startTime = startTime;
        s.weightedContribution = weightedContribution;
        s.direction = direction;
        this.activeCount++;
        return s;
      }
    }
    return null;
  }

  release(signal: SignalInstance): void {
    if (signal.active) {
      signal.active = false;
      this.activeCount = Math.max(0, this.activeCount - 1);
    }
  }

  reset(): void {
    for (let i = 0; i < this.capacity; i++) {
      this.signals[i].active = false;
      this.signals[i].progress = 0;
    }
    this.activeCount = 0;
  }
}
