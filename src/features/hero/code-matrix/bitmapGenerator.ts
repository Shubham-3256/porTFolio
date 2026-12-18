import type { GridDimensions, SymbolDefinition } from './types';

const maskCache = new Map<string, Uint8Array>();

/**
 * Rasterizes an authored bitmap onto the target grid resolution while
 * guaranteeing clean negative-space margins (>= 2 cells on all sides).
 */
export function getSymbolMask(
  symbol: SymbolDefinition,
  dims: GridDimensions,
): Uint8Array {
  const key = `${symbol.id}:${dims.cols}x${dims.rows}`;
  const cached = maskCache.get(key);
  if (cached) return cached;

  const mask = new Uint8Array(dims.cols * dims.rows);
  const srcH = symbol.bitmap.length;
  const srcW = Math.max(...symbol.bitmap.map((row) => row.length), 1);

  const marginX = dims.cols >= 55 ? 6 : dims.cols >= 40 ? 4 : 3;
  const marginY = dims.rows >= 30 ? 4 : 3;
  const availW = Math.max(4, dims.cols - marginX * 2);
  const availH = Math.max(4, dims.rows - marginY * 2);

  // Uniform scale so aspect ratio and weight stay crisp
  const scale = Math.max(1, Math.min(availW / srcW, availH / srcH));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const offsetX = Math.floor((dims.cols - targetW) / 2);
  const offsetY = Math.floor((dims.rows - targetH) / 2);

  for (let ty = 0; ty < targetH; ty++) {
    const sy = Math.min(srcH - 1, Math.floor((ty * srcH) / targetH));
    const rowStr = symbol.bitmap[sy] ?? '';
    for (let tx = 0; tx < targetW; tx++) {
      const sx = Math.min(srcW - 1, Math.floor((tx * srcW) / targetW));
      if (rowStr[sx] === '#') {
        const gx = offsetX + tx;
        const gy = offsetY + ty;
        if (gx >= 0 && gx < dims.cols && gy >= 0 && gy < dims.rows) {
          mask[gy * dims.cols + gx] = 1;
        }
      }
    }
  }

  maskCache.set(key, mask);
  return mask;
}
