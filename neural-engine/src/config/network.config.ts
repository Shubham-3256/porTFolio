export interface NetworkConfig {
  readonly layers: readonly number[];
  readonly layerLabels: readonly string[];
  readonly layerSpacing: number;
  readonly baseRadius: number;
  readonly radiusPerNeuron: number;
  readonly neuronSpacing: number;
  readonly depthCurve: number;
  readonly outputRadiusMultiplier: number;
}

export const NETWORK_CONFIG: NetworkConfig = {
  layers: [8, 14, 18, 14, 4],
  layerLabels: ['Input', 'Hidden I', 'Hidden II', 'Hidden III', 'Output'],
  layerSpacing: 3.35,
  baseRadius: 1.75,
  radiusPerNeuron: 0.16,
  neuronSpacing: 1.0,
  depthCurve: 0.85,
  outputRadiusMultiplier: 1.32,
};
