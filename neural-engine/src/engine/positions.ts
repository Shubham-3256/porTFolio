import type { NetworkConfig } from '../config/network.config';
import type { Vec3 } from './types';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Computes balanced 3D coordinates for each neuron so layers are well-separated
 * along X while occupying distinct elliptical/spherical-shell volumes in Y and Z,
 * minimizing visual overlap from oblique camera angles.
 */
export function computeNeuronPosition(
  layerIndex: number,
  neuronIndex: number,
  layerSize: number,
  totalLayers: number,
  config: NetworkConfig,
): Vec3 {
  const halfSpan = ((totalLayers - 1) * config.layerSpacing) / 2;
  const x = layerIndex * config.layerSpacing - halfSpan;

  if (layerSize === 1) {
    return [x, 0, 0];
  }

  // Output layer (4 nodes): crisp vertical-depth diamond arc
  if (layerSize <= 4) {
    const t = (neuronIndex / (layerSize - 1)) * 2 - 1;
    const y = t * 1.75 * config.neuronSpacing;
    const z = (neuronIndex % 2 === 0 ? 1 : -1) * 0.72 * Math.cos(t * 0.9);
    return [x, y, z];
  }

  // Input layer (8 nodes): evenly spaced vertical ellipse in Y-Z
  if (layerSize <= 8) {
    const angle = (neuronIndex / layerSize) * Math.PI * 2 + 0.25;
    const ry = 2.05 * config.neuronSpacing;
    const rz = 1.45 * config.neuronSpacing;
    const y = Math.sin(angle) * ry;
    const z = Math.cos(angle) * rz;
    return [x, y, z];
  }

  // Hidden layers (14, 18, 14): two-zone phyllotaxis disc with smooth Z depth
  const maxRadius =
    (config.baseRadius + Math.sqrt(layerSize) * config.radiusPerNeuron * 2.15) *
    config.neuronSpacing;
  const normalizedIdx = (neuronIndex + 0.5) / layerSize;
  const radius = maxRadius * (0.28 + 0.72 * Math.sqrt(normalizedIdx));
  const angle = neuronIndex * GOLDEN_ANGLE + layerIndex * 0.65;

  const y = Math.sin(angle) * radius * 0.95;
  const zBase = Math.cos(angle) * radius * 0.88;
  const zOffset =
    Math.cos(normalizedIdx * Math.PI) *
    config.depthCurve *
    (layerIndex % 2 === 0 ? 1 : -1);

  return [x, y, zBase + zOffset];
}
