import { describe, it, expect } from 'vitest';
import { NETWORK_CONFIG } from '../config/network.config';
import { TRAINING_CONFIG } from '../config/training.config';
import { stratifiedSplit } from '../engine/dataset/datasetSplit';
import { generateSyntheticDataset } from '../engine/dataset/syntheticDataset';
import { runBackpropagation } from '../engine/model/backpropagation';
import { reluDerivative } from '../engine/model/derivatives';
import { evaluateModel } from '../engine/model/evaluation';
import { runForwardPass } from '../engine/model/forwardPropagation';
import { categoricalCrossEntropyFromLogits } from '../engine/model/loss';
import { createNeuralModel } from '../engine/model/neuralModel';
import {
  accumulateGradients,
  applySgdUpdate,
  createZeroGradients,
} from '../engine/model/optimizer';
import { buildNetworkTopology } from '../engine/topology';

describe('Neural Engine V5 Backpropagation, Optimizer & Dataset', () => {
  it('categorical cross-entropy loss is numerically stable for extreme logits', () => {
    const lossNormal = categoricalCrossEntropyFromLogits([1, 2, 3, 0], 2);
    expect(lossNormal).toBeGreaterThan(0);
    expect(Number.isFinite(lossNormal)).toBe(true);

    const lossLarge = categoricalCrossEntropyFromLogits([1000, 1001, 1002, 999], 2);
    expect(Number.isFinite(lossLarge)).toBe(true);
    expect(Math.abs(lossLarge - lossNormal)).toBeLessThan(1e-9);
  });

  it('ReLU derivative follows 1 for z > 0 and 0 for z <= 0', () => {
    expect(reluDerivative(2.5)).toBe(1);
    expect(reluDerivative(0)).toBe(0);
    expect(reluDerivative(-1.2)).toBe(0);
  });

  it('numerical gradient checking (centered finite differences) matches analytical backpropagation', () => {
    const smallConfig = {
      ...NETWORK_CONFIG,
      layers: [3, 4, 2],
      layerLabels: ['Input', 'Hidden I', 'Output'],
    };
    const topology = buildNetworkTopology(smallConfig);
    const model = createNeuralModel([3, 4, 2], 77);
    const input = [0.6, 0.3, 0.8];
    const target = 1;

    const fTrace = runForwardPass(model, input, topology);
    const bTrace = runBackpropagation(model, fTrace, target, topology);

    const eps = 1e-6;
    for (let l = 0; l < model.layerParams.length; l++) {
      const params = model.layerParams[l];
      const grads = bTrace.layerGradients[l];

      for (let i = 0; i < params.weights.length; i++) {
        const orig = params.weights[i];
        params.weights[i] = orig + eps;
        const lossPlus = categoricalCrossEntropyFromLogits(
          runForwardPass(model, input, topology).outputLogits,
          target,
        );
        params.weights[i] = orig - eps;
        const lossMinus = categoricalCrossEntropyFromLogits(
          runForwardPass(model, input, topology).outputLogits,
          target,
        );
        params.weights[i] = orig;

        const numGrad = (lossPlus - lossMinus) / (2 * eps);
        expect(Math.abs(grads.dW[i] - numGrad)).toBeLessThan(1e-6);
      }

      for (let i = 0; i < params.biases.length; i++) {
        const orig = params.biases[i];
        params.biases[i] = orig + eps;
        const lossPlus = categoricalCrossEntropyFromLogits(
          runForwardPass(model, input, topology).outputLogits,
          target,
        );
        params.biases[i] = orig - eps;
        const lossMinus = categoricalCrossEntropyFromLogits(
          runForwardPass(model, input, topology).outputLogits,
          target,
        );
        params.biases[i] = orig;

        const numGrad = (lossPlus - lossMinus) / (2 * eps);
        expect(Math.abs(grads.db[i] - numGrad)).toBeLessThan(1e-6);
      }
    }
  });

  it('synthetic dataset is deterministic, balanced, and stratified splits are disjoint', () => {
    const ds1 = generateSyntheticDataset(1000, TRAINING_CONFIG.datasetSeed);
    const ds2 = generateSyntheticDataset(1000, TRAINING_CONFIG.datasetSeed);
    expect(ds1).toEqual(ds2);
    expect(ds1.length).toBe(1000);

    const counts = [0, 0, 0, 0];
    for (const s of ds1) counts[s.label]++;
    expect(counts).toEqual([250, 250, 250, 250]);

    const splits = stratifiedSplit(ds1, TRAINING_CONFIG.shuffleSeed);
    expect(splits.train.length).toBe(700);
    expect(splits.validation.length).toBe(148);
    expect(splits.test.length).toBe(152);

    const trainIds = new Set(splits.train.map((s) => s.id));
    const valIds = new Set(splits.validation.map((s) => s.id));
    const testIds = new Set(splits.test.map((s) => s.id));
    for (const id of valIds) expect(trainIds.has(id)).toBe(false);
    for (const id of testIds) {
      expect(trainIds.has(id)).toBe(false);
      expect(valIds.has(id)).toBe(false);
    }
  });

  it('deterministic mini-batch SGD training reduces loss on synthetic dataset', () => {
    const topology = buildNetworkTopology(NETWORK_CONFIG);
    const model = createNeuralModel(NETWORK_CONFIG.layers, 42);
    const ds = generateSyntheticDataset(400, 1337);
    const splits = stratifiedSplit(ds, 7331);

    const initialEval = evaluateModel(model, splits.validation, topology);

    for (let epoch = 0; epoch < 15; epoch++) {
      for (let i = 0; i < splits.train.length; i += 32) {
        const batch = splits.train.slice(i, i + 32);
        const acc = createZeroGradients(model);
        for (const s of batch) {
          const f = runForwardPass(model, s.features, topology);
          const b = runBackpropagation(model, f, s.label, topology);
          accumulateGradients(acc, b.layerGradients);
        }
        applySgdUpdate(model, acc, 0.08, batch.length);
      }
    }

    const finalEval = evaluateModel(model, splits.validation, topology);
    expect(finalEval.loss).toBeLessThan(initialEval.loss);
    expect(finalEval.accuracy).toBeGreaterThan(initialEval.accuracy);
  });
});

import { computeResponsiveDistanceMultiplier } from '../config/camera.config';

describe('Neural Engine V8 Release & Responsive Framing Audits', () => {
  it('stratified split assigns every generated sample to exactly one disjoint split (700/148/152)', () => {
    const ds = generateSyntheticDataset(1000, TRAINING_CONFIG.datasetSeed);
    const splits = stratifiedSplit(ds, TRAINING_CONFIG.shuffleSeed);

    expect(splits.train.length + splits.validation.length + splits.test.length).toBe(1000);
    // 250 per class: floor(250 * 0.7) = 175 * 4 = 700 train; floor(250 * 0.15) = 37 * 4 = 148 val; remainder 38 * 4 = 152 test
    const testCounts = [0, 0, 0, 0];
    for (const s of splits.test) testCounts[s.label]++;
    expect(testCounts).toEqual([38, 38, 38, 38]);
  });

  it('responsive camera distance multiplier expands on narrow portrait viewports', () => {
    expect(computeResponsiveDistanceMultiplier(1920, 1080)).toBe(1);
    expect(computeResponsiveDistanceMultiplier(390, 844)).toBeGreaterThan(2.0);
    expect(computeResponsiveDistanceMultiplier(320, 568)).toBeGreaterThan(2.0);
  });
});
