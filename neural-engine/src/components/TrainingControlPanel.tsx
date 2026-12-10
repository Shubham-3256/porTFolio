import { DATASET_DESCRIPTION } from '../config/training.config';
import type { useTraining } from '../hooks/useTraining';
import { ConfusionMatrix } from './ConfusionMatrix';
import { TrainingCharts } from './TrainingCharts';

interface TrainingControlPanelProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  training: ReturnType<typeof useTraining>;
  onStepVisualized: () => void;
}

export function TrainingControlPanel({
  isOpen,
  onToggleOpen,
  training,
  onStepVisualized,
}: TrainingControlPanelProps) {
  if (!isOpen) {
    return (
      <div className="input-panel-collapsed">
        <button
          type="button"
          className="hud-button"
          onClick={onToggleOpen}
          aria-expanded="false"
        >
          Training Lab
        </button>
      </div>
    );
  }

  const isRunning = training.runState === 'running';
  const isPaused = training.runState === 'paused';
  const latest =
    training.metricsHistory[training.metricsHistory.length - 1] ?? null;

  return (
    <aside className="input-panel" aria-label="Training Lab">
      <div className="input-panel-header">
        <span className="input-panel-title">Training Lab</span>
        <div className="input-panel-header-actions">
          <div className="mode-toggle" role="group" aria-label="Training mode">
            <button
              type="button"
              className={`hud-button hud-button-xs ${training.subMode === 'continuous' ? 'hud-button-active' : ''}`}
              onClick={() => training.setSubMode('continuous')}
              disabled={isRunning}
            >
              Batch
            </button>
            <button
              type="button"
              className={`hud-button hud-button-xs ${training.subMode === 'step' ? 'hud-button-active' : ''}`}
              onClick={() => training.setSubMode('step')}
              disabled={isRunning}
            >
              Step
            </button>
          </div>
          <button
            type="button"
            className="hud-button hud-button-xs"
            onClick={onToggleOpen}
            aria-expanded="true"
            aria-label="Collapse training panel"
          >
            Hide
          </button>
        </div>
      </div>

      <div className="training-status-line">
        <span>{training.modelStatus}</span>
        <span>v{training.parameterVersion}</span>
      </div>

      <p className="training-dataset-note">{DATASET_DESCRIPTION}</p>

      {training.subMode === 'continuous' ? (
        <>
          <div className="training-params-grid">
            <label>
              <span>LR</span>
              <input
                type="number"
                step="0.005"
                min="0.001"
                max="5"
                value={training.learningRate}
                disabled={isRunning}
                onChange={(e) =>
                  training.setLearningRate(parseFloat(e.target.value) || 0.01)
                }
                className="input-number"
              />
            </label>
            <label>
              <span>Batch</span>
              <input
                type="number"
                step="1"
                min="1"
                max="256"
                value={training.batchSize}
                disabled={isRunning}
                onChange={(e) =>
                  training.setBatchSize(parseInt(e.target.value, 10) || 32)
                }
                className="input-number"
              />
            </label>
            <label>
              <span>Epochs</span>
              <input
                type="number"
                step="1"
                min="1"
                max="500"
                value={training.epochs}
                disabled={isRunning}
                onChange={(e) =>
                  training.setEpochs(parseInt(e.target.value, 10) || 40)
                }
                className="input-number"
              />
            </label>
          </div>

          {training.errorMessage && (
            <div className="input-error" role="alert">
              {training.errorMessage}
            </div>
          )}

          <div className="input-actions-row">
            {!isRunning && !isPaused && (
              <button
                type="button"
                className="hud-button hud-button-primary"
                onClick={training.startTraining}
              >
                Start Training
              </button>
            )}
            {isRunning && (
              <button
                type="button"
                className="hud-button"
                onClick={training.pauseTraining}
              >
                Pause
              </button>
            )}
            {isPaused && (
              <button
                type="button"
                className="hud-button hud-button-primary"
                onClick={training.resumeTraining}
              >
                Resume
              </button>
            )}
            {(isRunning || isPaused) && (
              <button
                type="button"
                className="hud-button"
                onClick={training.stopTraining}
              >
                Stop
              </button>
            )}
            <button
              type="button"
              className="hud-button"
              onClick={training.resetAllTraining}
            >
              Reset Model
            </button>
          </div>

          {latest && (
            <div className="training-metrics-grid">
              <div>
                <span>Epoch</span>
                <strong>
                  {latest.epoch}/{training.epochs}
                </strong>
              </div>
              <div>
                <span>Train Loss</span>
                <strong>{latest.trainLoss.toFixed(4)}</strong>
              </div>
              <div>
                <span>Train Acc</span>
                <strong>{(latest.trainAccuracy * 100).toFixed(1)}%</strong>
              </div>
              <div>
                <span>Val Loss</span>
                <strong>{latest.valLoss.toFixed(4)}</strong>
              </div>
              <div>
                <span>Val Acc</span>
                <strong>{(latest.valAccuracy * 100).toFixed(1)}%</strong>
              </div>
              <div>
                <span>Elapsed</span>
                <strong>{(latest.elapsedMs / 1000).toFixed(1)}s</strong>
              </div>
            </div>
          )}

          <TrainingCharts metrics={training.metricsHistory} />

          <div className="input-actions-row">
            <button
              type="button"
              className="hud-button"
              disabled={isRunning}
              onClick={training.evaluateOnTest}
            >
              Evaluate Model (Test Set)
            </button>
          </div>

          {training.testEvaluation && (
            <ConfusionMatrix evaluation={training.testEvaluation} />
          )}
        </>
      ) : (
        <div className="step-mode-section">
          <div className="training-metrics-grid">
            <div>
              <span>Sample</span>
              <strong>#{training.currentSample.id}</strong>
            </div>
            <div>
              <span>Target</span>
              <strong>Class {training.currentSample.label}</strong>
            </div>
            <div>
              <span>Stage</span>
              <strong>{training.stepStage}</strong>
            </div>
            {training.stepBackwardTrace && (
              <div>
                <span>Loss</span>
                <strong>
                  {training.stepBackwardTrace.sampleLoss.toFixed(4)}
                </strong>
              </div>
            )}
          </div>

          <div className="input-actions-row">
            <button
              type="button"
              className="hud-button hud-button-xs"
              onClick={() => {
                training.stepForward();
                onStepVisualized();
              }}
            >
              1. Forward
            </button>
            <button
              type="button"
              className="hud-button hud-button-xs"
              onClick={() => {
                training.stepBackward();
                onStepVisualized();
              }}
            >
              2. Backward
            </button>
            <button
              type="button"
              className="hud-button hud-button-xs hud-button-primary"
              disabled={!training.stepBackwardTrace}
              onClick={training.stepApplyUpdate}
            >
              3. Update
            </button>
            <button
              type="button"
              className="hud-button hud-button-xs"
              onClick={training.nextStepSample}
            >
              Next Sample
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
