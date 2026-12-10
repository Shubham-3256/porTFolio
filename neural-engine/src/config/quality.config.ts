export type QualityLevel = 'low' | 'medium' | 'high' | 'auto';
export type ResolvedQuality = 'low' | 'medium' | 'high';

export interface QualityPreset {
  readonly dpr: [number, number];
  readonly haloEnabled: boolean;
  readonly atmosphereEnabled: boolean;
  readonly atmosphereParticleCount: number;
  readonly signalDensityMultiplier: number;
}

export const QUALITY_PRESETS: Record<ResolvedQuality, QualityPreset> = {
  low: {
    dpr: [1, 1],
    haloEnabled: false,
    atmosphereEnabled: false,
    atmosphereParticleCount: 0,
    signalDensityMultiplier: 0.55,
  },
  medium: {
    dpr: [1, 1.5],
    haloEnabled: true,
    atmosphereEnabled: true,
    atmosphereParticleCount: 60,
    signalDensityMultiplier: 0.85,
  },
  high: {
    dpr: [1, 2],
    haloEnabled: true,
    atmosphereEnabled: true,
    atmosphereParticleCount: 120,
    signalDensityMultiplier: 1.0,
  },
};

export function resolveAutoQuality(): ResolvedQuality {
  if (typeof window === 'undefined') return 'medium';
  const isSmallScreen = window.innerWidth <= 768;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (isSmallScreen || cores <= 2) return 'low';
  if (cores >= 8) return 'high';
  return 'medium';
}
