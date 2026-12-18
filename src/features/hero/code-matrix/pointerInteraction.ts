import type { GridDimensions, PointerTelemetry } from './types';

export function createInitialPointer(): PointerTelemetry {
  return {
    active: false,
    x: -1,
    y: -1,
    targetX: -1,
    targetY: -1,
    vx: 0,
    vy: 0,
    strength: 0,
  };
}

export function stepPointerTelemetry(
  state: PointerTelemetry,
  deltaSec: number,
): boolean {
  const damp = 1 - Math.exp(-12 * deltaSec);
  const decay = 1 - Math.exp(-6 * deltaSec);

  if (state.active) {
    const prevX = state.x < 0 ? state.targetX : state.x;
    const prevY = state.y < 0 ? state.targetY : state.y;
    const nextX = prevX + (state.targetX - prevX) * damp;
    const nextY = prevY + (state.targetY - prevY) * damp;
    const dt = Math.max(0.008, deltaSec);
    const instVx = (nextX - prevX) / dt;
    const instVy = (nextY - prevY) / dt;
    state.vx = state.vx + (instVx - state.vx) * damp;
    state.vy = state.vy + (instVy - state.vy) * damp;
    state.x = nextX;
    state.y = nextY;
    state.strength = state.strength + (1 - state.strength) * damp;
    return true;
  }

  if (state.strength > 0.005) {
    state.strength *= 1 - decay;
    state.vx *= 1 - decay;
    state.vy *= 1 - decay;
    if (state.strength <= 0.005) {
      state.strength = 0;
      state.vx = 0;
      state.vy = 0;
    }
    return true;
  }

  return false;
}

/**
 * Computes localized square Chebyshev ripple + directional velocity bend [0..1].
 */
export function computePointerCellInfluence(
  col: number,
  row: number,
  dims: GridDimensions,
  pointer: PointerTelemetry,
): number {
  if (pointer.strength <= 0.01 || pointer.x < 0 || pointer.y < 0) return 0;

  const pCol = pointer.x * dims.cols;
  const pRow = pointer.y * dims.rows;

  // Restrained directional elongation along pointer velocity
  const bendX = Math.max(-1.2, Math.min(1.2, pointer.vx * 0.45));
  const bendY = Math.max(-1.2, Math.min(1.2, pointer.vy * 0.45));

  const dx = Math.abs(col + 0.5 - (pCol + bendX));
  const dy = Math.abs(row + 0.5 - (pRow + bendY));
  const chebyshev = Math.max(dx, dy);

  const radius = Math.max(3.2, dims.cols * 0.085);
  if (chebyshev > radius) return 0;

  const falloff = 1 - chebyshev / radius;
  return falloff * falloff * pointer.strength * 0.55;
}
