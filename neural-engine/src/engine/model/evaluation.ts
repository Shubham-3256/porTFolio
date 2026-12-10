import type { NetworkTopology } from '../types';
import { runForwardPass } from './forwardPropagation';
import { categoricalCrossEntropyFromLogits } from './loss';
import type { NeuralModel } from './model.types';
import type { DatasetSample, EvaluationResult } from './training.types';

export function evaluateModel(
  model: NeuralModel,
  samples: readonly DatasetSample[],
  topology: NetworkTopology,
): EvaluationResult {
  const numClasses = model.layers[model.layers.length - 1];
  const confusionMatrix = Array.from({ length: numClasses }, () =>
    new Array<number>(numClasses).fill(0),
  );
  const classCounts = new Array<number>(numClasses).fill(0);

  if (samples.length === 0) {
    return {
      loss: 0,
      accuracy: 0,
      confusionMatrix,
      classCounts,
      totalSamples: 0,
    };
  }

  let totalLoss = 0;
  let correct = 0;

  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const trace = runForwardPass(model, s.features, topology);
    totalLoss += categoricalCrossEntropyFromLogits(trace.outputLogits, s.label);
    if (trace.predictedClass === s.label) {
      correct++;
    }
    classCounts[s.label]++;
    confusionMatrix[s.label][trace.predictedClass]++;
  }

  return {
    loss: totalLoss / samples.length,
    accuracy: correct / samples.length,
    confusionMatrix,
    classCounts,
    totalSamples: samples.length,
  };
}
