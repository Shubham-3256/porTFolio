/**
 * Pure mathematical MLP core (8 -> 14 -> 18 -> 14 -> 4) for the Deep Learning
 * and Attention expertise laboratories. Zero Three.js or external workspace deps.
 */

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

export interface NetworkConfig {
  readonly layers: readonly number[];
  readonly layerLabels: readonly string[];
}

export const NETWORK_CONFIG: NetworkConfig = {
  layers: [8, 14, 18, 14, 4],
  layerLabels: ['Input', 'Hidden I', 'Hidden II', 'Hidden III', 'Output'],
};

export interface NeuronNode {
  readonly id: string;
  readonly layerIndex: number;
  readonly neuronIndex: number;
  readonly layerLabel: string;
}

export interface NeuralConnection {
  readonly id: string;
  readonly sourceId: string;
  readonly targetId: string;
  readonly sourceIndex: number;
  readonly targetIndex: number;
  readonly sourceLayer: number;
  readonly targetLayer: number;
}

export interface NetworkTopology {
  readonly layers: readonly number[];
  readonly neurons: readonly NeuronNode[];
  readonly connections: readonly NeuralConnection[];
}

export interface LayerParameters {
  readonly layerIndex: number;
  readonly inputSize: number;
  readonly outputSize: number;
  readonly weights: Float64Array;
  readonly biases: Float64Array;
  readonly activation: 'relu' | 'softmax';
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
  readonly activationFunction: 'none' | 'relu' | 'softmax';
  readonly activationValue: number;
  readonly visualIntensity: number;
}

export interface ConnectionTrace {
  readonly id: string;
  readonly sourceIndex: number;
  readonly targetIndex: number;
  readonly weight: number;
  readonly weightedContribution: number;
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

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function relu(x: number): number {
  if (!Number.isFinite(x)) {
    throw new Error(`Invalid non-finite input to ReLU: ${x}`);
  }
  return x > 0 ? x : 0;
}

export function reluVector(z: Float64Array): Float64Array {
  const out = new Float64Array(z.length);
  for (let i = 0; i < z.length; i++) {
    out[i] = relu(z[i]);
  }
  return out;
}

/**
 * Numerically stable Softmax: subtracts max(logits) before exponentiation.
 */
export function softmax(logits: Float64Array | readonly number[]): Float64Array {
  if (logits.length === 0) {
    throw new Error('Softmax requires at least one logit');
  }

  let maxLogit = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    const v = logits[i];
    if (!Number.isFinite(v)) {
      throw new Error(`Invalid non-finite logit at index ${i}: ${v}`);
    }
    if (v > maxLogit) {
      maxLogit = v;
    }
  }

  const exps = new Float64Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) {
    const e = Math.exp(logits[i] - maxLogit);
    exps[i] = e;
    sum += e;
  }

  if (!Number.isFinite(sum) || sum <= 0) {
    throw new Error('Softmax normalization sum is invalid');
  }

  for (let i = 0; i < exps.length; i++) {
    exps[i] /= sum;
  }

  return exps;
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleNormal(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function initializeWeights(
  rows: number,
  cols: number,
  fanIn: number,
  isRelu: boolean,
  rng: () => number,
): Float64Array {
  const std = isRelu ? Math.sqrt(2 / fanIn) : Math.sqrt(1 / fanIn);
  const weights = new Float64Array(rows * cols);
  for (let i = 0; i < weights.length; i++) {
    weights[i] = sampleNormal(rng) * std;
  }
  return weights;
}

function matVecMulAdd(
  weights: Float64Array,
  input: Float64Array,
  biases: Float64Array,
  rows: number,
  cols: number,
): Float64Array {
  const out = new Float64Array(rows);
  for (let r = 0; r < rows; r++) {
    let sum = biases[r];
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      sum += weights[rowOffset + c] * input[c];
    }
    if (!Number.isFinite(sum)) {
      throw new Error(`Non-finite weighted sum at row ${r}`);
    }
    out[r] = sum;
  }
  return out;
}

export function buildNetworkTopology(config: NetworkConfig): NetworkTopology {
  const neurons: NeuronNode[] = [];
  const connections: NeuralConnection[] = [];
  const layerStartIndices: number[] = [];

  for (let layerIdx = 0; layerIdx < config.layers.length; layerIdx++) {
    const layerSize = config.layers[layerIdx];
    layerStartIndices.push(neurons.length);
    const layerLabel = config.layerLabels[layerIdx] ?? `Layer ${layerIdx}`;

    for (let neuronIdx = 0; neuronIdx < layerSize; neuronIdx++) {
      neurons.push({
        id: `L${layerIdx}-N${neuronIdx}`,
        layerIndex: layerIdx,
        neuronIndex: neuronIdx,
        layerLabel,
      });
    }
  }

  for (let layerIdx = 0; layerIdx < config.layers.length - 1; layerIdx++) {
    const srcStart = layerStartIndices[layerIdx];
    const srcCount = config.layers[layerIdx];
    const dstStart = layerStartIndices[layerIdx + 1];
    const dstCount = config.layers[layerIdx + 1];

    for (let s = 0; s < srcCount; s++) {
      const sourceIndex = srcStart + s;
      const sourceNeuron = neurons[sourceIndex];
      for (let d = 0; d < dstCount; d++) {
        const targetIndex = dstStart + d;
        const targetNeuron = neurons[targetIndex];
        connections.push({
          id: `${sourceNeuron.id}->${targetNeuron.id}`,
          sourceId: sourceNeuron.id,
          targetId: targetNeuron.id,
          sourceIndex,
          targetIndex,
          sourceLayer: layerIdx,
          targetLayer: layerIdx + 1,
        });
      }
    }
  }

  return {
    layers: config.layers,
    neurons,
    connections,
  };
}

export function createNeuralModel(
  layers: readonly number[],
  seed: number,
): NeuralModel {
  const rng = createSeededRng(seed);
  const layerParams: LayerParameters[] = [];
  let totalWeights = 0;
  let totalBiases = 0;

  for (let l = 0; l < layers.length - 1; l++) {
    const inputSize = layers[l];
    const outputSize = layers[l + 1];
    const activation: 'relu' | 'softmax' =
      l === layers.length - 2 ? 'softmax' : 'relu';

    const weights = initializeWeights(
      outputSize,
      inputSize,
      inputSize,
      activation === 'relu',
      rng,
    );
    const biases = new Float64Array(outputSize);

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
