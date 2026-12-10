export interface ModelConfig {
  readonly seed: number;
  readonly defaultInput: readonly number[];
  readonly modelLabel: string;
}

export const MODEL_CONFIG: ModelConfig = {
  seed: 42,
  defaultInput: [0.8, 0.2, 0.6, 0.4, 0.9, 0.1, 0.7, 0.3],
  modelLabel: 'Untrained Demonstration Model',
};
