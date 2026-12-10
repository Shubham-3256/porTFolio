import { clamp, createSeededRng, sampleStandardNormal } from './seededRandom';

export interface MicPosition2D {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

export interface LocalizationSample {
  readonly tick: number;
  readonly t: number;
  readonly truePos: { readonly x: number; readonly y: number };
  readonly estimatedPos: { readonly x: number; readonly y: number };
  readonly instantaneousError: number;
  readonly noisyRangeDiffs: readonly number[];
}

export interface AcousticSimulationSummary {
  readonly meanError: number;
  readonly rmse: number;
  readonly maxError: number;
  readonly latestError: number;
}

export const ACOUSTIC_FIELD = {
  min: -13.5,
  max: 13.5,
  speedOfSoundMps: 343,
} as const;

export const MICROPHONE_ARRAY: readonly MicPosition2D[] = [
  { id: 'M0 (Ref)', x: -9.5, y: -8.5 },
  { id: 'M1', x: 9.8, y: -8.2 },
  { id: 'M2', x: 9.2, y: 8.8 },
  { id: 'M3', x: -8.9, y: 8.6 },
];

export const DEFAULT_ACOUSTIC_CONFIG = {
  seed: 407,
  noiseMeters: 0.35,
  speedMultiplier: 1.0,
  dt: 0.22,
} as const;

/**
 * Smooth parametric ground-truth synthetic source path inside microphone perimeter.
 */
export function getGroundTruthPosition(t: number): { x: number; y: number } {
  const x = 7.4 * Math.sin(t * 0.72);
  const y = 5.4 * Math.sin(t * 1.44) * 0.8 + 1.8 * Math.cos(t * 0.48);
  return { x, y };
}

function dist2D(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

export function simulateNoisyRangeDifferences(
  truePos: { readonly x: number; readonly y: number },
  mics: readonly MicPosition2D[],
  noiseMeters: number,
  seed: number,
): number[] {
  const rng = createSeededRng(seed);
  const d0 = dist2D(truePos.x, truePos.y, mics[0].x, mics[0].y);
  const diffs: number[] = [0];
  const safeNoise = clamp(noiseMeters, 0, 2.5);

  for (let k = 1; k < mics.length; k++) {
    const dk = dist2D(truePos.x, truePos.y, mics[k].x, mics[k].y);
    const trueDiff = dk - d0;
    const noisyDiff = trueDiff + sampleStandardNormal(rng) * safeNoise;
    diffs.push(noisyDiff);
  }

  return diffs;
}

/**
 * Solves 2D TDOA range-difference nonlinear least squares via damped Gauss-Newton.
 * Minimizes sum_{k=1..M-1} [ (||p - M_k|| - ||p - M_0||) - delta_d_k ]^2.
 */
export function estimatePositionTDOA(
  rangeDiffs: readonly number[],
  mics: readonly MicPosition2D[] = MICROPHONE_ARRAY,
  initialGuess: { readonly x: number; readonly y: number } = { x: 0, y: 0 },
  iterations = 10,
): { x: number; y: number } {
  let px = clamp(initialGuess.x, ACOUSTIC_FIELD.min + 1, ACOUSTIC_FIELD.max - 1);
  let py = clamp(initialGuess.y, ACOUSTIC_FIELD.min + 1, ACOUSTIC_FIELD.max - 1);
  const damping = 0.02;

  for (let iter = 0; iter < iterations; iter++) {
    const d0 = Math.max(0.05, dist2D(px, py, mics[0].x, mics[0].y));
    const g0x = (px - mics[0].x) / d0;
    const g0y = (py - mics[0].y) / d0;

    let h00 = damping;
    let h01 = 0;
    let h11 = damping;
    let b0 = 0;
    let b1 = 0;

    for (let k = 1; k < mics.length; k++) {
      const dk = Math.max(0.05, dist2D(px, py, mics[k].x, mics[k].y));
      const gkx = (px - mics[k].x) / dk;
      const gky = (py - mics[k].y) / dk;

      const jx = gkx - g0x;
      const jy = gky - g0y;
      const residual = dk - d0 - (rangeDiffs[k] ?? 0);

      h00 += jx * jx;
      h01 += jx * jy;
      h11 += jy * jy;
      b0 += jx * residual;
      b1 += jy * residual;
    }

    const det = h00 * h11 - h01 * h01;
    if (Math.abs(det) < 1e-9) break;

    const dx = (h11 * b0 - h01 * b1) / det;
    const dy = (h00 * b1 - h01 * b0) / det;

    px = clamp(px - clamp(dx, -3, 3), ACOUSTIC_FIELD.min + 0.5, ACOUSTIC_FIELD.max - 0.5);
    py = clamp(py - clamp(dy, -3, 3), ACOUSTIC_FIELD.min + 0.5, ACOUSTIC_FIELD.max - 0.5);

    if (Math.hypot(dx, dy) < 1e-4) break;
  }

  return { x: px, y: py };
}

export function stepAcousticLocalization({
  tick,
  t,
  noiseMeters,
  baseSeed = DEFAULT_ACOUSTIC_CONFIG.seed,
  previousEstimate,
}: {
  tick: number;
  t: number;
  noiseMeters: number;
  baseSeed?: number;
  previousEstimate?: { readonly x: number; readonly y: number };
}): LocalizationSample {
  const truePos = getGroundTruthPosition(t);
  const noisyRangeDiffs = simulateNoisyRangeDifferences(
    truePos,
    MICROPHONE_ARRAY,
    noiseMeters,
    baseSeed + tick * 31,
  );
  const estimatedPos = estimatePositionTDOA(
    noisyRangeDiffs,
    MICROPHONE_ARRAY,
    previousEstimate ?? { x: 0, y: 0 },
  );
  const instantaneousError = dist2D(
    truePos.x,
    truePos.y,
    estimatedPos.x,
    estimatedPos.y,
  );

  return {
    tick,
    t,
    truePos,
    estimatedPos,
    instantaneousError,
    noisyRangeDiffs,
  };
}

export function computeAcousticSummary(
  history: readonly LocalizationSample[],
): AcousticSimulationSummary {
  if (history.length === 0) {
    return { meanError: 0, rmse: 0, maxError: 0, latestError: 0 };
  }

  let sum = 0;
  let sqSum = 0;
  let maxErr = 0;

  for (let i = 0; i < history.length; i++) {
    const err = history[i].instantaneousError;
    sum += err;
    sqSum += err * err;
    if (err > maxErr) maxErr = err;
  }

  return {
    meanError: sum / history.length,
    rmse: Math.sqrt(sqSum / history.length),
    maxError: maxErr,
    latestError: history[history.length - 1].instantaneousError,
  };
}
