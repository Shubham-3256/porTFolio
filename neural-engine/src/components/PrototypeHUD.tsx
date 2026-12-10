import { useCallback, useEffect, useState } from 'react';
import type { CameraViewMode } from '../config/camera.config';
import type { QualityLevel } from '../config/quality.config';
import type { ThemeMode } from '../config/visual.config';
import type { InferenceRecord } from '../engine/model/inferenceRecord';
import type { ForwardPassTrace } from '../engine/model/model.types';
import type { NetworkTopology } from '../engine/types';
import type { InferenceMode } from '../hooks/useInference';
import type { PropagationControls } from '../hooks/usePropagation';
import type { useTraining } from '../hooks/useTraining';
import { InputControlPanel } from './InputControlPanel';
import type { ConnectionDisplayMode } from './NeuralConnections';
import { NeuronInspector } from './NeuronInspector';
import { PlaybackControls } from './PlaybackControls';
import { PredictionOutput } from './PredictionOutput';
import { TrainingControlPanel } from './TrainingControlPanel';

export type WorkspaceMode = 'inference' | 'training';
export type AppExperienceMode = 'experience' | 'laboratory';

interface PrototypeHUDProps {
  topology: NetworkTopology;
  theme: ThemeMode;
  appMode: AppExperienceMode;
  onAppModeChange: (mode: AppExperienceMode) => void;
  qualityLevel: QualityLevel;
  onQualityChange: (q: QualityLevel) => void;
  connectionMode: ConnectionDisplayMode;
  onConnectionModeChange: (mode: ConnectionDisplayMode) => void;
  cameraMode: CameraViewMode;
  onCameraModeChange: (mode: CameraViewMode) => void;
  focusLayerIndex: number;
  onFocusLayerChange: (layerIdx: number) => void;
  autoTour: boolean;
  onToggleAutoTour: () => void;
  workspaceMode: WorkspaceMode;
  onWorkspaceModeChange: (mode: WorkspaceMode) => void;
  training: ReturnType<typeof useTraining>;
  isTrainingPanelOpen: boolean;
  onToggleTrainingPanel: () => void;
  trace: ForwardPassTrace;
  activeInferenceId: string;
  propagation: PropagationControls;
  isInputPanelOpen: boolean;
  onToggleInputPanel: () => void;
  draftInputs: readonly number[];
  appliedInputs: readonly number[];
  isDirty: boolean;
  inferenceMode: InferenceMode;
  selectedNeuronIndex: number | null;
  inspectedConnectionIndex: number | null;
  validationError: string | null;
  history: readonly InferenceRecord[];
  onModeChange: (mode: InferenceMode) => void;
  onInputChange: (index: number, value: number) => void;
  onRunInference: () => void;
  onRandomize: () => void;
  onResetInputs: () => void;
  onSelectPreset: (presetId: string) => void;
  onReplayHistory: (record: InferenceRecord) => void;
  onClearHistory: () => void;
  onSelectConnection: (connIndex: number | null) => void;
  onCloseNeuronInspector: () => void;
  onToggleTheme: () => void;
  onResetCamera: () => void;
}

