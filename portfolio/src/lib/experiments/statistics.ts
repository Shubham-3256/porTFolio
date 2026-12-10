import { clamp, createSeededRng, sampleStandardNormal } from './seededRandom';

export interface HistogramBin {
  readonly index: number;
  readonly start: number;
  readonly end: number;
  readonly midpoint: number;
  readonly count: number;
  readonly density: number;
}

export interface DistributionStats {
  readonly count: number;
  readonly sampleMean: number;
  readonly sampleStdDev: number;
  readonly median: number;
  readonly min: number;
  readonly max: number;
  readonly iqr: number;
}

export const DEFAULT_STATS_CONFIG = {
  seed: 204,
  mean: 0,
  stdDev: 1,
  count: 140,
  binCount: 15,
} as const;

export function generateGaussianSamples({
  seed = DEFAULT_STATS_CONFIG.seed,
  mean = DEFAULT_STATS_CONFIG.mean,
  stdDev = DEFAULT_STATS_CONFIG.stdDev,
  count = DEFAULT_STATS_CONFIG.count,
}: {
  seed?: number;
  mean?: number;
  stdDev?: number;
  count?: number;
} = {}): number[] {
  const rng = createSeededRng(seed);
  const safeCount = Math.round(clamp(count, 10, 500));
  const safeStd = clamp(stdDev, 0.1, 4.0);
  const safeMean = clamp(mean, -5, 5);

  const samples: number[] = [];
  for (let i = 0; i < safeCount; i++) {
    samples.push(safeMean + safeStd * sampleStandardNormal(rng));
  }
  return samples;
}

function quantileSorted(sorted: readonly number[], q: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * clamp(q, 0, 1);
  const base = Math.floor(pos);
  const rest = pos - base;
  const next = sorted[base + 1] ?? sorted[base];
  return sorted[base] + rest * (next - sorted[base]);
}

export function computeDistributionStats(
  samples: readonly number[],
): DistributionStats {
  if (samples.length === 0) {
    return {
      count: 0,
      sampleMean: 0,
      sampleStdDev: 0,
      median: 0,
      min: 0,
      max: 0,
      iqr: 0,
    };
  }

  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i];
  }
  const sampleMean = sum / samples.length;

  let sqDiffSum = 0;
  for (let i = 0; i < samples.length; i++) {
    const diff = samples[i] - sampleMean;
    sqDiffSum += diff * diff;
  }
  const sampleStdDev =
    samples.length > 1 ? Math.sqrt(sqDiffSum / (samples.length - 1)) : 0;

  const sorted = [...samples].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) * 0.5
      : sorted[mid];

  const q1 = quantileSorted(sorted, 0.25);
  const q3 = quantileSorted(sorted, 0.75);

  return {
    count: samples.length,
    sampleMean,
    sampleStdDev,
    median,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    iqr: q3 - q1,
  };
}

export function computeHistogramBins(
  samples: readonly number[],
  binCount = DEFAULT_STATS_CONFIG.binCount,
  fixedMin = -5.5,
  fixedMax = 5.5,
): HistogramBin[] {
  const safeBins = Math.max(4, Math.round(binCount));
  const minVal = fixedMin;
  const maxVal = fixedMax > fixedMin ? fixedMax : fixedMin + 1;
  const binWidth = (maxVal - minVal) / safeBins;

  const counts = new Array<number>(safeBins).fill(0);
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    if (x < minVal) {
      counts[0] += 1;
    } else if (x >= maxVal) {
      counts[safeBins - 1] += 1;
    } else {
      const idx = Math.min(
        safeBins - 1,
        Math.max(0, Math.floor((x - minVal) / binWidth)),
      );
      counts[idx] += 1;
    }
  }

  const n = Math.max(1, samples.length);
  return counts.map((count, index) => {
    const start = minVal + index * binWidth;
    const end = start + binWidth;
    return {
      index,
      start,
      end,
      midpoint: (start + end) * 0.5,
      count,
      density: count / (n * binWidth),
    };
  });
}

export function normalPdf(x: number, mean: number, stdDev: number): number {
  const sigma = Math.max(1e-4, stdDev);
  const z = (x - mean) / sigma;
  return (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
}
