import type { PlaybackSpeed } from '../config/animation.config';
import type { PropagationPhase } from '../engine/signal.types';

interface PlaybackControlsProps {
  isPlaying: boolean;
  speed: PlaybackSpeed;
  loop: boolean;
  phase: PropagationPhase;
  onTogglePlay: () => void;
  onRestart: () => void;
  onSinglePass: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onToggleLoop: () => void;
}

const SPEEDS: readonly PlaybackSpeed[] = [0.5, 1, 2];

export function PlaybackControls({
  isPlaying,
  speed,
  loop,
  phase,
  onTogglePlay,
  onRestart,
  onSinglePass,
  onSpeedChange,
  onToggleLoop,
}: PlaybackControlsProps) {
  return (
    <div className="playback-bar" role="region" aria-label="Simulated Propagation Controls">
      <div className="playback-status">
        <span className="playback-badge">Mathematical Forward Propagation</span>
        <span className="playback-phase" aria-live="polite">
          {phase}
        </span>
      </div>

      <div className="playback-buttons">
        <button
          type="button"
          className="hud-button"
          onClick={onTogglePlay}
          aria-pressed={!isPlaying}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        <button
          type="button"
          className="hud-button"
          onClick={onSinglePass}
        >
          Single Pass
        </button>

        <button
          type="button"
          className="hud-button"
          onClick={onRestart}
        >
          Restart
        </button>

        <div className="speed-group" role="group" aria-label="Playback speed">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              className={`hud-button ${speed === s ? 'hud-button-active' : ''}`}
              onClick={() => onSpeedChange(s)}
              aria-pressed={speed === s}
            >
              {s}x
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`hud-button ${loop ? 'hud-button-active' : ''}`}
          onClick={onToggleLoop}
          aria-pressed={loop}
        >
          Loop: {loop ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  );
}
