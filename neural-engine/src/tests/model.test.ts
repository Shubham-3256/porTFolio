import { describe, it, expect } from 'vitest';
import { relu, softmax } from '../engine/model/activations.ts';
import { matVecMulAdd } from '../engine/model/linearAlgebra.ts';
import { createNeuralModel } from '../engine/model/neuralModel.ts';
import { runForwardPass } from '../engine/model/forwardPropagation.ts';
import { buildNetworkTopology } from '../engine/topology.ts';
import { NETWORK_CONFIG } from '../config/network.config.ts';
import { MODEL_CONFIG } from '../config/model.config.ts';

describe('Neural Engine V3 Mathematical Engine', () => {
  it('ReLU computes max(0, x) and rejects non-finite values', () => {
    expect(relu(-3.5)).toBe(0);
    expect(relu(0)).toBe(0);
    expect(relu(2.25)).toBe(2.25);
    expect(() => relu(NaN)).toThrow();
    expect(() => relu(Infinity)).toThrow();
  });

  it('Softmax produces normalized probabilities and is numerically stable for extreme logits', () => {
    const probs = softmax([1, 2, 3]);
    const sum = probs.reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 1)).toBeLessThan(1e-12);
    expect(probs[2]).toBeGreaterThan(probs[1]);
    expect(probs[1]).toBeGreaterThan(probs[0]);

    const largePos = softmax([1000, 1001, 1002]);
    expect(largePos.every((p) => Number.isFinite(p))).toBe(true);
    expect(Math.abs(largePos.reduce((a, b) => a + b, 0) - 1)).toBeLessThan(1e-12);

    const largeNeg = softmax([-1000, -1001, -1002]);
    expect(largeNeg.every((p) => Number.isFinite(p))).toBe(true);
    expect(Math.abs(largeNeg.reduce((a, b) => a + b, 0) - 1)).toBeLessThan(1e-12);
  });

  it('Matrix-vector multiplication with bias produces exact expected result', () => {
    const W = new Float64Array([1, 2, -1, 0.5, 3, -2]);
    const x = new Float64Array([2, -1, 4]);
    const b = new Float64Array([0.5, -1]);
    const z = matVecMulAdd(W, x, b, 2, 3);
    expect(z[0]).toBeCloseTo(-3.5, 12);
    expect(z[1]).toBeCloseTo(-11, 12);
  });

  it('Default model [8, 14, 18, 14, 4] has 672 weights, 50 biases, 722 parameters', () => {
    const model = createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed);
    expect(model.totalWeights).toBe(672);
    expect(model.totalBiases).toBe(50);
    expect(model.totalParameters).toBe(722);
  });

  it('Forward pass is deterministic, finite, sums to 1, and maps all 58 neurons & 672 connections', () => {
    const topology = buildNetworkTopology(NETWORK_CONFIG);
    const model = createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed);

    const trace1 = runForwardPass(model, MODEL_CONFIG.defaultInput, topology);
    const trace2 = runForwardPass(model, MODEL_CONFIG.defaultInput, topology);

    expect(trace1.outputProbabilities).toEqual(trace2.outputProbabilities);
    expect(trace1.predictedClass).toBe(trace2.predictedClass);
    expect(trace1.neuronTraces.length).toBe(58);
    expect(trace1.connectionTraces.length).toBe(672);

    const probSum = trace1.outputProbabilities.reduce((a, b) => a + b, 0);
    expect(Math.abs(probSum - 1)).toBeLessThan(1e-12);
    expect(trace1.outputProbabilities.every((p) => Number.isFinite(p) && p >= 0 && p <= 1)).toBe(true);

    const maxIdx = trace1.outputProbabilities.indexOf(
      Math.max(...trace1.outputProbabilities),
    );
    expect(trace1.predictedClass).toBe(maxIdx);

    const altInput = [0.1, 0.9, 0.1, 0.8, 0.2, 0.9, 0.1, 0.8];
    const traceAlt = runForwardPass(model, altInput, topology);
    expect(trace1.outputProbabilities).not.toEqual(traceAlt.outputProbabilities);
  });

  it('Manually verifiable 2 -> 2 -> 2 network with fixed weights and biases', () => {
    const customConfig = {
      ...NETWORK_CONFIG,
      layers: [2, 2, 2],
      layerLabels: ['Input', 'Hidden I', 'Output'],
    };
    const topology = buildNetworkTopology(customConfig);
    const model = {
      layers: [2, 2, 2],
      seed: 1,
      totalWeights: 8,
      totalBiases: 4,
      totalParameters: 12,
      layerParams: [
        {
          layerIndex: 0,
          inputSize: 2,
          outputSize: 2,
          weights: new Float64Array([1, -1, 0.5, 2]),
          biases: new Float64Array([0, 0.5]),
          activation: 'relu' as const,
        },
        {
          layerIndex: 1,
          inputSize: 2,
          outputSize: 2,
          weights: new Float64Array([1, 0.5, -1, 1]),
          biases: new Float64Array([0, 0]),
          activation: 'softmax' as const,
        },
      ],
    };

    const trace = runForwardPass(model, [2, 3], topology);
    expect(trace.neuronTraces[2].activationValue).toBe(0);
    expect(trace.neuronTraces[3].activationValue).toBe(7.5);
    expect(trace.outputLogits[0]).toBeCloseTo(3.75, 12);
    expect(trace.outputLogits[1]).toBeCloseTo(7.5, 12);
    expect(trace.predictedClass).toBe(1);
  });
});

