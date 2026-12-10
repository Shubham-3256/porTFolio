import type { NetworkTopology } from '../types';
import { reluVector, softmax } from './activations';
import { matVecMulAdd } from './linearAlgebra';
import type {
  ConnectionTrace,
  ForwardPassTrace,
  NeuralModel,
  NeuronTrace,
} from './model.types';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function runForwardPass(
  model: NeuralModel,
  input: readonly number[],
  topology: NetworkTopology,
): ForwardPassTrace {
  const expectedInputSize = model.layers[0];
  if (input.length !== expectedInputSize) {
    throw new Error(
      `Expected input vector of length ${expectedInputSize}, got ${input.length}`,
    );
  }
  for (let i = 0; i < input.length; i++) {
    if (!Number.isFinite(input[i])) {
      throw new Error(`Invalid non-finite input value at index ${i}: ${input[i]}`);
    }
  }

  const layerActivations: Float64Array[] = [Float64Array.from(input)];
  const layerPreActivations: (Float64Array | null)[] = [null];

  for (let l = 0; l < model.layerParams.length; l++) {
    const params = model.layerParams[l];
    const prevA = layerActivations[l];
    const z = matVecMulAdd(
      params.weights,
      prevA,
      params.biases,
      params.outputSize,
      params.inputSize,
    );
    layerPreActivations.push(z);

    const a = params.activation === 'relu' ? reluVector(z) : softmax(z);
    layerActivations.push(a);
  }

  // Compute max activation per hidden layer for bounded [0, 1] visual normalization
  const layerMaxAct = layerActivations.map((arr, idx) => {
    if (idx === 0 || idx === layerActivations.length - 1) return 1;
    let m = 0;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] > m) m = arr[i];
    }
    return m > 0 ? m : 1;
  });

  const neuronTraces: NeuronTrace[] = topology.neurons.map((n) => {
    const aVal = layerActivations[n.layerIndex][n.neuronIndex];
    const zArr = layerPreActivations[n.layerIndex];
    const zVal = zArr ? zArr[n.neuronIndex] : null;
    const isInput = n.layerIndex === 0;
    const isOutput = n.layerIndex === model.layers.length - 1;
    const bias = isInput
      ? null
      : model.layerParams[n.layerIndex - 1].biases[n.neuronIndex];

    const activationFunction = isInput
      ? 'none'
      : isOutput
        ? 'softmax'
        : 'relu';

    const visualIntensity = isInput
      ? clamp01(Math.abs(aVal))
      : isOutput
        ? clamp01(aVal)
        : clamp01(aVal / layerMaxAct[n.layerIndex]);

    return {
      id: n.id,
      layerIndex: n.layerIndex,
      neuronIndex: n.neuronIndex,
      layerLabel: n.layerLabel,
      bias,
      weightedSum: zVal,
      activationFunction,
      activationValue: aVal,
      visualIntensity,
    };
  });

  // Compute per-connection weighted contributions: w_{dst, src} * a_{src}
  let maxAbsContrib = 0;
  const rawContribs = new Float64Array(topology.connections.length);
  const rawWeights = new Float64Array(topology.connections.length);

  for (let i = 0; i < topology.connections.length; i++) {
    const conn = topology.connections[i];
    const srcNeuron = topology.neurons[conn.sourceIndex];
    const dstNeuron = topology.neurons[conn.targetIndex];
    const params = model.layerParams[conn.sourceLayer];
    const w =
      params.weights[dstNeuron.neuronIndex * params.inputSize + srcNeuron.neuronIndex];
    const srcAct = layerActivations[conn.sourceLayer][srcNeuron.neuronIndex];
    const contrib = w * srcAct;

    rawWeights[i] = w;
    rawContribs[i] = contrib;
    const absC = Math.abs(contrib);
    if (absC > maxAbsContrib) maxAbsContrib = absC;
  }

  const denom = maxAbsContrib > 0 ? maxAbsContrib : 1;
  const connectionTraces: ConnectionTrace[] = topology.connections.map((conn, i) => ({
    id: conn.id,
    sourceIndex: conn.sourceIndex,
    targetIndex: conn.targetIndex,
    weight: rawWeights[i],
    weightedContribution: rawContribs[i],
    visualIntensity: clamp01(Math.abs(rawContribs[i]) / denom),
  }));

  const outputLogits = Array.from(
    layerPreActivations[layerPreActivations.length - 1] ?? [],
  );
  const outputProbabilities = Array.from(
    layerActivations[layerActivations.length - 1],
  );

  let predictedClass = 0;
  let bestProb = -Infinity;
  for (let i = 0; i < outputProbabilities.length; i++) {
    if (outputProbabilities[i] > bestProb) {
      bestProb = outputProbabilities[i];
      predictedClass = i;
    }
  }

  return {
    input: Array.from(input),
    neuronTraces,
    connectionTraces,
    outputLogits,
    outputProbabilities,
    predictedClass,
  };
}
