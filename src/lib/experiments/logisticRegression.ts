import { clamp, createSeededRng, sampleStandardNormal } from './seededRandom';

export interface DataPoint2D {
  readonly id: number;
  readonly x1: number;
  readonly x2: number;
  readonly label: 0 | 1;
}

export interface LogisticParams {
  readonly w1: number;
  readonly w2: number;
  readonly bias: number;
}

export interface LogisticMetricSnapshot {
  readonly epoch: number;
  readonly loss: number;
  readonly accuracy: number;
}

export interface LogisticTrainingState {
  readonly params: LogisticParams;
  readonly epoch: number;
  readonly loss: number;
  readonly accuracy: number;
  readonly history: readonly LogisticMetricSnapshot[];
}

export const LOGISTIC_DOMAIN = {
  min: -3.2,
  max: 3.2,
} as const;

export const DEFAULT_LOGISTIC_CONFIG = {
  seed: 101,
  separation: 1.85,
  noise: 0.68,
  learningRate: 0.28,
  samplesPerClass: 28,
} as const;

/**
 * Numerically stable logistic sigmoid avoiding exp overflow for extreme inputs.
 */
export function stableSigmoid(z: number): number {
  if (!Number.isFinite(z)) {
    return z > 0 ? 1 : 0;
  }
  if (z >= 0) {
    const expNeg = Math.exp(-z);
    return 1 / (1 + expNeg);
  }
  const expPos = Math.exp(z);
  return expPos / (1 + expPos);
}

export function predictProbability(
  params: LogisticParams,
  x1: number,
  x2: number,
): number {
  return stableSigmoid(params.w1 * x1 + params.w2 * x2 + params.bias);
}

export function generateBinaryDataset({
  seed = DEFAULT_LOGISTIC_CONFIG.seed,
  separation = DEFAULT_LOGISTIC_CONFIG.separation,
  noise = DEFAULT_LOGISTIC_CONFIG.noise,
  samplesPerClass = DEFAULT_LOGISTIC_CONFIG.samplesPerClass,
}: {
  seed?: number;
  separation?: number;
  noise?: number;
  samplesPerClass?: number;
} = {}): DataPoint2D[] {
  const rng = createSeededRng(seed);
  const points: DataPoint2D[] = [];
  const halfSep = clamp(separation, 0.3, 3.0) * 0.5;
  const clampedNoise = clamp(noise, 0.1, 1.8);

  const centers: readonly { cx: number; cy: number; label: 0 | 1 }[] = [
    { cx: -halfSep, cy: -halfSep * 0.85, label: 0 },
    { cx: halfSep, cy: halfSep * 0.85, label: 1 },
  ];

  let nextId = 0;
  for (const cluster of centers) {
    for (let i = 0; i < samplesPerClass; i++) {
      const rawX1 = cluster.cx + sampleStandardNormal(rng) * clampedNoise;
      const rawX2 = cluster.cy + sampleStandardNormal(rng) * clampedNoise;
      points.push({
        id: nextId++,
        x1: clamp(rawX1, LOGISTIC_DOMAIN.min + 0.12, LOGISTIC_DOMAIN.max - 0.12),
        x2: clamp(rawX2, LOGISTIC_DOMAIN.min + 0.12, LOGISTIC_DOMAIN.max - 0.12),
        label: cluster.label,
      });
    }
  }

  return points;
}

export function evaluateLogisticModel(
  params: LogisticParams,
  points: readonly DataPoint2D[],
): { loss: number; accuracy: number } {
  if (points.length === 0) {
    return { loss: 0, accuracy: 0 };
  }

  const eps = 1e-12;
  let totalLoss = 0;
  let correct = 0;

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    const pRaw = predictProbability(params, pt.x1, pt.x2);
    const p = clamp(pRaw, eps, 1 - eps);
    totalLoss += -(pt.label * Math.log(p) + (1 - pt.label) * Math.log(1 - p));
    const pred = pRaw >= 0.5 ? 1 : 0;
    if (pred === pt.label) {
      correct++;
    }
  }

  return {
    loss: totalLoss / points.length,
    accuracy: correct / points.length,
  };
}

