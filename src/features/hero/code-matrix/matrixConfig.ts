import type { GridDimensions, MatrixColors } from './types';

export const MATRIX_RESOLUTIONS = {
  desktop: { cols: 65, rows: 35 } as const satisfies GridDimensions,
  tablet: { cols: 47, rows: 25 } as const satisfies GridDimensions,
  narrow: { cols: 37, rows: 19 } as const satisfies GridDimensions,
} as const;

export const MATRIX_TIMING = {
  holdMs: 2000,
  deconstructMs: 300,
  decodeMs: 720,
  acceleratedDecodeMs: 400,
  settleMs: 160,
} as const;

export function selectMatrixResolution(containerWidth: number): GridDimensions {
  if (containerWidth >= 560) return MATRIX_RESOLUTIONS.desktop;
  if (containerWidth >= 340) return MATRIX_RESOLUTIONS.tablet;
  return MATRIX_RESOLUTIONS.narrow;
}

export function getMatrixColors(theme: 'light' | 'dark'): MatrixColors {
  if (theme === 'dark') {
    return {
      background: '#111111',
      inactive: '#232325',
      active: '#4068FF',
      transitional: '#1F3599',
      pointerHighlight: '#6674FF',
    };
  }

  return {
    background: '#EEECE9',
    inactive: '#D8D3CE',
    active: '#0009F2',
    transitional: '#6B72F8',
    pointerHighlight: '#0009F2',
  };
}
