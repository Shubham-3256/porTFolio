import type { NetworkConfig } from '../config/network.config';
import { THEME_PALETTES } from '../config/visual.config';
import { computeNeuronPosition } from './positions';
import type {
  NetworkTopology,
  NeuralConnection,
  NeuronAdjacency,
  NeuronNode,
} from './types';

export function formatNeuronId(layerIndex: number, neuronIndex: number): string {
  return `L${layerIndex}-N${neuronIndex}`;
}

export function formatConnectionId(sourceId: string, targetId: string): string {
  return `${sourceId}->${targetId}`;
}

export function buildNetworkTopology(config: NetworkConfig): NetworkTopology {
  const neurons: NeuronNode[] = [];
  const connections: NeuralConnection[] = [];
  const neuronIndexById = new Map<string, number>();
  const layerStartIndices: number[] = [];

  const totalLayers = config.layers.length;
  const defaultColors = THEME_PALETTES.dark.layerColors;

  for (let layerIdx = 0; layerIdx < totalLayers; layerIdx++) {
    const layerSize = config.layers[layerIdx];
    layerStartIndices.push(neurons.length);

    const baseColor = defaultColors[layerIdx % defaultColors.length];
    const layerLabel = config.layerLabels[layerIdx] ?? `Layer ${layerIdx}`;

    for (let neuronIdx = 0; neuronIdx < layerSize; neuronIdx++) {
      const id = formatNeuronId(layerIdx, neuronIdx);
      const position = computeNeuronPosition(
        layerIdx,
        neuronIdx,
        layerSize,
        totalLayers,
        config,
      );

      neuronIndexById.set(id, neurons.length);
      neurons.push({
        id,
        layerIndex: layerIdx,
        neuronIndex: neuronIdx,
        layerLabel,
        position,
        baseColor,
        activation: null,
        bias: null,
      });
    }
  }

  const adjacencyByNeuronIndex: NeuronAdjacency[] = neurons.map(() => ({
    incomingConnectionIndices: [],
    outgoingConnectionIndices: [],
    connectedNeuronIndices: new Set<number>(),
  }));

  for (let layerIdx = 0; layerIdx < totalLayers - 1; layerIdx++) {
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
        const connectionIndex = connections.length;

        connections.push({
          id: formatConnectionId(sourceNeuron.id, targetNeuron.id),
          sourceId: sourceNeuron.id,
          targetId: targetNeuron.id,
          sourceIndex,
          targetIndex,
          sourceLayer: layerIdx,
          targetLayer: layerIdx + 1,
          weight: null,
        });

        adjacencyByNeuronIndex[sourceIndex].outgoingConnectionIndices.push(
          connectionIndex,
        );
        adjacencyByNeuronIndex[sourceIndex].connectedNeuronIndices.add(targetIndex);

        adjacencyByNeuronIndex[targetIndex].incomingConnectionIndices.push(
          connectionIndex,
        );
        adjacencyByNeuronIndex[targetIndex].connectedNeuronIndices.add(sourceIndex);
      }
    }
  }

  return {
    layers: config.layers,
    neurons,
    connections,
    neuronIndexById,
    adjacencyByNeuronIndex,
  };
}
