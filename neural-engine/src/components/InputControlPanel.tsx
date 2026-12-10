import { INPUT_CONFIG, INPUT_PRESETS } from '../config/input.config';
import type { InferenceRecord } from '../engine/model/inferenceRecord';
import type { InferenceMode } from '../hooks/useInference';

interface InputControlPanelProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  draftInputs: readonly number[];
  appliedInputs: readonly number[];
  isDirty: boolean;
  mode: InferenceMode;
  selectedInputIndex: number | null;
  validationError: string | null;
  history: readonly InferenceRecord[];
  activeInferenceId: string;
  onModeChange: (mode: InferenceMode) => void;
  onInputChange: (index: number, value: number) => void;
  onRunInference: () => void;
  onRandomize: () => void;
  onReset: () => void;
  onSelectPreset: (presetId: string) => void;
  onReplayHistory: (record: InferenceRecord) => void;
  onClearHistory: () => void;
}

export function InputControlPanel({
  isOpen,
  onToggleOpen,
  draftInputs,
  appliedInputs,
  isDirty,
  mode,
  selectedInputIndex,
  validationError,
  history,
  activeInferenceId,
  onModeChange,
  onInputChange,
  onRunInference,
  onRandomize,
  onReset,
  onSelectPreset,
  onReplayHistory,
  onClearHistory,
}: InputControlPanelProps) {
  if (!isOpen) {
    return (
      <div className="input-panel-collapsed">
        <button
          type="button"
          className="hud-button"
          onClick={onToggleOpen}
          aria-expanded="false"
        >
          Inputs
        </button>
      </div>
    );
  }

  return (
    <aside className="input-panel" aria-label="Interactive Input Editor">
      <div className="input-panel-header">
        <span className="input-panel-title">Input Vector</span>
        <div className="input-panel-header-actions">
          <div className="mode-toggle" role="group" aria-label="Inference mode">
            <button
              type="button"
              className={`hud-button hud-button-xs ${mode === 'manual' ? 'hud-button-active' : ''}`}
              onClick={() => onModeChange('manual')}
              aria-pressed={mode === 'manual'}
            >
              Manual
            </button>
            <button
              type="button"
              className={`hud-button hud-button-xs ${mode === 'live' ? 'hud-button-active' : ''}`}
              onClick={() => onModeChange('live')}
              aria-pressed={mode === 'live'}
            >
              Live
            </button>
          </div>
          <button
            type="button"
            className="hud-button hud-button-xs"
            onClick={onToggleOpen}
            aria-expanded="true"
            aria-label="Collapse input panel"
          >
            Hide
          </button>
        </div>
      </div>

      <div className="input-sliders-list">
        {draftInputs.map((val, idx) => {
          const isHighlighted = selectedInputIndex === idx;
          return (
            <div
              key={idx}
              className={`input-slider-row ${isHighlighted ? 'input-slider-row-active' : ''}`}
            >
              <label htmlFor={`input-slider-${idx}`} className="input-slider-label">
                L0-N{idx}
              </label>
              <input
                id={`input-slider-${idx}`}
                type="range"
                min={INPUT_CONFIG.min}
                max={INPUT_CONFIG.max}
                step={INPUT_CONFIG.step}
                value={val}
                onChange={(e) => onInputChange(idx, parseFloat(e.target.value))}
                className="input-range"
              />
              <input
                type="number"
                min={INPUT_CONFIG.min}
                max={INPUT_CONFIG.max}
                step={INPUT_CONFIG.step}
                value={val}
                aria-label={`Input L0-N${idx} numeric value`}
                onChange={(e) => {
                  const parsed = parseFloat(e.target.value);
                  if (Number.isFinite(parsed)) {
                    onInputChange(idx, parsed);
                  }
                }}
                className="input-number"
              />
            </div>
          );
        })}
      </div>

      {validationError && (
        <div className="input-error" role="alert">
          {validationError}
        </div>
      )}

      <div className="input-actions-row">
        <button
          type="button"
          className={`hud-button hud-button-primary ${isDirty ? 'hud-button-active' : ''}`}
          onClick={onRunInference}
        >
          Run Inference
        </button>
        <button type="button" className="hud-button" onClick={onRandomize}>
          Randomize
        </button>
        <button type="button" className="hud-button" onClick={onReset}>
          Reset
        </button>
      </div>

      <div className="input-presets-section">
        <span className="input-section-label">Presets</span>
        <div className="input-presets-grid">
          {INPUT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="hud-button hud-button-xs"
              onClick={() => onSelectPreset(preset.id)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="input-applied-vector">
        <span className="input-section-label">Applied Vector</span>
        <code>[{appliedInputs.map((v) => v.toFixed(2)).join(', ')}]</code>
      </div>

      <div className="history-section">
        <div className="history-header">
          <span className="input-section-label">
            History ({history.length}/{INPUT_CONFIG.maxHistoryItems})
          </span>
          {history.length > 0 && (
            <button
              type="button"
              className="hud-button hud-button-xs"
              onClick={onClearHistory}
            >
              Clear
            </button>
          )}
        </div>
        {history.length > 0 && (
          <div className="history-list">
            {history.map((rec) => (
              <button
                key={rec.id}
                type="button"
                className={`history-item ${rec.id === activeInferenceId ? 'history-item-active' : ''}`}
                onClick={() => onReplayHistory(rec)}
              >
                <span className="history-id">{rec.id}</span>
                <span>Class {rec.predictedClass}</span>
                <span>
                  {(rec.probabilities[rec.predictedClass] * 100).toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
