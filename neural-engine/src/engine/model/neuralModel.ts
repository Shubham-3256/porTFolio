import { createSeededRng, initializeWeights } from './initialization';
import type { LayerParameters, NeuralModel } from './model.types';

export function createNeuralModel(
  layers: readonly number[],
  seed: number,
): NeuralModel {
  if (layers.length < 2) {
    throw new Error('NeuralModel requires at least 2 layers (input and output)');
  }
  for (let i = 0; i < layers.length; i++) {
    if (!Number.isInteger(layers[i]) || layers[i] <= 0) {
      throw new Error(`Invalid layer size at index ${i}: ${layers[i]}`);
    }
  }

  const rng = createSeededRng(seed);
  const layerParams: LayerParameters[] = [];
  let totalWeights = 0;
  let totalBiases = 0;

  for (let l = 0; l < layers.length - 1; l++) {
    const inputSize = layers[l];
    const outputSize = layers[l + 1];
    const isOutput = l === layers.length - 2;
    const activation = isOutput ? 'softmax' : 'relu';

    const weights = initializeWeights(
      outputSize,
      inputSize,
      inputSize,
      !isOutput,
      rng,
    );
    const biases = new Float64Array(outputSize); // Zero-initialized

    totalWeights += weights.length;
    totalBiases += biases.length;

    layerParams.push({
      layerIndex: l,
      inputSize,
      outputSize,
      weights,
      biases,
      activation,
    });
  }

  return {
    layers,
    seed,
    layerParams,
    totalWeights,
    totalBiases,
    totalParameters: totalWeights + totalBiases,
  };
}
