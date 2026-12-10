import type { Vec3 } from '../engine/types';

export type CameraViewMode =
  | 'cinematic'
  | 'architecture'
  | 'layer'
  | 'neuron'
  | 'free';

export interface CameraPreset {
  readonly position: Vec3;
  readonly target: Vec3;
}

export const CAMERA_PRESETS: Record<'cinematic' | 'architecture', CameraPreset> = {
  cinematic: {
    position: [-8.8, 4.2, 13.4],
    target: [0, 0, 0],
  },
  architecture: {
    position: [0, 1.2, 16.8],
    target: [0, 0, 0],
  },
};

export function computeResponsiveDistanceMultiplier(
  width: number,
  height: number,
): number {
  if (height <= 0 || width <= 0) return 1;
  const aspect = width / height;
  if (aspect >= 1.15) return 1.0;
  // Pull camera back on portrait/narrow screens so all 5 layers stay comfortably inside viewport
  return Math.min(2.75, 1.28 / Math.max(0.42, aspect));
}
