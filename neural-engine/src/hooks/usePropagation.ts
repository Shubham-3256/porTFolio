import { useCallback, useEffect, useMemo, useState } from 'react';
import { ANIMATION_CONFIG, PlaybackSpeed } from '../config/animation.config';
import { PropagationScheduler } from '../engine/propagationScheduler';
import type { PropagationPhase } from '../engine/signal.types';
import type { ForwardPassTrace } from '../engine/model/model.types';
import type { BackwardPassTrace } from '../engine/model/training.types';
import type { NetworkTopology } from '../engine/types';

export interface PropagationControls {
  scheduler: PropagationScheduler;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  loop: boolean;
  phase: PropagationPhase;
  isDocumentHidden: boolean;
  togglePlay: () => void;
  restart: () => void;
  triggerSinglePass: () => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  toggleLoop: () => void;
  setPhase: (phase: PropagationPhase) => void;
}

export function usePropagation(
  topology: NetworkTopology,
  trace: ForwardPassTrace,
  backwardTrace: BackwardPassTrace | null,
  reducedMotion: boolean,
): PropagationControls {
  const scheduler = useMemo(
    () => new PropagationScheduler(topology, trace, backwardTrace),
    [topology, trace, backwardTrace],
  );

  const [isPlaying, setIsPlaying] = useState<boolean>(() => !reducedMotion);
  const [speed, setSpeed] = useState<PlaybackSpeed>(ANIMATION_CONFIG.defaultSpeed);
  const [loop, setLoop] = useState<boolean>(ANIMATION_CONFIG.defaultLoop);
  const [phase, setPhase] = useState<PropagationPhase>('Idle');
  const [isDocumentHidden, setIsDocumentHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  useEffect(() => {
    if (reducedMotion) {
      setIsPlaying(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    const handleVisibility = () => {
      setIsDocumentHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const restart = useCallback(() => {
    scheduler.reset(true);
    setPhase('Input');
    setIsPlaying(true);
  }, [scheduler]);

  const triggerSinglePass = useCallback(() => {
    setLoop(false);
    scheduler.triggerSinglePass();
    setPhase('Input');
    setIsPlaying(true);
  }, [scheduler]);

  const toggleLoop = useCallback(() => {
    setLoop((prev) => !prev);
  }, []);

  return {
    scheduler,
    isPlaying,
    speed,
    loop,
    phase,
    isDocumentHidden,
    togglePlay,
    restart,
    triggerSinglePass,
    setSpeed,
    toggleLoop,
    setPhase,
  };
}
