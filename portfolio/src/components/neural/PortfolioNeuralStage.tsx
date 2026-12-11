'use client';

import {
  Component,
  type MutableRefObject,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { NeuralAtmosphere } from '@neural-engine/components/NeuralAtmosphere';
import type { ConnectionDisplayMode } from '@neural-engine/components/NeuralConnections';
import { NeuronTooltip } from '@neural-engine/components/NeuronTooltip';
import { MODEL_CONFIG } from '@neural-engine/config/model.config';
import { NETWORK_CONFIG } from '@neural-engine/config/network.config';
import {
  QUALITY_PRESETS,
  resolveAutoQuality,
} from '@neural-engine/config/quality.config';
import {
  THEME_PALETTES,
  VISUAL_CONFIG,
  type ThemeMode,
} from '@neural-engine/config/visual.config';
import { runForwardPass } from '@neural-engine/engine/model/forwardPropagation';
import { createNeuralModel } from '@neural-engine/engine/model/neuralModel';
import { buildNetworkTopology } from '@neural-engine/engine/topology';
import {
  usePropagation,
  type PropagationControls,
} from '@neural-engine/hooks/usePropagation';
import type { NetworkTopology } from '@neural-engine/engine/types';
import { PortfolioCameraRig } from './PortfolioCameraRig';
import { PortfolioNeuralConnections } from './PortfolioNeuralConnections';
import { PortfolioNeuralSignals } from './PortfolioNeuralSignals';
import { PortfolioNeuronLayer } from './PortfolioNeuronLayer';

export interface PortfolioNeuralStageProps {
  theme: ThemeMode;
  connectionMode?: ConnectionDisplayMode;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: MutableRefObject<number>;
  isInView: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
  onFirstFrame?: () => void;
  onWebGLUnavailable?: () => void;
  onHoverNeuronChange?: (neuronLabel: string | null) => void;
  onManualOrbitChange?: (orbited: boolean) => void;
  resetToken: number;
}

interface InnerSceneProps {
  topology: NetworkTopology;
  propagation: PropagationControls;
  connectionMode: ConnectionDisplayMode;
  hoveredIndex: number | null;
  selectedIndex: number | null;
  theme: ThemeMode;
  haloEnabled: boolean;
  atmosphereEnabled: boolean;
  atmosphereParticleCount: number;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: MutableRefObject<number>;
  isInView: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
  onHoverChange: (index: number | null) => void;
  onSelectChange: (index: number | null) => void;
  onFirstFrame?: () => void;
  onUserOrbit: () => void;
  resetToken: number;
}

function SceneInvalidator({
  theme,
  hoveredIndex,
  selectedIndex,
  isInView,
  reducedMotion,
}: {
  theme: ThemeMode;
  hoveredIndex: number | null;
  selectedIndex: number | null;
  isInView: boolean;
  reducedMotion: boolean;
}) {
  const { invalidate } = useThree();
  useEffect(() => {
    invalidate();
  }, [invalidate, theme, hoveredIndex, selectedIndex, isInView, reducedMotion]);
  return null;
}

function PortfolioNetworkController({
  topology,
  propagation,
  connectionMode,
  hoveredIndex,
  selectedIndex,
  theme,
  haloEnabled,
  pointerRef,
  isInView,
  isFinePointer,
  reducedMotion,
  entranceProgressRef,
  onHoverChange,
  onSelectChange,
  onFirstFrame,
}: {
  topology: NetworkTopology;
  propagation: PropagationControls;
  connectionMode: ConnectionDisplayMode;
  hoveredIndex: number | null;
  selectedIndex: number | null;
  theme: ThemeMode;
  haloEnabled: boolean;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  isInView: boolean;
  isFinePointer: boolean;
  reducedMotion: boolean;
  entranceProgressRef: MutableRefObject<number>;
  onHoverChange: (index: number | null) => void;
  onSelectChange: (index: number | null) => void;
  onFirstFrame?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const dynamicLightRef = useRef<THREE.PointLight>(null);
  const entranceClockRef = useRef(0);
  const signalsStartedRef = useRef(false);
  const reportedFrameRef = useRef(false);
  const palette = THEME_PALETTES[theme];

  const activeNeuronIndex = hoveredIndex ?? selectedIndex;
  const activeNeuron =
    activeNeuronIndex !== null ? topology.neurons[activeNeuronIndex] : null;

  // Populate steady-state equilibrium activations under reduced-motion mode
  useEffect(() => {
    if (!reducedMotion) return;
    entranceProgressRef.current = 1;
    const activations = propagation.scheduler.neuronActivations;
    const traces = propagation.scheduler.trace.neuronTraces;
    for (let i = 0; i < activations.length; i++) {
      activations[i].state = 'activated';
      activations[i].intensity = traces[i]?.visualIntensity ?? 0.28;
      activations[i].holdRemaining = 1;
    }
  }, [reducedMotion, propagation, entranceProgressRef]);

  useFrame(({ clock }, delta) => {
    if (!reportedFrameRef.current) {
      reportedFrameRef.current = true;
      onFirstFrame?.();
    }

    const clampedDelta = Math.min(delta, 0.05);

    if (!reducedMotion) {
      entranceClockRef.current = Math.min(
        2.0,
        entranceClockRef.current + clampedDelta,
      );
      // 200-900ms layer reveal ramp
      entranceProgressRef.current = THREE.MathUtils.clamp(
        (entranceClockRef.current - 0.14) / 0.76,
        0,
        1,
      );

      // Start mathematical signal wave cleanly around ~500ms after layers begin emerging
      if (entranceClockRef.current >= 0.48 && !signalsStartedRef.current) {
        signalsStartedRef.current = true;
        propagation.scheduler.reset(true);
      }

      if (
        signalsStartedRef.current &&
        isInView &&
        !propagation.isDocumentHidden &&
        propagation.isPlaying
      ) {
        propagation.scheduler.step(
          clampedDelta * propagation.speed,
          true,
          propagation.loop,
          propagation.setPhase,
        );
      }

      if (groupRef.current) {
        const t = clock.getElapsedTime();
        const emergeScale =
          0.95 + THREE.MathUtils.smoothstep(entranceProgressRef.current, 0, 1) * 0.05;
        groupRef.current.scale.setScalar(emergeScale);
        groupRef.current.rotation.y =
          Math.sin(t * VISUAL_CONFIG.camera.idleDriftSpeed) * 0.026;
        groupRef.current.position.y =
          Math.sin(t * VISUAL_CONFIG.camera.idleDriftSpeed * 1.35) * 0.08;
      }
    } else if (groupRef.current) {
      groupRef.current.scale.setScalar(1);
      groupRef.current.rotation.y = 0;
      groupRef.current.position.y = 0;
    }

    if (dynamicLightRef.current && isFinePointer && !reducedMotion) {
      const targetX = pointerRef.current.x * 6.5;
      const targetY = 3.5 - pointerRef.current.y * 3.5;
      const damp = 1 - Math.exp(-5 * clampedDelta);
      dynamicLightRef.current.position.x = THREE.MathUtils.lerp(
        dynamicLightRef.current.position.x,
        targetX,
        damp,
      );
      dynamicLightRef.current.position.y = THREE.MathUtils.lerp(
        dynamicLightRef.current.position.y,
        targetY,
        damp,
      );
    }
  });

  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} />
      <directionalLight
        position={[10, 12, 14]}
        intensity={palette.directionalIntensity}
        color="#ffffff"
      />
      <pointLight
        ref={dynamicLightRef}
        position={[-8, 3, 11]}
        intensity={
          theme === 'dark'
            ? palette.pointLightIntensity * 1.15
            : palette.pointLightIntensity * 0.9
        }
        color={palette.pointLight1Color}
      />
      <pointLight
        position={[9, -5, -9]}
        intensity={palette.pointLightIntensity * 0.75}
        color={palette.pointLight2Color}
      />

      <group ref={groupRef}>
        <PortfolioNeuralConnections
          topology={topology}
          connectionTraces={propagation.scheduler.trace.connectionTraces}
          connectionMode={connectionMode}
          activeNeuronIndex={activeNeuronIndex}
          theme={theme}
          entranceProgressRef={entranceProgressRef}
          reducedMotion={reducedMotion}
        />

        {!reducedMotion && (
          <PortfolioNeuralSignals
            scheduler={propagation.scheduler}
            theme={theme}
          />
        )}

        <PortfolioNeuronLayer
          topology={topology}
          neuronActivations={propagation.scheduler.neuronActivations}
          hoveredIndex={hoveredIndex}
          selectedIndex={selectedIndex}
          theme={theme}
          haloEnabled={haloEnabled}
          entranceProgressRef={entranceProgressRef}
          reducedMotion={reducedMotion}
          onHoverChange={onHoverChange}
          onSelectChange={onSelectChange}
        />

        {activeNeuron && (
          <NeuronTooltip
            neuron={activeNeuron}
            neuronTrace={
              activeNeuronIndex !== null
                ? propagation.scheduler.trace.neuronTraces[activeNeuronIndex]
                : undefined
            }
            totalLayers={topology.layers.length}
          />
        )}
      </group>
    </>
  );
}

