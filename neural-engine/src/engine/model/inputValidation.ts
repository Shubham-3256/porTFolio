import { INPUT_CONFIG } from '../../config/input.config';

export function clampInputValue(
  value: number,
  min = INPUT_CONFIG.min,
  max = INPUT_CONFIG.max,
): number {
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid non-finite input value: ${value}`);
  }
  return Math.max(min, Math.min(max, value));
}

export function validateInputVector(
  values: readonly number[],
  expectedLength: number,
  min = INPUT_CONFIG.min,
  max = INPUT_CONFIG.max,
): number[] {
  if (values.length !== expectedLength) {
    throw new Error(
      `Expected ${expectedLength} input values, received ${values.length}`,
    );
  }
  return values.map((v, idx) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      throw new Error(`Invalid input at index ${idx}: ${v}`);
    }
    if (v < min || v > max) {
      throw new Error(
        `Input at index ${idx} (${v}) is outside [${min}, ${max}]`,
      );
    }
    return Number(v.toFixed(4));
  });
}
