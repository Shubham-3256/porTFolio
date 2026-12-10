import { MODEL_CONFIG } from './model.config';

export interface InputPreset {
  readonly id: string;
  readonly label: string;
  readonly values: readonly number[];
}

export const INPUT_CONFIG = {
  min: 0,
  max: 1,
  step: 0.01,
  liveDebounceMs: 180,
  maxHistoryItems: 10,
} as const;

export const INPUT_PRESETS: readonly InputPreset[] = [
  {
    id: 'default',
    label: 'Default',
    values: MODEL_CONFIG.defaultInput,
  },
  {
    id: 'zeros',
    label: 'All Zeros',
    values: [0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    id: 'ones',
    label: 'All Ones',
    values: [1, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    id: 'alternating',
    label: 'Alternating',
    values: [1, 0, 1, 0, 1, 0, 1, 0],
  },
  {
    id: 'increasing',
    label: 'Increasing',
    values: [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.94],
  },
  {
    id: 'decreasing',
    label: 'Decreasing',
    values: [0.94, 0.82, 0.7, 0.58, 0.46, 0.34, 0.22, 0.1],
  },
];
