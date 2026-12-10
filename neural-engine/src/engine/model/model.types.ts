export type ActivationType = 'none' | 'relu' | 'softmax';

export interface LayerParameters {
  readonly layerIndex: number;
  readonly inputSize: number;
  readonly outputSize: number;
  /** Row-major weight matrix of shape [outputSize * inputSize] */
  readonly weights: Float64Array;
  /** Bias vector of shape [outputSize] */
  readonly biases: Float64Array;
  readonly activation: Exclude<ActivationType, 'none'>;
}

export interface NeuralModel {
  readonly layers: readonly number[];
  readonly seed: number;
  readonly layerParams: readonly LayerParameters[];
  readonly totalWeights: number;
  readonly totalBiases: number;
  readonly totalParameters: number;
}

export interface NeuronTrace {
  readonly id: string;
  readonly layerIndex: number;
  readonly neuronIndex: number;
  readonly layerLabel: string;
  readonly bias: number | null;
  readonly weightedSum: number | null;
  readonly activationFunction: ActivationType;
  readonly activationValue: number;
  /** Normalized [0, 1] visual intensity */
  readonly visualIntensity: number;
}

export interface ConnectionTrace {
  readonly id: string;
  readonly sourceIndex: number;
  readonly targetIndex: number;
  readonly weight: number;
  readonly weightedContribution: number;
  /** Normalized [0, 1] visual intensity */
  readonly visualIntensity: number;
}

export interface ForwardPassTrace {
  readonly input: readonly number[];
  readonly neuronTraces: readonly NeuronTrace[];
  readonly connectionTraces: readonly ConnectionTrace[];
  readonly outputLogits: readonly number[];
  readonly outputProbabilities: readonly number[];
  readonly predictedClass: number;
}