export function createInitialLogisticState(
  points: readonly DataPoint2D[],
): LogisticTrainingState {
  // Initial slightly tilted near-unfit hyperplane so gradient descent visibly aligns it
  const initialParams: LogisticParams = {
    w1: -0.25,
    w2: 0.25,
    bias: 0,
  };
  const metrics = evaluateLogisticModel(initialParams, points);
  return {
    params: initialParams,
    epoch: 0,
    loss: metrics.loss,
    accuracy: metrics.accuracy,
    history: [{ epoch: 0, loss: metrics.loss, accuracy: metrics.accuracy }],
  };
}

export function stepLogisticGradientDescent(
  state: LogisticTrainingState,
  points: readonly DataPoint2D[],
  learningRate: number,
  steps = 1,
): LogisticTrainingState {
  if (points.length === 0 || steps <= 0) return state;

  const lr = clamp(learningRate, 0.01, 2.0);
  let { w1, w2, bias } = state.params;
  let epoch = state.epoch;
  const history = [...state.history];

  for (let s = 0; s < steps; s++) {
    let gradW1 = 0;
    let gradW2 = 0;
    let gradB = 0;

    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      const err = predictProbability({ w1, w2, bias }, pt.x1, pt.x2) - pt.label;
      gradW1 += err * pt.x1;
      gradW2 += err * pt.x2;
      gradB += err;
    }

    const invN = 1 / points.length;
    w1 -= lr * gradW1 * invN;
    w2 -= lr * gradW2 * invN;
    bias -= lr * gradB * invN;
    epoch += 1;
  }

  const nextParams: LogisticParams = { w1, w2, bias };
  const evalMetrics = evaluateLogisticModel(nextParams, points);
  history.push({
    epoch,
    loss: evalMetrics.loss,
    accuracy: evalMetrics.accuracy,
  });

  const maxHistory = 64;
  const trimmedHistory =
    history.length > maxHistory ? history.slice(history.length - maxHistory) : history;

  return {
    params: nextParams,
    epoch,
    loss: evalMetrics.loss,
    accuracy: evalMetrics.accuracy,
    history: trimmedHistory,
  };
}

/**
 * Computes clipped line segment endpoints for w1*x1 + w2*x2 + bias = 0 inside domain box.
 */
export function getDecisionBoundarySegment(
  params: LogisticParams,
  min = LOGISTIC_DOMAIN.min,
  max = LOGISTIC_DOMAIN.max,
): { x1A: number; x2A: number; x1B: number; x2B: number } | null {
  const { w1, w2, bias } = params;
  const norm = Math.hypot(w1, w2);
  if (norm < 1e-6) return null;

  const intersections: { x1: number; x2: number }[] = [];

  if (Math.abs(w2) > 1e-6) {
    const x2AtMin = (-bias - w1 * min) / w2;
    if (x2AtMin >= min && x2AtMin <= max) {
      intersections.push({ x1: min, x2: x2AtMin });
    }
    const x2AtMax = (-bias - w1 * max) / w2;
    if (x2AtMax >= min && x2AtMax <= max) {
      intersections.push({ x1: max, x2: x2AtMax });
    }
  }

  if (Math.abs(w1) > 1e-6) {
    const x1AtMin = (-bias - w2 * min) / w1;
    if (x1AtMin > min && x1AtMin < max) {
      intersections.push({ x1: x1AtMin, x2: min });
    }
    const x1AtMax = (-bias - w2 * max) / w1;
    if (x1AtMax > min && x1AtMax < max) {
      intersections.push({ x1: x1AtMax, x2: max });
    }
  }

  if (intersections.length < 2) return null;
  return {
    x1A: intersections[0].x1,
    x2A: intersections[0].x2,
    x1B: intersections[1].x1,
    x2B: intersections[1].x2,
  };
}
