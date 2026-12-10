export type Vec3 = [number, number, number];

export interface NeuronNode {
  readonly id: string;
  readonly layerIndex: number;
  readonly neuronIndex: number;
  readonly layerLabel: string;
  readonly position: Vec3;
  readonly baseColor: string;
  /** Placeholder for future forward-propagation activation values */
  readonly activation: number | null;
  /** Placeholder for future learned bias */
  readonly bias: number | null;
}

export interface NeuralConnection {
  readonly id: string;
  readonly sourceId: string;
  readonly targetId: string;
  readonly sourceIndex: number;
  readonly targetIndex: number;
  readonly sourceLayer: number;
  readonly targetLayer: number;
  /** Placeholder for future learned synaptic weight */
  readonly weight: number | null;
}

export interface NeuronAdjacency {
  readonly incomingConnectionIndices: number[];
  readonly outgoingConnectionIndices: number[];
  readonly connectedNeuronIndices: Set<number>;
}

export interface NetworkTopology {
  readonly layers: readonly number[];
  readonly neurons: readonly NeuronNode[];
  readonly connections: readonly NeuralConnection[];
  readonly neuronIndexById: ReadonlyMap<string, number>;
  readonly adjacencyByNeuronIndex: readonly NeuronAdjacency[];
}
