/**
 * Computes z = W * x + b where W is row-major [rows * cols].
 */
export function matVecMulAdd(
  weights: Float64Array,
  input: Float64Array,
  biases: Float64Array,
  rows: number,
  cols: number,
): Float64Array {
  if (input.length !== cols) {
    throw new Error(
      `Dimension mismatch: expected input length ${cols}, got ${input.length}`,
    );
  }
  if (weights.length !== rows * cols) {
    throw new Error(
      `Dimension mismatch: expected weights length ${rows * cols}, got ${weights.length}`,
    );
  }
  if (biases.length !== rows) {
    throw new Error(
      `Dimension mismatch: expected biases length ${rows}, got ${biases.length}`,
    );
  }

  const out = new Float64Array(rows);
  for (let r = 0; r < rows; r++) {
    let sum = biases[r];
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      sum += weights[rowOffset + c] * input[c];
    }
    if (!Number.isFinite(sum)) {
      throw new Error(`Non-finite weighted sum at row ${r}`);
    }
    out[r] = sum;
  }
  return out;
}