export function PrototypeHUD({
  topology,
  theme,
  appMode,
  onAppModeChange,
  qualityLevel,
  onQualityChange,
  connectionMode,
  onConnectionModeChange,
  cameraMode,
  onCameraModeChange,
  focusLayerIndex,
  onFocusLayerChange,
  autoTour,
  onToggleAutoTour,
  workspaceMode,
  onWorkspaceModeChange,
  training,
  isTrainingPanelOpen,
  onToggleTrainingPanel,
  trace,
  activeInferenceId,
  propagation,
  isInputPanelOpen,
  onToggleInputPanel,
  draftInputs,
  appliedInputs,
  isDirty,
  inferenceMode,
  selectedNeuronIndex,
  inspectedConnectionIndex,
  validationError,
  history,
  onModeChange,
  onInputChange,
  onRunInference,
  onRandomize,
  onResetInputs,
  onSelectPreset,
  onReplayHistory,
  onClearHistory,
  onSelectConnection,
  onCloseNeuronInspector,
  onToggleTheme,
  onResetCamera,
}: PrototypeHUDProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const selectedInputIndex =
    selectedNeuronIndex !== null &&
    topology.neurons[selectedNeuronIndex]?.layerIndex === 0
      ? topology.neurons[selectedNeuronIndex].neuronIndex
      : null;

  const renderControlsGroup = () => (
    <>
      <button
        type="button"
        className={`hud-button ${appMode === 'laboratory' ? 'hud-button-active' : ''}`}
        onClick={() => {
          onAppModeChange(
            appMode === 'experience' ? 'laboratory' : 'experience',
          );
          setIsMobileMenuOpen(false);
        }}
      >
        {appMode === 'experience' ? 'Enter Laboratory' : 'Experience Mode'}
      </button>

      {appMode === 'laboratory' && (
        <div className="mode-toggle" role="group" aria-label="Workspace mode">
          <button
            type="button"
            className={`hud-button ${workspaceMode === 'inference' ? 'hud-button-active' : ''}`}
            onClick={() => {
              onWorkspaceModeChange('inference');
              setIsMobileMenuOpen(false);
            }}
            aria-pressed={workspaceMode === 'inference'}
          >
            Inference
          </button>
          <button
            type="button"
            className={`hud-button ${workspaceMode === 'training' ? 'hud-button-active' : ''}`}
            onClick={() => {
              onWorkspaceModeChange('training');
              setIsMobileMenuOpen(false);
            }}
            aria-pressed={workspaceMode === 'training'}
          >
            Training
          </button>
        </div>
      )}

      <select
        aria-label="Camera view mode"
        className="hud-button"
        value={cameraMode === 'layer' ? `layer-${focusLayerIndex}` : cameraMode}
        onChange={(e) => {
          const val = e.target.value;
          if (val.startsWith('layer-')) {
            const idx = parseInt(val.replace('layer-', ''), 10);
            onFocusLayerChange(idx);
            onCameraModeChange('layer');
          } else {
            onCameraModeChange(val as CameraViewMode);
          }
          setIsMobileMenuOpen(false);
        }}
      >
        <option value="cinematic">View: Cinematic</option>
        <option value="architecture">View: Architecture</option>
        {topology.layers.map((_, idx) => (
          <option key={idx} value={`layer-${idx}`}>
            Focus: Layer {idx}
          </option>
        ))}
        {selectedNeuronIndex !== null && (
          <option value="neuron">Focus: Neuron</option>
        )}
        <option value="free">View: Free Orbit</option>
      </select>

      <button
        type="button"
        className={`hud-button ${autoTour ? 'hud-button-active' : ''}`}
        onClick={onToggleAutoTour}
        aria-pressed={autoTour}
      >
        Auto Tour
      </button>

      <select
        aria-label="Connection display mode"
        className="hud-button"
        value={connectionMode}
        onChange={(e) =>
          onConnectionModeChange(e.target.value as ConnectionDisplayMode)
        }
      >
        <option value="significant">Edges: Significant</option>
        <option value="full">Edges: Full (672)</option>
        <option value="active">Edges: Active</option>
      </select>

      <select
        aria-label="Rendering quality"
        className="hud-button"
        value={qualityLevel}
        onChange={(e) => onQualityChange(e.target.value as QualityLevel)}
      >
        <option value="auto">Quality: Auto</option>
        <option value="low">Quality: Low</option>
        <option value="medium">Quality: Med</option>
        <option value="high">Quality: High</option>
      </select>

      <button
        type="button"
        className="hud-button"
        onClick={onToggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      >
        {theme === 'dark' ? 'Light' : 'Dark'}
      </button>

      <button type="button" className="hud-button" onClick={onResetCamera}>
        Reset
      </button>

      <button type="button" className="hud-button" onClick={toggleFullscreen}>
        {isFullscreen ? 'Exit FS' : 'Fullscreen'}
      </button>
    </>
  );

  return (
    <div className="hud-overlay">
      <header className="hud-top">
        <div className="hud-brand">
          <h1 className="hud-title">Neural Engine</h1>
          <p className="hud-subtitle">
            {appMode === 'experience'
              ? training.modelStatus
              : `${topology.layers.length} Layers · ${topology.neurons.length} Neurons · ${topology.connections.length} Connections`}
          </p>
        </div>

        {/* Desktop controls */}
        <div className="hud-actions hud-actions-desktop">
          {renderControlsGroup()}
        </div>

        {/* Compact mobile header */}
        <div className="hud-actions hud-actions-mobile">
          <button
            type="button"
            className={`hud-button hud-button-xs ${appMode === 'laboratory' ? 'hud-button-active' : ''}`}
            onClick={() =>
              onAppModeChange(
                appMode === 'experience' ? 'laboratory' : 'experience',
              )
            }
          >
            {appMode === 'experience' ? 'Lab' : 'Experience'}
          </button>
          <button
            type="button"
            className="hud-button hud-button-xs"
            onClick={() => setIsMobileMenuOpen((p) => !p)}
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle menu"
          >
            Menu
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="hud-mobile-drawer" role="dialog" aria-label="Controls menu">
          {renderControlsGroup()}
        </div>
      )}

      {appMode === 'laboratory' && (
        <div className="hud-middle">
          {workspaceMode === 'inference' ? (
            <InputControlPanel
              isOpen={isInputPanelOpen}
              onToggleOpen={onToggleInputPanel}
              draftInputs={draftInputs}
              appliedInputs={appliedInputs}
              isDirty={isDirty}
              mode={inferenceMode}
              selectedInputIndex={selectedInputIndex}
              validationError={validationError}
              history={history}
              activeInferenceId={activeInferenceId}
              onModeChange={onModeChange}
              onInputChange={onInputChange}
              onRunInference={onRunInference}
              onRandomize={onRandomize}
              onReset={onResetInputs}
              onSelectPreset={onSelectPreset}
              onReplayHistory={onReplayHistory}
              onClearHistory={onClearHistory}
            />
          ) : (
            <TrainingControlPanel
              isOpen={isTrainingPanelOpen}
              onToggleOpen={onToggleTrainingPanel}
              training={training}
              onStepVisualized={propagation.restart}
            />
          )}

          {selectedNeuronIndex !== null && (
            <NeuronInspector
              neuronIndex={selectedNeuronIndex}
              topology={topology}
              trace={trace}
              phase={propagation.phase}
              inspectedConnectionIndex={inspectedConnectionIndex}
              onSelectConnection={onSelectConnection}
              onOpenInputEditor={() => {
                if (!isInputPanelOpen) onToggleInputPanel();
              }}
              onClose={onCloseNeuronInspector}
            />
          )}
        </div>
      )}

      <footer className="hud-bottom">
        <div className="hud-bottom-left">
          {appMode === 'laboratory' && (
            <PredictionOutput
              probabilities={trace.outputProbabilities}
              predictedClass={trace.predictedClass}
              phase={propagation.phase}
              modelLabel={training.modelStatus}
              inferenceId={activeInferenceId}
            />
          )}
          <p className="hud-instructions">
            Drag to orbit · Scroll to zoom · Hover or click neurons to inspect pathways
          </p>
        </div>
        {appMode === 'laboratory' && (
          <PlaybackControls
            isPlaying={propagation.isPlaying}
            speed={propagation.speed}
            loop={propagation.loop}
            phase={propagation.phase}
            onTogglePlay={propagation.togglePlay}
            onRestart={propagation.restart}
            onSinglePass={propagation.triggerSinglePass}
            onSpeedChange={propagation.setSpeed}
            onToggleLoop={propagation.toggleLoop}
          />
        )}
      </footer>
    </div>
  );
}
