import { createSeededRng } from '../model/initialization';
import type { DatasetSample, DatasetSplits } from '../model/training.types';

export function shuffleDeterministically<T>(
  items: readonly T[],
  seed: number,
): T[] {
  const arr = [...items];
  const rng = createSeededRng(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Deterministic stratified 70% train / 15% validation / 15% test split.
 */
export function stratifiedSplit(
  samples: readonly DatasetSample[],
  seed: number,
): DatasetSplits {
  const byClass = new Map<number, DatasetSample[]>();
  for (const s of samples) {
    const bucket = byClass.get(s.label);
    if (bucket) bucket.push(s);
    else byClass.set(s.label, [s]);
  }

  const train: DatasetSample[] = [];
  const validation: DatasetSample[] = [];
  const test: DatasetSample[] = [];

  for (const [cls, bucket] of byClass.entries()) {
    const shuffled = shuffleDeterministically(bucket, seed + cls * 97);
    const n = shuffled.length;
    const nTrain = Math.floor(n * 0.7);
    const nVal = Math.floor(n * 0.15);

    train.push(...shuffled.slice(0, nTrain));
    validation.push(...shuffled.slice(nTrain, nTrain + nVal));
    test.push(...shuffled.slice(nTrain + nVal));
  }

  return {
    train: shuffleDeterministically(train, seed + 1),
    validation: shuffleDeterministically(validation, seed + 2),
    test: shuffleDeterministically(test, seed + 3),
  };
}
