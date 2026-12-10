import { useCallback, useMemo, useState } from 'react';
import { INPUT_CONFIG, INPUT_PRESETS } from '../config/input.config';
import { MODEL_CONFIG } from '../config/model.config';
import { clampInputValue } from '../engine/model/inputValidation';

export function useModelInputs() {
  const [draftInputs, setDraftInputs] = useState<number[]>(() => [
    ...MODEL_CONFIG.defaultInput,
  ]);
  const [appliedInputs, setAppliedInputs] = useState<number[]>(() => [
    ...MODEL_CONFIG.defaultInput,
  ]);

  const isDirty = useMemo(
    () => draftInputs.some((v, i) => Math.abs(v - appliedInputs[i]) > 1e-6),
    [draftInputs, appliedInputs],
  );

  const updateInput = useCallback((index: number, rawValue: number) => {
    if (!Number.isFinite(rawValue)) return;
    const clamped = Number(
      clampInputValue(rawValue, INPUT_CONFIG.min, INPUT_CONFIG.max).toFixed(2),
    );
    setDraftInputs((prev) => {
      const next = [...prev];
      next[index] = clamped;
      return next;
    });
  }, []);

  const randomizeInputs = useCallback((): number[] => {
    const next = draftInputs.map(() =>
      Number((Math.random() * (INPUT_CONFIG.max - INPUT_CONFIG.min) + INPUT_CONFIG.min).toFixed(2)),
    );
    setDraftInputs(next);
    return next;
  }, [draftInputs]);

  const resetInputs = useCallback((): number[] => {
    const next = [...MODEL_CONFIG.defaultInput];
    setDraftInputs(next);
    return next;
  }, []);

  const applyPreset = useCallback((presetId: string): number[] | null => {
    const preset = INPUT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return null;
    const next = [...preset.values];
    setDraftInputs(next);
    return next;
  }, []);

  return {
    draftInputs,
    appliedInputs,
    isDirty,
    setDraftInputs,
    setAppliedInputs,
    updateInput,
    randomizeInputs,
    resetInputs,
    applyPreset,
  };
}
