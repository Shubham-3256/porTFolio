export type ThemeMode = 'dark' | 'light';

export interface ThemePalette {
  readonly background: string;
  readonly fogColor: string;
  readonly layerColors: readonly string[];
  readonly neuronEmissive: string;
  readonly neuronInactiveEmissive: number;
  readonly neuronActiveEmissive: number;
  readonly neuronHighlightTint: string;
  readonly neuronDimTint: string;
  readonly haloOpacity: number;
  readonly connectionBase: string;
  readonly connectionHighlight: string;
  readonly connectionDim: string;
  readonly connectionBaseOpacity: number;
  readonly connectionHighlightOpacity: number;
  readonly ambientIntensity: number;
  readonly directionalIntensity: number;
  readonly pointLight1Color: string;
  readonly pointLight2Color: string;
  readonly pointLightIntensity: number;
}

export const THEME_PALETTES: Record<ThemeMode, ThemePalette> = {
  dark: {
    background: '#080B12',
    fogColor: '#080B12',
    layerColors: [
      '#06B6D4', // Input: Secondary Cyan
      '#2563EB', // Hidden I: Primary Neural Blue
      '#4F46E5', // Hidden II: Deep Indigo
      '#7C3AED', // Hidden III: Accent Violet
      '#E2E8F0', // Output: Neutral Luminous White
    ],
    neuronEmissive: '#1E3A8A',
    neuronInactiveEmissive: 0.52,
    neuronActiveEmissive: 1.45,
    neuronHighlightTint: '#E2E8F0',
    neuronDimTint: '#1E293B',
    haloOpacity: 0.16,
    connectionBase: '#B4C5FF',
    connectionHighlight: '#38BDF8',
    connectionDim: '#1E293B',
    connectionBaseOpacity: 0.09,
    connectionHighlightOpacity: 0.72,
    ambientIntensity: 0.45,
    directionalIntensity: 1.1,
    pointLight1Color: '#06B6D4',
    pointLight2Color: '#7C3AED',
    pointLightIntensity: 0.7,
  },
  light: {
    background: '#FAF8FF',
    fogColor: '#FAF8FF',
    layerColors: [
      '#006780', // Input: Deep Cyan
      '#004AC6', // Hidden I: Signal Blue
      '#3730A3', // Hidden II: Deep Indigo
      '#6A1EDB', // Hidden III: Violet
      '#151B29', // Output: Deep Slate
    ],
    neuronEmissive: '#004AC6',
    neuronInactiveEmissive: 0.08,
    neuronActiveEmissive: 0.35,
    neuronHighlightTint: '#004AC6',
    neuronDimTint: '#CBD5E1',
    haloOpacity: 0.05,
    connectionBase: '#334155',
    connectionHighlight: '#004AC6',
    connectionDim: '#CBD5E1',
    connectionBaseOpacity: 0.11,
    connectionHighlightOpacity: 0.78,
    ambientIntensity: 0.85,
    directionalIntensity: 1.25,
    pointLight1Color: '#2563EB',
    pointLight2Color: '#7C3AED',
    pointLightIntensity: 0.25,
  },
};

export const VISUAL_CONFIG = {
  neuron: {
    baseRadius: 0.115,
    hoverScale: 1.45,
    selectedScale: 1.55,
  },
  camera: {
    initialPosition: [-5.5, 2.8, 17.2] as [number, number, number],
    initialTarget: [0, 0, 0] as [number, number, number],
    fov: 40,
    minDistance: 8.5,
    maxDistance: 30,
    minPolarAngle: Math.PI * 0.18,
    maxPolarAngle: Math.PI * 0.82,
    dampingFactor: 0.055,
    parallaxStrength: 0.42,
    idleDriftSpeed: 0.075,
    idleDriftAmplitude: 0.1,
  },
} as const;
