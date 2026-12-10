import { useCallback, useEffect, useRef, useState } from 'react';
import { INPUT_CONFIG } from '../config/input.config';
import { runForwardPass } from '../engine/model/forwardPropagation';
import { validateInputVector } from '../engine/model/inputValidation';
import type { ForwardPassTrace, NeuralModel } from '../engine/model/model.types';
import type { NetworkTopology } from '../engine/types';

export type InferenceMode = 'manual' | 'live';

export function useInference(
  model: NeuralModel,
  topology: NetworkTopology,
  initialTrace: ForwardPassTrace,
  onTraceCommitted: (trace: ForwardPassTrace, applied: number[]) => void,
) {
  const [mode, setMode] = useState<InferenceMode>('manual');
  const [trace, setTrace] = useState<ForwardPassTrace>(initialTrace);
  const [activeInferenceId, setActiveInferenceId] = useState<string>('INF-001');
  const [validationError, setValidationError] = useState<string | null>(null);
  const debounceTimerRef = useRef<number | null>(null);

  const runInference = useCallback(
    (rawInputs: readonly number[]): ForwardPassTrace | null => {
      try {
        const validated = validateInputVector(
          rawInputs,
          model.layers[0],
          INPUT_CONFIG.min,
          INPUT_CONFIG.max,
        );
        const nextTrace = runForwardPass(model, validated, topology);
        setValidationError(null);
        setTrace(nextTrace);
        onTraceCommitted(nextTrace, validated);
        return nextTrace;
      } catch (err) {
        setValidationError(
          err instanceof Error ? err.message : 'Invalid input vector',
        );
        return null;
      }
    },
    [model, topology, onTraceCommitted],
  );

  const scheduleLiveInference = useCallback(
    (rawInputs: readonly number[]) => {
      if (mode !== 'live') return;
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = window.setTimeout(() => {
        runInference(rawInputs);
      }, INPUT_CONFIG.liveDebounceMs);
    },
    [mode, runInference],
  );

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const replayTrace = useCallback(
    (recordId: string, recordTrace: ForwardPassTrace, inputs: readonly number[]) => {
      setValidationError(null);
      setTrace(recordTrace);
      setActiveInferenceId(recordId);
      onTraceCommitted(recordTrace, [...inputs]);
    },
    [onTraceCommitted],
  );

  return {
    mode,
    setMode,
    trace,
    activeInferenceId,
    setActiveInferenceId,
    validationError,
    runInference,
    scheduleLiveInference,
    replayTrace,
  };
}
