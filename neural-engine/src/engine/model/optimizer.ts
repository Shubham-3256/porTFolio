import type { NeuralModel } from './model.types';
import type { LayerGradients } from './training.types';

export function createZeroGradients(model: NeuralModel): LayerGradients[] {
  return model.layerParams.map((p) => ({
    layerIndex: p.layerIndex,
    dW: new Float64Array(p.weights.length),
    db: new Float64Array(p.biases.length),
    delta: new Float64Array(p.outputSize),
  }));
}

export function accumulateGradients(
  acc: LayerGradients[],
  sampleGrads: readonly LayerGradients[],
): void {
  for (let l = 0; l < acc.length; l++) {
    const aW = acc[l].dW;
    const sW = sampleGrads[l].dW;
    for (let i = 0; i < aW.length; i++) aW[i] += sW[i];

    const aB = acc[l].db;
    const sB = sampleGrads[l].db;
    for (let i = 0; i < aB.length; i++) aB[i] += sB[i];
  }
}

/**
 * Applies mini-batch SGD parameter update:
 * W_new = W_old - lr * (dW / batchSize)
 * b_new = b_old - lr * (db / batchSize)
 */
export function applySgdUpdate(
  model: NeuralModel,
  accumulatedGrads: readonly LayerGradients[],
  learningRate: number,
  batchSize: number,
): void {
  if (!Number.isFinite(learningRate) || learningRate <= 0) {
    throw new Error(`Invalid learning rate: ${learningRate}`);
  }
  if (!Number.isInteger(batchSize) || batchSize <= 0) {
    throw new Error(`Invalid batch size: ${batchSize}`);
  }

  const scale = learningRate / batchSize;

  for (let l = 0; l < model.layerParams.length; l++) {
    const params = model.layerParams[l];
    const grads = accumulatedGrads[l];

    for (let i = 0; i < params.weights.length; i++) {
      const nextW = params.weights[i] - scale * grads.dW[i];
      if (!Number.isFinite(nextW)) {
        throw new Error(`Numerical instability: non-finite weight at layer ${l}, index ${i}`);
      }
      params.weights[i] = nextW;
    }

    for (let i = 0; i < params.biases.length; i++) {
      const nextB = params.biases[i] - scale * grads.db[i];
      if (!Number.isFinite(nextB)) {
        throw new Error(`Numerical instability: non-finite bias at layer ${l}, index ${i}`);
      }
      params.biases[i] = nextB;
    }
  }
}

export function cloneNeuralModel(model: NeuralModel): NeuralModel {
  return {
    layers: [...model.layers],
    seed: model.seed,
    totalWeights: model.totalWeights,
    totalBiases: model.totalBiases,
    totalParameters: model.totalParameters,
    layerParams: model.layerParams.map((p) => ({
      layerIndex: p.layerIndex,
      inputSize: p.inputSize,
      outputSize: p.outputSize,
      weights: new Float64Array(p.weights),
      biases: new Float64Array(p.biases),
      activation: p.activation,
    })),
  };
}
