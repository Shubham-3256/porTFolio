import { createSeededRng, sampleNormal } from '../model/initialization';
import type { DatasetSample } from '../model/training.types';

/**
 * Four distinguishable but overlapping 8D class prototypes in [0, 1].
 * Class 0: High first-pair features
 * Class 1: High second-pair features
 * Class 2: High third-pair features
 * Class 3: High fourth-pair features
 */
const CLASS_PROTOTYPES: readonly (readonly number[])[] = [
  [0.82, 0.78, 0.25, 0.22, 0.30, 0.28, 0.24, 0.26],
  [0.24, 0.26, 0.80, 0.76, 0.28, 0.24, 0.30, 0.22],
  [0.28, 0.22, 0.26, 0.30, 0.80, 0.78, 0.24, 0.25],
  [0.25, 0.30, 0.22, 0.28, 0.24, 0.26, 0.82, 0.78],
];

export function generateSyntheticDataset(
  totalSamples: number,
  seed: number,
  noiseStd = 0.18,
): DatasetSample[] {
  if (!Number.isInteger(totalSamples) || totalSamples < 4) {
    throw new Error(`Dataset size must be an integer >= 4, got ${totalSamples}`);
  }

  const rng = createSeededRng(seed);
  const numClasses = CLASS_PROTOTYPES.length;
  const samples: DatasetSample[] = [];

  for (let i = 0; i < totalSamples; i++) {
    const label = i % numClasses;
    const proto = CLASS_PROTOTYPES[label];
    const features = proto.map((mu) => {
      const val = mu + sampleNormal(rng) * noiseStd;
      return Number(Math.max(0, Math.min(1, val)).toFixed(4));
    });
    samples.push({ id: i, features, label });
  }

  return samples;
}
