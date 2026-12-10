import type { ThemeMode } from './visual.config';

export type PlaybackSpeed = 0.5 | 1 | 2;

export interface SignalThemeConfig {
  readonly forwardColor: string;
  readonly outputColor: string;
  readonly trailColor: string;
  readonly haloOpacity: number;
  readonly useAdditive: boolean;
}

export const SIGNAL_THEME_CONFIG: Record<ThemeMode, SignalThemeConfig> = {
  dark: {
    forwardColor: '#22D3EE',
    outputColor: '#A78BFA',
    trailColor: '#38BDF8',
    haloOpacity: 0.34,
    useAdditive: true,
  },
  light: {
    forwardColor: '#004AC6',
    outputColor: '#6A1EDB',
    trailColor: '#2563EB',
    haloOpacity: 0.14,
    useAdditive: false,
  },
};

export const ANIMATION_CONFIG = {
  /** Duration (seconds) for a signal to travel between two adjacent layers at 1x */
  signalTravelDuration: 0.85,
  /** Delay (seconds) between layer activation and outgoing signal emission */
  layerActivationDelay: 0.25,
  /** Fraction of outgoing connections per active neuron that emit a signal (0..1) */
  signalDensity: 0.22,
  /** Hard cap on simultaneous active signals in the pre-allocated pool */
  maxSimultaneousSignals: 96,
  /** Duration (seconds) a neuron stays illuminated after receiving a signal */
  neuronActivationDuration: 0.45,
  /** Duration (seconds) for neuron activation to decay back to idle */
  activationDecayDuration: 0.65,
  /** Normalized trail length along the connection (0..1) */
  trailLength: 0.14,
  /** Base radius of a signal core sphere */
  signalRadius: 0.042,
  /** Halo scale multiplier around signal core */
  signalHaloMultiplier: 2.1,
  /** Pause (seconds) between completed cycle and next cycle in loop mode */
  cyclePauseDuration: 0.9,
  /** Default playback speed */
  defaultSpeed: 1 as PlaybackSpeed,
  /** Default continuous loop state */
  defaultLoop: true,
} as const;
