import type { ForwardPassTrace } from './model.types';

export interface InferenceRecord {
  readonly id: string;
  readonly input: readonly number[];
  readonly probabilities: readonly number[];
  readonly predictedClass: number;
  readonly timestamp: number;
  readonly trace: ForwardPassTrace;
}

export function createInferenceRecord(
  sequenceNumber: number,
  trace: ForwardPassTrace,
  timestamp = Date.now(),
): InferenceRecord {
  return {
    id: `INF-${String(sequenceNumber).padStart(3, '0')}`,
    input: trace.input,
    probabilities: trace.outputProbabilities,
    predictedClass: trace.predictedClass,
    timestamp,
    trace,
  };
}

export function appendInferenceHistory(
  history: readonly InferenceRecord[],
  record: InferenceRecord,
  maxItems: number,
): InferenceRecord[] {
  const next = [record, ...history];
  return next.length > maxItems ? next.slice(0, maxItems) : next;
}
