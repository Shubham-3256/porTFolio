/**
 * Derivative of ReLU(z). By convention, ReLU'(0) = 0.
 */
export function reluDerivative(z: number): number {
  if (!Number.isFinite(z)) {
    throw new Error(`Non-finite input to reluDerivative: ${z}`);
  }
  return z > 0 ? 1 : 0;
}
