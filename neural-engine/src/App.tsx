import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ConnectionDisplayMode } from './components/NeuralConnections';
import { NeuralExperience } from './components/NeuralExperience';
import { NeuralScene } from './components/NeuralScene';
import { SceneErrorBoundary } from './components/SceneErrorBoundary';
import {
  PrototypeHUD,
  type AppExperienceMode,
  type WorkspaceMode,
} from './components/PrototypeHUD';
import type { CameraViewMode } from './config/camera.config';
import { MODEL_CONFIG } from './config/model.config';
import { NETWORK_CONFIG } from './config/network.config';
import type { ThemeMode } from './config/visual.config';
import { runForwardPass } from './engine/model/forwardPropagation';
import type { InferenceRecord } from './engine/model/inferenceRecord';
import type { ForwardPassTrace, NeuralModel } from './engine/model/model.types';
import { createNeuralModel } from './engine/model/neuralModel';
import { buildNetworkTopology } from './engine/topology';
import { useInference } from './hooks/useInference';
import { useInferenceHistory } from './hooks/useInferenceHistory';
import { useModelInputs } from './hooks/useModelInputs';
import { usePropagation } from './hooks/usePropagation';
import { useQuality } from './hooks/useQuality';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useTraining } from './hooks/useTraining';
import { useWebGLSupport } from './hooks/useWebGLSupport';

const THEME_STORAGE_KEY = 'vi-theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

