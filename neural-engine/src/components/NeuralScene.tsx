import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { CAMERA_PRESETS, type CameraViewMode } from '../config/camera.config';
import type { QualityPreset } from '../config/quality.config';
import { THEME_PALETTES, ThemeMode, VISUAL_CONFIG } from '../config/visual.config';
import type { NetworkTopology, Vec3 } from '../engine/types';
import type { PropagationControls } from '../hooks/usePropagation';
import { CameraController } from './CameraController';
import { NeuralAtmosphere } from './NeuralAtmosphere';
import type { ConnectionDisplayMode } from './NeuralConnections';
import { NeuralNetwork } from './NeuralNetwork';

interface NeuralSceneProps {
  topology: NetworkTopology;
  propagation: PropagationControls;
  connectionMode: ConnectionDisplayMode;
  cameraMode: CameraViewMode;
  focusLayerIndex: number;
  focusNeuronPosition: Vec3 | null;
  autoTour: boolean;
  hasLeftPanelOpen: boolean;
  hoveredIndex: number | null;
  selectedIndex: number | null;
  inspectedConnectionIndex: number | null;
  resetSignal: number;
  theme: ThemeMode;
  qualityPreset: QualityPreset;
  reducedMotion: boolean;
  onHoverChange: (index: number | null) => void;
  onSelectChange: (index: number | null) => void;
  onUserCameraInteract: () => void;
  interactive?: boolean;
  showBackground?: boolean;
}

export function NeuralScene({
  topology,
  propagation,
  connectionMode,
  cameraMode,
  focusLayerIndex,
  focusNeuronPosition,
  autoTour,
  hasLeftPanelOpen,
  hoveredIndex,
  selectedIndex,
  inspectedConnectionIndex,
  resetSignal,
  theme,
  qualityPreset,
  reducedMotion,
  onHoverChange,
  onSelectChange,
  onUserCameraInteract,
  interactive = true,
  showBackground = true,
}: NeuralSceneProps) {
  const palette = THEME_PALETTES[theme];
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="webgl-fallback" role="alert">
        <h1>Neural Engine</h1>
        <p>
          WebGL graphics context was interrupted. Waiting for context recovery
          or reload the page.
        </p>
      </div>
    );
  }

  return (
    <Canvas
      dpr={qualityPreset.dpr}
      camera={{
        position: CAMERA_PRESETS.cinematic.position,
        fov: VISUAL_CONFIG.camera.fov,
        near: 0.1,
        far: 120,
      }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: !showBackground,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        canvas.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            setContextLost(true);
          },
          false,
        );
        canvas.addEventListener(
          'webglcontextrestored',
          () => {
            setContextLost(false);
          },
          false,
        );
      }}
      onPointerMissed={() => {
        if (interactive) onSelectChange(null);
      }}
    >
      {showBackground && (
        <>
          <color attach="background" args={[palette.background]} />
          <fog attach="fog" args={[palette.fogColor, 28, 62]} />
        </>
      )}

      <ambientLight intensity={palette.ambientIntensity} />
      <directionalLight
        position={[10, 12, 14]}
        intensity={palette.directionalIntensity}
        color="#ffffff"
      />
      <pointLight
        position={[-10, -6, 10]}
        intensity={palette.pointLightIntensity}
        color={palette.pointLight1Color}
      />
      <pointLight
        position={[10, 6, -10]}
        intensity={palette.pointLightIntensity}
        color={palette.pointLight2Color}
      />

      <NeuralAtmosphere
        theme={theme}
        particleCount={qualityPreset.atmosphereParticleCount}
        enabled={qualityPreset.atmosphereEnabled}
      />

      <NeuralNetwork
        topology={topology}
        propagation={propagation}
        connectionMode={connectionMode}
        hoveredIndex={interactive ? hoveredIndex : null}
        selectedIndex={interactive ? selectedIndex : null}
        inspectedConnectionIndex={interactive ? inspectedConnectionIndex : null}
        theme={theme}
        haloEnabled={qualityPreset.haloEnabled}
        reducedMotion={reducedMotion}
        onHoverChange={interactive ? onHoverChange : () => {}}
        onSelectChange={interactive ? onSelectChange : () => {}}
      />

      {interactive && (
        <CameraController
          viewMode={cameraMode}
          focusLayerIndex={focusLayerIndex}
          focusNeuronPosition={focusNeuronPosition}
          autoTour={autoTour}
          hasLeftPanelOpen={hasLeftPanelOpen}
          resetSignal={resetSignal}
          reducedMotion={reducedMotion}
          onUserInteract={onUserCameraInteract}
        />
      )}
    </Canvas>
  );
}
