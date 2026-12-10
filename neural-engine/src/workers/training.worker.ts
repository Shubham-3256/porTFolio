import { NETWORK_CONFIG } from '../config/network.config';
import { shuffleDeterministically } from '../engine/dataset/datasetSplit';
import { runBackpropagation } from '../engine/model/backpropagation';
import { evaluateModel } from '../engine/model/evaluation';
import { runForwardPass } from '../engine/model/forwardPropagation';
import { categoricalCrossEntropyFromLogits } from '../engine/model/loss';
import type { NeuralModel } from '../engine/model/model.types';
import {
  accumulateGradients,
  applySgdUpdate,
  createZeroGradients,
} from '../engine/model/optimizer';
import type { DatasetSample, EpochMetrics } from '../engine/model/training.types';
import { buildNetworkTopology } from '../engine/topology';

export type WorkerInMessage =
  | {
      type: 'start';
      model: NeuralModel;
      trainSamples: readonly DatasetSample[];
      valSamples: readonly DatasetSample[];
      learningRate: number;
      batchSize: number;
      epochs: number;
      shuffleSeed: number;
      startEpoch: number;
      parameterVersion: number;
    }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'stop' };

export type WorkerOutMessage =
  | {
      type: 'epoch';
      metrics: EpochMetrics;
      model: NeuralModel;
      parameterVersion: number;
      batchProgress: number;
    }
  | {
      type: 'completed';
      model: NeuralModel;
      parameterVersion: number;
    }
  | {
      type: 'paused';
      epoch: number;
      model: NeuralModel;
      parameterVersion: number;
    }
  | {
      type: 'stopped';
    }
  | {
      type: 'error';
      message: string;
    };

const topology = buildNetworkTopology(NETWORK_CONFIG);
let isPaused = false;
let isStopped = false;

self.onmessage = (event: MessageEvent<WorkerInMessage>) => {
  const msg = event.data;

  if (msg.type === 'pause') {
    isPaused = true;
    return;
  }
  if (msg.type === 'resume') {
    isPaused = false;
    return;
  }
  if (msg.type === 'stop') {
    isStopped = true;
    isPaused = false;
    return;
  }

  if (msg.type === 'start') {
    isPaused = false;
    isStopped = false;
    runTrainingLoop(msg);
  }
};

function runTrainingLoop(
  cfg: Extract<WorkerInMessage, { type: 'start' }>,
): void {
  const {
    model,
    trainSamples,
    valSamples,
    learningRate,
    batchSize,
    epochs,
    shuffleSeed,
  } = cfg;

  let currentEpoch = cfg.startEpoch;
  let paramVersion = cfg.parameterVersion;
  const startTime = performance.now();

  function stepEpoch() {
    if (isStopped) {
      self.postMessage({ type: 'stopped' } satisfies WorkerOutMessage);
      return;
    }

    if (isPaused) {
      self.postMessage({
        type: 'paused',
        epoch: currentEpoch,
        model,
        parameterVersion: paramVersion,
      } satisfies WorkerOutMessage);
      setTimeout(stepEpoch, 60);
      return;
    }

    if (currentEpoch >= epochs) {
      self.postMessage({
        type: 'completed',
        model,
        parameterVersion: paramVersion,
      } satisfies WorkerOutMessage);
      return;
    }

    try {
      const shuffled = shuffleDeterministically(
        trainSamples,
        shuffleSeed + currentEpoch * 31,
      );
      let epochLoss = 0;
      let epochCorrect = 0;

      for (let i = 0; i < shuffled.length; i += batchSize) {
        if (isStopped) break;
        const batch = shuffled.slice(i, i + batchSize);
        const accGrads = createZeroGradients(model);

        for (let b = 0; b < batch.length; b++) {
          const sample = batch[b];
          const fTrace = runForwardPass(model, sample.features, topology);
          epochLoss += categoricalCrossEntropyFromLogits(
            fTrace.outputLogits,
            sample.label,
          );
          if (fTrace.predictedClass === sample.label) {
            epochCorrect++;
          }
          const bTrace = runBackpropagation(
            model,
            fTrace,
            sample.label,
            topology,
          );
          accumulateGradients(accGrads, bTrace.layerGradients);
        }

        applySgdUpdate(model, accGrads, learningRate, batch.length);
        paramVersion++;
      }

      if (isStopped) {
        self.postMessage({ type: 'stopped' } satisfies WorkerOutMessage);
        return;
      }

      const valEval = evaluateModel(model, valSamples, topology);
      currentEpoch++;

      const metrics: EpochMetrics = {
        epoch: currentEpoch,
        trainLoss: epochLoss / shuffled.length,
        trainAccuracy: epochCorrect / shuffled.length,
        valLoss: valEval.loss,
        valAccuracy: valEval.accuracy,
        elapsedMs: Math.round(performance.now() - startTime),
      };

      self.postMessage({
        type: 'epoch',
        metrics,
        model,
        parameterVersion: paramVersion,
        batchProgress: 1,
      } satisfies WorkerOutMessage);

      setTimeout(stepEpoch, 0);
    } catch (err) {
      self.postMessage({
        type: 'error',
        message: err instanceof Error ? err.message : 'Training error',
      } satisfies WorkerOutMessage);
    }
  }

  setTimeout(stepEpoch, 0);
}