import { INPUT_PRESETS, INPUT_CONFIG } from '../config/input.config';
import { validateInputVector } from '../engine/model/inputValidation';
import {
  appendInferenceHistory,
  createInferenceRecord,
} from '../engine/model/inferenceRecord';

describe('Neural Engine V4 Interactive Inference & History', () => {
  it('validates input range [0, 1] and rejects invalid/non-finite inputs', () => {
    expect(validateInputVector([0, 0.5, 1], 3)).toEqual([0, 0.5, 1]);
    expect(() => validateInputVector([-0.1, 0.5, 1], 3)).toThrow();
    expect(() => validateInputVector([0, 1.1, 1], 3)).toThrow();
    expect(() => validateInputVector([NaN, 0.5, 1], 3)).toThrow();
    expect(() => validateInputVector([0, 0.5], 3)).toThrow();
  });

  it('all configured input presets are valid 8-element vectors within [0, 1]', () => {
    for (const preset of INPUT_PRESETS) {
      const validated = validateInputVector(
        preset.values,
        8,
        INPUT_CONFIG.min,
        INPUT_CONFIG.max,
      );
      expect(validated.length).toBe(8);
    }
  });

  it('model weights remain unchanged across multiple inference runs', () => {
    const topology = buildNetworkTopology(NETWORK_CONFIG);
    const model = createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed);
    const weightsBefore = Array.from(model.layerParams[0].weights);

    runForwardPass(model, INPUT_PRESETS[1].values, topology);
    runForwardPass(model, INPUT_PRESETS[2].values, topology);

    expect(Array.from(model.layerParams[0].weights)).toEqual(weightsBefore);
  });

  it('bounded inference history caps at maxHistoryItems and preserves deterministic replay', () => {
    const topology = buildNetworkTopology(NETWORK_CONFIG);
    const model = createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed);
    const trace = runForwardPass(model, MODEL_CONFIG.defaultInput, topology);

    let history = [] as ReturnType<typeof createInferenceRecord>[];
    for (let i = 1; i <= 15; i++) {
      history = appendInferenceHistory(
        history,
        createInferenceRecord(i, trace, i * 1000),
        INPUT_CONFIG.maxHistoryItems,
      );
    }
    expect(history.length).toBe(10);
    expect(history[0].id).toBe('INF-015');
    expect(history[0].trace.outputProbabilities).toEqual(trace.outputProbabilities);
  });
});
