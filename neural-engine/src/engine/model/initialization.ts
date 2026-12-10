/**
 * Deterministic Mulberry32 PRNG.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic standard normal sample via Box-Muller transform.
 */
export function sampleNormal(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * He initialization for ReLU layers: std = sqrt(2 / fanIn).
 * Variance-scaled initialization for linear/softmax output: std = sqrt(1 / fanIn).
 */
export function initializeWeights(
  rows: number,
  cols: number,
  fanIn: number,
  isRelu: boolean,
  rng: () => number,
): Float64Array {
  const std = isRelu ? Math.sqrt(2 / fanIn) : Math.sqrt(1 / fanIn);
  const weights = new Float64Array(rows * cols);
  for (let i = 0; i < weights.length; i++) {
    weights[i] = sampleNormal(rng) * std;
  }
  return weights;
}
