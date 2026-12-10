export interface DatasetSample {
  readonly id: number;
  readonly features: readonly number[];
  readonly label: number;
}

export interface DatasetSplits {
  readonly train: readonly DatasetSample[];
  readonly validation: readonly DatasetSample[];
  readonly test: readonly DatasetSample[];
}

export type ModelStatusLabel =
  | 'Untrained Demonstration Model'
  | 'Training in Progress'
  | 'Trained on Synthetic Dataset'
  | 'Training Paused';

export type TrainingRunState =
  | 'idle'
  | 'running'
  | 'paused'
  | 'completed'
  | 'stopped'
  | 'error';

export interface EpochMetrics {
  readonly epoch: number;
  readonly trainLoss: number;
  readonly trainAccuracy: number;
  readonly valLoss: number;
  readonly valAccuracy: number;
  readonly elapsedMs: number;
}

export interface EvaluationResult {
  readonly loss: number;
  readonly accuracy: number;
  readonly confusionMatrix: readonly (readonly number[])[];
  readonly classCounts: readonly number[];
  readonly totalSamples: number;
}

export interface LayerGradients {
  readonly layerIndex: number;
  readonly dW: Float64Array;
  readonly db: Float64Array;
  readonly delta: Float64Array;
}

export interface BackwardPassTrace {
  readonly sampleLabel: number;
  readonly sampleLoss: number;
  readonly layerGradients: readonly LayerGradients[];
  /** Per-connection gradient indexed by topology connection index */
  readonly connectionGradients: Float64Array;
  /** Normalized [0, 1] gradient magnitude per connection */
  readonly connectionGradientIntensity: Float64Array;
  /** Per-neuron delta indexed by topology neuron index */
  readonly neuronDeltas: Float64Array;
  /** Per-neuron bias gradient indexed by topology neuron index */
  readonly neuronBiasGradients: Float64Array;
}
