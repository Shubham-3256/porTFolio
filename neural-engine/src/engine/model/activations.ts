export function relu(x: number): number {
  if (!Number.isFinite(x)) {
    throw new Error(`Invalid non-finite input to ReLU: ${x}`);
  }
  return x > 0 ? x : 0;
}

export function reluVector(z: Float64Array): Float64Array {
  const out = new Float64Array(z.length);
  for (let i = 0; i < z.length; i++) {
    out[i] = relu(z[i]);
  }
  return out;
}

/**
 * Numerically stable Softmax: subtracts max(logits) before exponentiation.
 */
export function softmax(logits: Float64Array | readonly number[]): Float64Array {
  if (logits.length === 0) {
    throw new Error('Softmax requires at least one logit');
  }

  let maxLogit = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    const v = logits[i];
    if (!Number.isFinite(v)) {
      throw new Error(`Invalid non-finite logit at index ${i}: ${v}`);
    }
    if (v > maxLogit) {
      maxLogit = v;
    }
  }

  const exps = new Float64Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) {
    const e = Math.exp(logits[i] - maxLogit);
    exps[i] = e;
    sum += e;
  }

  if (!Number.isFinite(sum) || sum <= 0) {
    throw new Error('Softmax normalization sum is invalid');
  }

  for (let i = 0; i < exps.length; i++) {
    exps[i] /= sum;
  }

  return exps;
}
