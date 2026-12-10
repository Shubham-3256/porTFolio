/**
 * Numerically stable categorical cross-entropy loss from logits using log-sum-exp.
 */
export function categoricalCrossEntropyFromLogits(
  logits: readonly number[],
  targetClass: number,
): number {
  if (targetClass < 0 || targetClass >= logits.length || !Number.isInteger(targetClass)) {
    throw new Error(`Invalid target class ${targetClass} for ${logits.length} classes`);
  }

  let maxLogit = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    const v = logits[i];
    if (!Number.isFinite(v)) {
      throw new Error(`Non-finite logit at index ${i}: ${v}`);
    }
    if (v > maxLogit) maxLogit = v;
  }

  let sumExp = 0;
  for (let i = 0; i < logits.length; i++) {
    sumExp += Math.exp(logits[i] - maxLogit);
  }

  const logSumExp = maxLogit + Math.log(sumExp);
  const loss = logSumExp - logits[targetClass];

  if (!Number.isFinite(loss)) {
    throw new Error(`Non-finite loss computed: ${loss}`);
  }
  return loss;
}

export function categoricalCrossEntropyFromProbs(
  probabilities: readonly number[],
  targetClass: number,
): number {
  if (targetClass < 0 || targetClass >= probabilities.length) {
    throw new Error(`Invalid target class ${targetClass}`);
  }
  const p = Math.max(1e-15, probabilities[targetClass]);
  return -Math.log(p);
}