export function App() {
  const isEmbedMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('embed') === '1';

  const webglSupported = useWebGLSupport();
  const reducedMotion = useReducedMotion();

  const topology = useMemo(() => buildNetworkTopology(NETWORK_CONFIG), []);
  const [model, setModel] = useState<NeuralModel>(() =>
    createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed),
  );
  const initialTrace = useMemo(
    () => runForwardPass(model, MODEL_CONFIG.defaultInput, topology),
    [model, topology],
  );

  const [appMode, setAppMode] = useState<AppExperienceMode>('experience');
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('inference');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const quality = useQuality('auto');

  const [cameraMode, setCameraMode] = useState<CameraViewMode>('cinematic');
  const [focusLayerIndex, setFocusLayerIndex] = useState<number>(2);
  const [autoTour, setAutoTour] = useState<boolean>(false);
  const [connectionMode, setConnectionMode] =
    useState<ConnectionDisplayMode>('significant');

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [inspectedConnectionIndex, setInspectedConnectionIndex] = useState<
    number | null
  >(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [isInputPanelOpen, setIsInputPanelOpen] = useState(
    () => typeof window === 'undefined' || window.innerWidth > 768,
  );
  const [isTrainingPanelOpen, setIsTrainingPanelOpen] = useState(
    () => typeof window === 'undefined' || window.innerWidth > 768,
  );

  const inputs = useModelInputs();
  const history = useInferenceHistory(initialTrace);
  const restartRef = useRef<() => void>(() => {});
  const isReplayRef = useRef(false);

  const handleTraceCommitted = useCallback(
    (nextTrace: ForwardPassTrace, applied: number[]) => {
      inputs.setAppliedInputs(applied);
      if (!isReplayRef.current) {
        const rec = history.recordInference(nextTrace);
        inference.setActiveInferenceId(rec.id);
      }
      isReplayRef.current = false;
      restartRef.current();
    },
    [inputs, history],
  );

  const inference = useInference(
    model,
    topology,
    initialTrace,
    handleTraceCommitted,
  );
  const training = useTraining(
    model,
    topology,
    useCallback((nextModel: NeuralModel) => {
      setModel(nextModel);
    }, []),
    useCallback(() => {
      setModel(createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed));
    }, []),
  );

  const activeForwardTrace =
    workspaceMode === 'training' &&
    training.subMode === 'step' &&
    training.stepForwardTrace
      ? training.stepForwardTrace
      : inference.trace;

  const activeBackwardTrace =
    workspaceMode === 'training' && training.subMode === 'step'
      ? training.stepBackwardTrace
      : null;

  const propagation = usePropagation(
    topology,
    activeForwardTrace,
    activeBackwardTrace,
    reducedMotion,
  );
  restartRef.current = propagation.restart;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Adjust default connection density smoothly when entering/exiting Laboratory
  const handleAppModeChange = useCallback((nextMode: AppExperienceMode) => {
    setAppMode(nextMode);
    setConnectionMode(nextMode === 'experience' ? 'significant' : 'full');
  }, []);

  const handleSelectNeuron = useCallback((idx: number | null) => {
    setSelectedIndex(idx);
    setInspectedConnectionIndex(null);
  }, []);

  const handleInputChange = useCallback(
    (index: number, value: number) => {
      inputs.updateInput(index, value);
      if (inference.mode === 'live') {
        const next = [...inputs.draftInputs];
        next[index] = value;
        inference.scheduleLiveInference(next);
      }
    },
    [inputs, inference],
  );

  const handleRunInference = useCallback(() => {
    inference.runInference(inputs.draftInputs);
  }, [inference, inputs.draftInputs]);

  const handleRandomize = useCallback(() => {
    const next = inputs.randomizeInputs();
    if (inference.mode === 'live') {
      inference.runInference(next);
    }
  }, [inputs, inference]);

  const handleResetInputs = useCallback(() => {
    const next = inputs.resetInputs();
    if (inference.mode === 'live') {
      inference.runInference(next);
    }
  }, [inputs, inference]);

  const handleSelectPreset = useCallback(
    (presetId: string) => {
      const next = inputs.applyPreset(presetId);
      if (next && inference.mode === 'live') {
        inference.runInference(next);
      }
    },
    [inputs, inference],
  );

  const handleReplayHistory = useCallback(
    (record: InferenceRecord) => {
      isReplayRef.current = true;
      inputs.setDraftInputs([...record.input]);
      inference.replayTrace(record.id, record.trace, record.input);
    },
    [inputs, inference],
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleResetCamera = useCallback(() => {
    setAutoTour(false);
    setCameraMode('cinematic');
    setResetSignal((prev) => prev + 1);
  }, []);

  const handleUserCameraInteract = useCallback(() => {
    setAutoTour(false);
    setCameraMode('free');
  }, []);

  const focusNeuronPosition =
    selectedIndex !== null ? topology.neurons[selectedIndex]?.position ?? null : null;

  const hasLeftPanelOpen =
    appMode === 'laboratory' &&
    ((workspaceMode === 'inference' && isInputPanelOpen) ||
      (workspaceMode === 'training' && isTrainingPanelOpen));

  if (isEmbedMode) {
    return (
      <main
        className="neural-viewport neural-viewport-fullscreen"
        style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <div
          style={{
            width: 'min(960px, 100%)',
            height: 'min(600px, 82vh)',
            borderRadius: 12,
            overflow: 'hidden',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <NeuralExperience theme={theme} quality="auto" autoTour={false} />
        </div>
      </main>
    );
  }

  if (!webglSupported) {
    return (
      <main className="webgl-fallback">
        <h1>Neural Engine</h1>
        <p>
          WebGL is not available in this browser or device environment. Please
          enable hardware acceleration or use a modern WebGL-capable browser to
          view the 3D neural architecture.
        </p>
      </main>
    );
  }

  return (
    <main className="neural-viewport neural-viewport-fullscreen">
      <SceneErrorBoundary>
        <NeuralScene
        topology={topology}
        propagation={propagation}
        connectionMode={connectionMode}
        cameraMode={cameraMode}
        focusLayerIndex={focusLayerIndex}
        focusNeuronPosition={focusNeuronPosition}
        autoTour={autoTour}
        hasLeftPanelOpen={hasLeftPanelOpen}
        hoveredIndex={hoveredIndex}
        selectedIndex={selectedIndex}
        inspectedConnectionIndex={inspectedConnectionIndex}
        resetSignal={resetSignal}
        theme={theme}
        qualityPreset={quality.preset}
        reducedMotion={reducedMotion}
        onHoverChange={setHoveredIndex}
        onSelectChange={handleSelectNeuron}
        onUserCameraInteract={handleUserCameraInteract}
      />
      </SceneErrorBoundary>
      <PrototypeHUD
        topology={topology}
        theme={theme}
        appMode={appMode}
        onAppModeChange={handleAppModeChange}
        qualityLevel={quality.qualityLevel}
        onQualityChange={quality.setQualityLevel}
        connectionMode={connectionMode}
        onConnectionModeChange={setConnectionMode}
        cameraMode={cameraMode}
        onCameraModeChange={(m) => {
          setAutoTour(false);
          setCameraMode(m);
        }}
        focusLayerIndex={focusLayerIndex}
        onFocusLayerChange={setFocusLayerIndex}
        autoTour={autoTour}
        onToggleAutoTour={() => setAutoTour((p) => !p)}
        workspaceMode={workspaceMode}
        onWorkspaceModeChange={setWorkspaceMode}
        training={training}
        isTrainingPanelOpen={isTrainingPanelOpen}
        onToggleTrainingPanel={() => setIsTrainingPanelOpen((p) => !p)}
        trace={activeForwardTrace}
        activeInferenceId={inference.activeInferenceId}
        propagation={propagation}
        isInputPanelOpen={isInputPanelOpen}
        onToggleInputPanel={() => setIsInputPanelOpen((p) => !p)}
        draftInputs={inputs.draftInputs}
        appliedInputs={inputs.appliedInputs}
        isDirty={inputs.isDirty}
        inferenceMode={inference.mode}
        selectedNeuronIndex={selectedIndex}
        inspectedConnectionIndex={inspectedConnectionIndex}
        validationError={inference.validationError}
        history={history.history}
        onModeChange={inference.setMode}
        onInputChange={handleInputChange}
        onRunInference={handleRunInference}
        onRandomize={handleRandomize}
        onResetInputs={handleResetInputs}
        onSelectPreset={handleSelectPreset}
        onReplayHistory={handleReplayHistory}
        onClearHistory={history.clearHistory}
        onSelectConnection={setInspectedConnectionIndex}
        onCloseNeuronInspector={() => handleSelectNeuron(null)}
        onToggleTheme={handleToggleTheme}
        onResetCamera={handleResetCamera}
      />
    </main>
  );
}

export default App;