function InnerHeroScene({
  topology,
  propagation,
  connectionMode,
  hoveredIndex,
  selectedIndex,
  theme,
  haloEnabled,
  atmosphereEnabled,
  atmosphereParticleCount,
  pointerRef,
  scrollProgressRef,
  isInView,
  isFinePointer,
  reducedMotion,
  onHoverChange,
  onSelectChange,
  onFirstFrame,
  onUserOrbit,
  resetToken,
}: InnerSceneProps) {
  const entranceProgressRef = useRef(reducedMotion ? 1 : 0);

  return (
    <>
      <SceneInvalidator
        theme={theme}
        hoveredIndex={hoveredIndex}
        selectedIndex={selectedIndex}
        isInView={isInView}
        reducedMotion={reducedMotion}
      />

      {atmosphereEnabled && !reducedMotion && (
        <NeuralAtmosphere
          theme={theme}
          particleCount={Math.min(64, atmosphereParticleCount)}
          enabled={atmosphereEnabled}
        />
      )}

      <PortfolioNetworkController
        topology={topology}
        propagation={propagation}
        connectionMode={connectionMode}
        hoveredIndex={hoveredIndex}
        selectedIndex={selectedIndex}
        theme={theme}
        haloEnabled={haloEnabled}
        pointerRef={pointerRef}
        isInView={isInView}
        isFinePointer={isFinePointer}
        reducedMotion={reducedMotion}
        entranceProgressRef={entranceProgressRef}
        onHoverChange={onHoverChange}
        onSelectChange={onSelectChange}
        onFirstFrame={onFirstFrame}
      />

      <PortfolioCameraRig
        pointerRef={pointerRef}
        scrollProgressRef={scrollProgressRef}
        entranceProgressRef={entranceProgressRef}
        isFinePointer={isFinePointer}
        reducedMotion={reducedMotion}
        onUserOrbit={onUserOrbit}
        resetToken={resetToken}
      />
    </>
  );
}

