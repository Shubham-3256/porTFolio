import { MODEL_CONFIG } from '@neural-engine/config/model.config';
import { NETWORK_CONFIG } from '@neural-engine/config/network.config';
import { runForwardPass } from '@neural-engine/engine/model/forwardPropagation';
import { createNeuralModel } from '@neural-engine/engine/model/neuralModel';
import { buildNetworkTopology } from '@neural-engine/engine/topology';
import type { ForwardPassTrace, NeuralModel } from '@neural-engine/engine/model/model.types';
import type { NetworkTopology } from '@neural-engine/engine/types';
import { clamp } from './seededRandom';

export interface NeuralLabLayerSummary {
  readonly layerIndex: number;
  readonly label: string;
  readonly neuronCount: number;
  readonly activeCount: number;
  readonly meanActivation: number;
}

export interface NeuralLabEdge {
  readonly id: string;
  readonly sourceLayer: number;
  readonly sourceIndex: number;
  readonly targetIndex: number;
  readonly sourceLocalIndex: number;
  readonly targetLocalIndex: number;
  readonly intensity: number;
  readonly isNegative: boolean;
}

export interface NeuralLabSnapshot {
  readonly topology: NetworkTopology;
  readonly trace: ForwardPassTrace;
  readonly inputs: readonly number[];
  readonly outputProbabilities: readonly number[];
  readonly topClassIndex: number;
  readonly topProbability: number;
  readonly highlightedEdges: readonly NeuralLabEdge[];
  readonly layerSummaries: readonly NeuralLabLayerSummary[];
  readonly totalParameters: number;
}

export const DEFAULT_NEURAL_INPUTS: readonly number[] = [
  ...MODEL_CONFIG.defaultInput,
];

let cachedTopology: NetworkTopology | null = null;
let cachedModel: NeuralModel | null = null;

export function getSharedPortfolioNeuralEngine(): {
  topology: NetworkTopology;
  model: NeuralModel;
} {
  if (!cachedTopology) {
    cachedTopology = buildNetworkTopology(NETWORK_CONFIG);
  }
  if (!cachedModel) {
    cachedModel = createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed);
  }
  return { topology: cachedTopology, model: cachedModel };
}

/**
 * Evaluates a real forward pass through the standalone Neural Engine mathematical core
 * and extracts normalized node/pathway data for lightweight SVG/Canvas lab presentation.
 */
export function evaluateDeepLearningLab(
  rawInputs: readonly number[],
): NeuralLabSnapshot {
  const { topology, model } = getSharedPortfolioNeuralEngine();
  const safeInputs = MODEL_CONFIG.defaultInput.map((fallback, idx) =>
    clamp(rawInputs[idx] ?? fallback, 0, 1),
  );

  const trace = runForwardPass(model, safeInputs, topology);

  const outputTraces = trace.neuronTraces.filter(
    (n) => n.layerIndex === topology.layers.length - 1,
  );
  const outputProbabilities = outputTraces.map((n) => n.activationValue);

  let topClassIndex = 0;
  let topProbability = -1;
  for (let i = 0; i < outputProbabilities.length; i++) {
    if (outputProbabilities[i] > topProbability) {
      topProbability = outputProbabilities[i];
      topClassIndex = i;
    }
  }

  const layerSummaries: NeuralLabLayerSummary[] = topology.layers.map(
    (count, layerIdx) => {
      const nodes = trace.neuronTraces.filter((n) => n.layerIndex === layerIdx);
      const activeCount = nodes.filter((n) => n.activationValue > 0.05).length;
      const meanActivation =
        nodes.length > 0
          ? nodes.reduce((acc, n) => acc + n.activationValue, 0) / nodes.length
          : 0;
      return {
        layerIndex: layerIdx,
        label: NETWORK_CONFIG.layerLabels[layerIdx] ?? `Layer ${layerIdx}`,
        neuronCount: count,
        activeCount,
        meanActivation,
      };
    },
  );

  const highlightedEdges: NeuralLabEdge[] = [];
  for (let i = 0; i < topology.connections.length; i++) {
    const conn = topology.connections[i];
    const cTrace = trace.connectionTraces[i];
    const intensity = cTrace?.visualIntensity ?? 0;
    if (intensity < 0.28) continue;

    highlightedEdges.push({
      id: conn.id,
      sourceLayer: conn.sourceLayer,
      sourceIndex: conn.sourceIndex,
      targetIndex: conn.targetIndex,
      sourceLocalIndex: topology.neurons[conn.sourceIndex]?.neuronIndex ?? 0,
      targetLocalIndex: topology.neurons[conn.targetIndex]?.neuronIndex ?? 0,
      intensity,
      isNegative: (cTrace?.weightedContribution ?? 0) < 0,
    });
  }

  return {
    topology,
    trace,
    inputs: safeInputs,
    outputProbabilities,
    topClassIndex,
    topProbability: Math.max(0, topProbability),
    highlightedEdges,
    layerSummaries,
    totalParameters: model.totalParameters,
  };
}

export function getPreviewNeuronY(localIndex: number, layerCount: number): number {
  const safeCount = Math.max(1, layerCount);
  const clampedIdx = Math.max(0, Math.min(safeCount - 1, localIndex));
  return 22 + ((clampedIdx + 0.5) / safeCount) * 158;
}

export function selectStratifiedPreviewEdges(
  edges: readonly NeuralLabEdge[],
  layerTransitions = 4,
  perTransitionLimit = 16,
): NeuralLabEdge[] {
  const result: NeuralLabEdge[] = [];
  for (let layer = 0; layer < layerTransitions; layer++) {
    const layerEdges = edges
      .filter((e) => e.sourceLayer === layer)
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, perTransitionLimit);
    result.push(...layerEdges);
  }
  return result;
}
