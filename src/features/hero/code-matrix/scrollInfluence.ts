import type { GridDimensions } from './types';

function hashScroll(index: number): number {
  let x = (index * 2654435761) >>> 0;
  x = ((x ^ (x >>> 15)) * 2246822519) >>> 0;
  return ((x ^ (x >>> 13)) >>> 0) / 4294967295;
}

/**
 * Applies scroll-driven dispersion & attenuation to active/inactive buffers in-place
 * from normalized hero scroll progress [0..1].
 */
export function applyScrollDispersion(
  activeBuf: Float32Array,
  dims: GridDimensions,
  scrollProgress: number,
): void {
  if (scrollProgress <= 0.02) return;

  const p = Math.max(0, Math.min(1, scrollProgress));
  const total = dims.cols * dims.rows;
  const fade = 1 - p * 0.55;

  for (let i = 0; i < total; i++) {
    const h = hashScroll(i);
    const cur = activeBuf[i] ?? 0;

    if (cur > 0.1) {
      // Disperse selected active pixels cleanly as user scrolls past hero
      const dropThreshold = 1 - p * 0.65;
      activeBuf[i] = (h > dropThreshold ? cur * 0.25 : cur) * fade;
    } else if (p > 0.15 && h > 0.9 - p * 0.12) {
      // Reorganize nearby cells into a restrained abstract data field
      activeBuf[i] = p * 0.28;
    }
  }
}
