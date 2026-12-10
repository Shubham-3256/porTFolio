import { useCallback, useRef, useState } from 'react';
import { INPUT_CONFIG } from '../config/input.config';
import {
  appendInferenceHistory,
  createInferenceRecord,
  type InferenceRecord,
} from '../engine/model/inferenceRecord';
import type { ForwardPassTrace } from '../engine/model/model.types';

export function useInferenceHistory(initialTrace: ForwardPassTrace) {
  const seqRef = useRef(1);
  const [history, setHistory] = useState<InferenceRecord[]>(() => [
    createInferenceRecord(1, initialTrace),
  ]);

  const recordInference = useCallback((trace: ForwardPassTrace): InferenceRecord => {
    seqRef.current += 1;
    const rec = createInferenceRecord(seqRef.current, trace);
    setHistory((prev) =>
      appendInferenceHistory(prev, rec, INPUT_CONFIG.maxHistoryItems),
    );
    return rec;
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    history,
    recordInference,
    clearHistory,
  };
}