class HeroWebGLErrorBoundary extends Component<
  { children: ReactNode; onUnavailable?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onUnavailable?.();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * Portfolio hero stage integrating the authentic 8-14-18-14-4 Neural Engine
 * mathematics with responsive camera framing, visibility pausing, and light-theme legibility.
 */
export function PortfolioNeuralStage({
  theme,
  connectionMode = 'significant',
  pointerRef,
  scrollProgressRef,
  isInView,
  isFinePointer,
  reducedMotion,
  onFirstFrame,
  onWebGLUnavailable,
  onHoverNeuronChange,
  onManualOrbitChange,
  resetToken,
}: PortfolioNeuralStageProps) {
  const [contextLost, setContextLost] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const topology = useMemo(() => buildNetworkTopology(NETWORK_CONFIG), []);
  const model = useMemo(
    () => createNeuralModel(NETWORK_CONFIG.layers, MODEL_CONFIG.seed),
    [],
  );
  const trace = useMemo(
    () => runForwardPass(model, MODEL_CONFIG.defaultInput, topology),
    [model, topology],
  );

  const resolvedQuality = useMemo(() => resolveAutoQuality(), []);
  const qualityPreset = QUALITY_PRESETS[resolvedQuality];

  const propagation = usePropagation(
    topology,
    trace,
    null,
    reducedMotion,
  );

  useEffect(() => {
    const active = hoveredIndex ?? selectedIndex;
    if (active === null) {
      onHoverNeuronChange?.(null);
      return;
    }
    const n = topology.neurons[active];
    onHoverNeuronChange?.(n ? `${n.id} · ${n.layerLabel}` : null);
  }, [hoveredIndex, selectedIndex, topology, onHoverNeuronChange]);

  const handleUserOrbit = useCallback(() => {
    onManualOrbitChange?.(true);
  }, [onManualOrbitChange]);

  if (contextLost) {
    return null;
  }

  return (
    <HeroWebGLErrorBoundary onUnavailable={onWebGLUnavailable}>
      <Canvas
        frameloop={
          isInView && !propagation.isDocumentHidden && !reducedMotion
            ? 'always'
            : 'demand'
        }
        dpr={qualityPreset.dpr}
        camera={{
          position: VISUAL_CONFIG.camera.initialPosition,
          fov: VISUAL_CONFIG.camera.fov,
          near: 0.1,
          far: 120,
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: true,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              setContextLost(true);
              onWebGLUnavailable?.();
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
        onPointerMissed={() => setSelectedIndex(null)}
        data-portfolio-native-cursor
        style={{ background: 'transparent', cursor: hoveredIndex === null ? undefined : 'pointer' }}
      >
        <InnerHeroScene
          topology={topology}
          propagation={propagation}
          connectionMode={connectionMode}
          hoveredIndex={hoveredIndex}
          selectedIndex={selectedIndex}
          theme={theme}
          haloEnabled={qualityPreset.haloEnabled}
          atmosphereEnabled={qualityPreset.atmosphereEnabled}
          atmosphereParticleCount={qualityPreset.atmosphereParticleCount}
          pointerRef={pointerRef}
          scrollProgressRef={scrollProgressRef}
          isInView={isInView}
          isFinePointer={isFinePointer}
          reducedMotion={reducedMotion}
          onHoverChange={setHoveredIndex}
          onSelectChange={setSelectedIndex}
          onFirstFrame={onFirstFrame}
          onUserOrbit={handleUserOrbit}
          resetToken={resetToken}
        />
      </Canvas>
    </HeroWebGLErrorBoundary>
  );
}
