import { useMemo, useState } from 'react';
import {
  QUALITY_PRESETS,
  resolveAutoQuality,
  type QualityLevel,
  type QualityPreset,
  type ResolvedQuality,
} from '../config/quality.config';

export function useQuality(initial: QualityLevel = 'auto') {
  const [qualityLevel, setQualityLevel] = useState<QualityLevel>(initial);

  const resolvedQuality: ResolvedQuality = useMemo(() => {
    if (qualityLevel === 'auto') {
      return resolveAutoQuality();
    }
    return qualityLevel;
  }, [qualityLevel]);

  const preset: QualityPreset = QUALITY_PRESETS[resolvedQuality];

  return {
    qualityLevel,
    setQualityLevel,
    resolvedQuality,
    preset,
  };
}
