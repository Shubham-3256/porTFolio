import { softmax } from '@neural-engine/engine/model/activations';
import { clamp } from './seededRandom';

export interface AttentionExample {
  readonly tokens: readonly string[];
  readonly dimensionLabels: readonly string[];
  readonly qVectors: readonly (readonly number[])[];
  readonly kVectors: readonly (readonly number[])[];
  readonly vVectors: readonly (readonly number[])[];
}

export interface AttentionResult {
  readonly tokens: readonly string[];
  readonly dimensionLabels: readonly string[];
  readonly dk: number;
  readonly temperature: number;
  readonly qVectors: readonly (readonly number[])[];
  readonly kVectors: readonly (readonly number[])[];
  readonly vVectors: readonly (readonly number[])[];
  readonly rawScores: readonly (readonly number[])[];
  readonly scaledScores: readonly (readonly number[])[];
  readonly attentionWeights: readonly (readonly number[])[];
  readonly contextualOutputs: readonly (readonly number[])[];
}

/**
 * Deterministic educational synthetic 4-D embeddings for scaled dot-product attention.
 * Dimensions represent [Entity, Action, Relation, Salience] (not a pretrained LLM).
 */
export const ATTENTION_DEMO_INPUT: AttentionExample = {
  tokens: ['Model', 'attends', 'to', 'strong', 'neural', 'signals'],
  dimensionLabels: ['d0 · Entity', 'd1 · Action', 'd2 · Context', 'd3 · Salience'],
  qVectors: [
    [1.15, 0.25, 0.45, 0.85], // Model
    [0.55, 1.35, 0.4, 0.9], // attends
    [0.2, 0.65, 1.25, 0.3], // to
    [0.45, 0.15, 0.8, 1.2], // strong
    [1.25, 0.15, 0.6, 0.95], // neural
    [0.95, 0.35, 0.7, 1.3], // signals
  ],
  kVectors: [
    [1.2, 0.1, 0.4, 0.85], // Model
    [0.25, 1.25, 0.55, 0.5], // attends
    [0.1, 0.5, 1.15, 0.25], // to
    [0.3, 0.2, 0.75, 1.15], // strong
    [1.35, 0.15, 0.5, 0.95], // neural
    [1.05, 0.45, 0.75, 1.4], // signals
  ],
  vVectors: [
    [0.92, 0.15, 0.38, 0.74],
    [0.24, 0.94, 0.52, 0.6],
    [0.12, 0.36, 0.88, 0.25],
    [0.35, 0.22, 0.64, 0.9],
    [0.86, 0.18, 0.72, 0.88],
    [0.78, 0.42, 0.84, 0.96],
  ],
};

export const DEFAULT_ATTENTION_TEMPERATURE = 0.85;

export function stableSoftmax(logits: readonly number[]): number[] {
  return Array.from(softmax(logits));
}

function dotProduct(a: readonly number[], b: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

/**
 * Evaluates Attention(Q, K, V) = softmax((Q K^T) / (sqrt(d_k) * temperature)) V.
 */
export function computeScaledDotProductAttention({
  example = ATTENTION_DEMO_INPUT,
  temperature = DEFAULT_ATTENTION_TEMPERATURE,
}: {
  example?: AttentionExample;
  temperature?: number;
} = {}): AttentionResult {
  const safeTemp = clamp(temperature, 0.25, 2.5);
  const dk = Math.max(1, example.kVectors[0]?.length ?? 4);
  const scale = Math.sqrt(dk) * safeTemp;
  const n = example.tokens.length;
  const dv = example.vVectors[0]?.length ?? dk;

  const rawScores: number[][] = [];
  const scaledScores: number[][] = [];
  const attentionWeights: number[][] = [];
  const contextualOutputs: number[][] = [];

  for (let i = 0; i < n; i++) {
    const q = example.qVectors[i];
    const rowRaw: number[] = [];
    const rowScaled: number[] = [];

    for (let j = 0; j < n; j++) {
      const k = example.kVectors[j];
      const dot = dotProduct(q, k);
      rowRaw.push(dot);
      rowScaled.push(dot / scale);
    }

    const rowProbs = stableSoftmax(rowScaled);
    rawScores.push(rowRaw);
    scaledScores.push(rowScaled);
    attentionWeights.push(rowProbs);

    const outVec = new Array<number>(dv).fill(0);
    for (let j = 0; j < n; j++) {
      const w = rowProbs[j];
      const v = example.vVectors[j];
      for (let d = 0; d < dv; d++) {
        outVec[d] += w * v[d];
      }
    }
    contextualOutputs.push(outVec);
  }

  return {
    tokens: example.tokens,
    dimensionLabels: example.dimensionLabels,
    dk,
    temperature: safeTemp,
    qVectors: example.qVectors,
    kVectors: example.kVectors,
    vVectors: example.vVectors,
    rawScores,
    scaledScores,
    attentionWeights,
    contextualOutputs,
  };
}
