'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CameraViewMode } from '../config/camera.config';
import { MODEL_CONFIG } from '../config/model.config';
import { NETWORK_CONFIG } from '../config/network.config';
import {
  QUALITY_PRESETS,
  resolveAutoQuality,
  type QualityLevel,
} from '../config/quality.config';
import type { ThemeMode } from '../config/visual.config';
import { runForwardPass } from '../engine/model/forwardPropagation';
import { createNeuralModel } from '../engine/model/neuralModel';
import { buildNetworkTopology } from '../engine/topology';
import { usePropagation } from '../hooks/usePropagation';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useWebGLSupport } from '../hooks/useWebGLSupport';
import type { ConnectionDisplayMode } from './NeuralConnections';
import { NeuralScene } from './NeuralScene';
import { SceneErrorBoundary } from './SceneErrorBoundary';

export interface NeuralExperienceProps {
  theme?: ThemeMode;
  quality?: QualityLevel;
  cameraPreset?: CameraViewMode;
  autoPropagate?: boolean;
  autoTour?: boolean;
  interactive?: boolean;
  connectionMode?: ConnectionDisplayMode;
  showBackground?: boolean;
  showHud?: boolean;
  reducedMotion?: boolean;
  width?: string | number;
  height?: string | number;
  className?: string;
}

export function NeuralExperience({
  theme = 'dark',
  quality = 'auto',
  cameraPreset = 'cinematic',
  autoPropagate = true,
  autoTour: initialAutoTour = false,
  interactive = true,
  connectionMode = 'significant',
  showBackground = true,
  showHud = true,
  reducedMotion: reducedMotionOverride,
  width = '100%',
  height = '100%',
  className = '',
}: NeuralExperienceProps) {
  const webglSupported = useWebGLSupport();
  const osReducedMotion = useReducedMotion();
  const reducedMotion = reducedMotionOverride ?? osReducedMotion;

  const topology = useMemo(() => buildNetworkTopology(NETWORK_CONFIG), []);
  const model = useMemo(
    () => createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed),
    [],
  );
  const trace = useMemo(
    () => runForwardPass(model, MODEL_CONFIG.defaultInput, topology),
    [model, topology],
  );

  const resolvedQuality = useMemo(
    () => (quality === 'auto' ? resolveAutoQuality() : quality),
    [quality],
  );
  const qualityPreset = QUALITY_PRESETS[resolvedQuality];

  const [cameraMode, setCameraMode] = useState<CameraViewMode>(cameraPreset);
  const [autoTour, setAutoTour] = useState<boolean>(initialAutoTour);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    setCameraMode(cameraPreset);
  }, [cameraPreset]);

  useEffect(() => {
    setAutoTour(initialAutoTour);
  }, [initialAutoTour]);

  const propagation = usePropagation(
    topology,
    trace,
    null,
    reducedMotion || !autoPropagate,
  );

  const handleUserInteract = useCallback(() => {
    setAutoTour(false);
    setCameraMode('free');
  }, []);

  if (!webglSupported) {
    return (
      <div
        className={`webgl-fallback ${className}`.trim()}
        style={{ width, height }}
      >
        <h1>Visible Intelligence</h1>
        <p>WebGL is unavailable in this browser environment.</p>
      </div>
    );
  }

  return (
    <div
      className={`neural-viewport ${className}`.trim()}
      style={{
        width,
        height,
        background: showBackground ? undefined : 'transparent',
      }}
      data-theme={theme}
    >
      <SceneErrorBoundary fallbackTitle="Visible Intelligence">
        <NeuralScene
          topology={topology}
          propagation={propagation}
          connectionMode={connectionMode}
          cameraMode={cameraMode}
          focusLayerIndex={2}
          focusNeuronPosition={
            selectedIndex !== null
              ? topology.neurons[selectedIndex]?.position ?? null
              : null
          }
          autoTour={autoTour}
          hasLeftPanelOpen={false}
          hoveredIndex={hoveredIndex}
          selectedIndex={selectedIndex}
          inspectedConnectionIndex={null}
          resetSignal={0}
          theme={theme}
          qualityPreset={qualityPreset}
          reducedMotion={reducedMotion}
          interactive={interactive}
          showBackground={showBackground}
          onHoverChange={setHoveredIndex}
          onSelectChange={setSelectedIndex}
          onUserCameraInteract={handleUserInteract}
        />
      </SceneErrorBoundary>

      {showHud && (
        <div className="hud-overlay">
          <div className="hud-top">
            <div className="hud-brand">
              <h2 className="hud-title">Visible Intelligence</h2>
              <p className="hud-subtitle">
                5 Layers · 58 Neurons · Mathematical Forward Propagation
              </p>
            </div>
          </div>
          {interactive && (
            <div className="hud-bottom">
              <p className="hud-instructions">
                Drag to orbit · Scroll to zoom · Hover or click neurons
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
