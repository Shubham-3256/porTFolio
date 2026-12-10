import type { NetworkTopology } from '../types';
import { reluDerivative } from './derivatives';
import { categoricalCrossEntropyFromLogits } from './loss';
import type { ForwardPassTrace, NeuralModel } from './model.types';
import type { BackwardPassTrace, LayerGradients } from './training.types';

/**
 * Computes exact analytical gradients via backpropagation for Softmax + Cross-Entropy.
 * Does not mutate model parameters.
 */
export function runBackpropagation(
  model: NeuralModel,
  trace: ForwardPassTrace,
  targetClass: number,
  topology: NetworkTopology,
): BackwardPassTrace {
  const numLayers = model.layers.length;
  const numParamLayers = model.layerParams.length;
  const sampleLoss = categoricalCrossEntropyFromLogits(
    trace.outputLogits,
    targetClass,
  );

  // Extract per-layer activations and pre-activations from trace
  const layerActs: Float64Array[] = model.layers.map((size) => new Float64Array(size));
  const layerPreActs: (Float64Array | null)[] = model.layers.map((size, lIdx) =>
    lIdx === 0 ? null : new Float64Array(size),
  );

  for (let i = 0; i < trace.neuronTraces.length; i++) {
    const nt = trace.neuronTraces[i];
    layerActs[nt.layerIndex][nt.neuronIndex] = nt.activationValue;
    if (nt.layerIndex > 0 && nt.weightedSum !== null) {
      layerPreActs[nt.layerIndex]![nt.neuronIndex] = nt.weightedSum;
    }
  }

  const layerGradients: LayerGradients[] = new Array(numParamLayers);

  // Output layer delta: p - y_onehot
  const outputSize = model.layers[numLayers - 1];
  let delta = new Float64Array(outputSize);
  for (let i = 0; i < outputSize; i++) {
    delta[i] = trace.outputProbabilities[i] - (i === targetClass ? 1 : 0);
  }

  for (let l = numParamLayers - 1; l >= 0; l--) {
    const params = model.layerParams[l];
    const prevAct = layerActs[l];
    const dW = new Float64Array(params.outputSize * params.inputSize);
    const db = new Float64Array(params.outputSize);

    for (let r = 0; r < params.outputSize; r++) {
      const d = delta[r];
      db[r] = d;
      const rowOffset = r * params.inputSize;
      for (let c = 0; c < params.inputSize; c++) {
        dW[rowOffset + c] = d * prevAct[c];
      }
    }

    layerGradients[l] = {
      layerIndex: l,
      dW,
      db,
      delta,
    };

    // Propagate delta to previous hidden layer if l > 0
    if (l > 0) {
      const prevZ = layerPreActs[l]!;
      const nextDelta = new Float64Array(params.inputSize);
      for (let c = 0; c < params.inputSize; c++) {
        let sum = 0;
        for (let r = 0; r < params.outputSize; r++) {
          sum += params.weights[r * params.inputSize + c] * delta[r];
        }
        nextDelta[c] = sum * reluDerivative(prevZ[c]);
      }
      delta = nextDelta;
    }
  }

  // Map gradients to topology neurons and connections for inspection & 3D visualization
  const neuronDeltas = new Float64Array(topology.neurons.length);
  const neuronBiasGradients = new Float64Array(topology.neurons.length);
  for (let i = 0; i < topology.neurons.length; i++) {
    const n = topology.neurons[i];
    if (n.layerIndex > 0) {
      const lg = layerGradients[n.layerIndex - 1];
      neuronDeltas[i] = lg.delta[n.neuronIndex];
      neuronBiasGradients[i] = lg.db[n.neuronIndex];
    }
  }

  const connectionGradients = new Float64Array(topology.connections.length);
  let maxAbsGrad = 0;
  for (let i = 0; i < topology.connections.length; i++) {
    const conn = topology.connections[i];
    const src = topology.neurons[conn.sourceIndex];
    const dst = topology.neurons[conn.targetIndex];
    const lg = layerGradients[conn.sourceLayer];
    const inputSize = model.layerParams[conn.sourceLayer].inputSize;
    const g = lg.dW[dst.neuronIndex * inputSize + src.neuronIndex];
    connectionGradients[i] = g;
    const absG = Math.abs(g);
    if (absG > maxAbsGrad) maxAbsGrad = absG;
  }

  const denom = maxAbsGrad > 0 ? maxAbsGrad : 1;
  const connectionGradientIntensity = new Float64Array(topology.connections.length);
  for (let i = 0; i < topology.connections.length; i++) {
    connectionGradientIntensity[i] = Math.min(
      1,
      Math.abs(connectionGradients[i]) / denom,
    );
  }

  return {
    sampleLabel: targetClass,
    sampleLoss,
    layerGradients,
    connectionGradients,
    connectionGradientIntensity,
    neuronDeltas,
    neuronBiasGradients,
  };
}
