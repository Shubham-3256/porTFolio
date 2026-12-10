import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  CAMERA_PRESETS,
  computeResponsiveDistanceMultiplier,
  type CameraViewMode,
} from '../config/camera.config';
import { NETWORK_CONFIG } from '../config/network.config';
import { VISUAL_CONFIG } from '../config/visual.config';
import type { Vec3 } from '../engine/types';

interface CameraControllerProps {
  viewMode: CameraViewMode;
  focusLayerIndex: number;
  focusNeuronPosition: Vec3 | null;
  autoTour: boolean;
  hasLeftPanelOpen: boolean;
  resetSignal: number;
  reducedMotion: boolean;
  onUserInteract: () => void;
}

const DESIRED_POS = new THREE.Vector3();
const DESIRED_TARGET = new THREE.Vector3();

export function CameraController({
  viewMode,
  focusLayerIndex,
  focusNeuronPosition,
  autoTour,
  hasLeftPanelOpen,
  resetSignal,
  reducedMotion,
  onUserInteract,
}: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, pointer, size } = useThree();
  const isTransitioningRef = useRef(true);
  const tourAngleRef = useRef(0);

  // Trigger smooth transition whenever mode, target, reset, or layout changes
  useEffect(() => {
    if (viewMode !== 'free') {
      isTransitioningRef.current = true;
    }
  }, [
    viewMode,
    focusLayerIndex,
    focusNeuronPosition,
    hasLeftPanelOpen,
    resetSignal,
    size.width,
    size.height,
  ]);

  // Cancel Auto Tour and transition on manual OrbitControls interaction
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const handleStart = () => {
      isTransitioningRef.current = false;
      onUserInteract();
    };
    controls.addEventListener('start', handleStart);
    return () => {
      controls.removeEventListener('start', handleStart);
    };
  }, [onUserInteract]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const clampedDelta = Math.min(delta, 0.05);
    const isDesktopLab = size.width > 768 && hasLeftPanelOpen;
    const labOffsetX = isDesktopLab ? -1.45 : 0;
    const respMult = computeResponsiveDistanceMultiplier(size.width, size.height);

    // Optional Auto Tour
    if (autoTour && !reducedMotion) {
      tourAngleRef.current += clampedDelta * 0.22;
      const a = tourAngleRef.current;
      const radius = 15.5 * respMult;
      DESIRED_POS.set(
        Math.sin(a) * radius * 0.65 + labOffsetX,
        3.2 + Math.sin(a * 0.7) * 1.4,
        Math.cos(a) * radius,
      );
      DESIRED_TARGET.set(labOffsetX, 0, 0);
      camera.position.lerp(DESIRED_POS, clampedDelta * 2.5);
      controls.target.lerp(DESIRED_TARGET, clampedDelta * 2.5);
      controls.update();
      return;
    }

    if (isTransitioningRef.current && viewMode !== 'free') {
      if (viewMode === 'cinematic') {
        const p = CAMERA_PRESETS.cinematic.position;
        DESIRED_POS.set(
          p[0] * respMult + labOffsetX,
          p[1] * (0.85 + 0.15 * respMult),
          p[2] * respMult,
        );
        DESIRED_TARGET.set(labOffsetX, 0, 0);
      } else if (viewMode === 'architecture') {
        const p = CAMERA_PRESETS.architecture.position;
        DESIRED_POS.set(labOffsetX, p[1], p[2] * respMult);
        DESIRED_TARGET.set(labOffsetX, 0, 0);
      } else if (viewMode === 'layer') {
        const halfSpan =
          ((NETWORK_CONFIG.layers.length - 1) * NETWORK_CONFIG.layerSpacing) / 2;
        const layerX = focusLayerIndex * NETWORK_CONFIG.layerSpacing - halfSpan;
        DESIRED_TARGET.set(layerX, 0, 0);
        DESIRED_POS.set(layerX - 3.8 * respMult, 2.1, 8.6 * respMult);
      } else if (viewMode === 'neuron' && focusNeuronPosition) {
        DESIRED_TARGET.set(
          focusNeuronPosition[0],
          focusNeuronPosition[1],
          focusNeuronPosition[2],
        );
        DESIRED_POS.set(
          focusNeuronPosition[0] - 3.2 * respMult,
          focusNeuronPosition[1] + 1.5,
          focusNeuronPosition[2] + 6.4 * respMult,
        );
      }

      const step = reducedMotion ? 1 : Math.min(1, clampedDelta * 5.2);
      camera.position.lerp(DESIRED_POS, step);
      controls.target.lerp(DESIRED_TARGET, step);
      controls.update();

      if (
        camera.position.distanceTo(DESIRED_POS) < 0.03 &&
        controls.target.distanceTo(DESIRED_TARGET) < 0.03
      ) {
        camera.position.copy(DESIRED_POS);
        controls.target.copy(DESIRED_TARGET);
        isTransitioningRef.current = false;
      }
      return;
    }

    // Subtle cursor-based parallax when idle in desktop Cinematic/Architecture
    if (!reducedMotion && size.width > 768 && (viewMode === 'cinematic' || viewMode === 'architecture')) {
      const targetX = labOffsetX + pointer.x * VISUAL_CONFIG.camera.parallaxStrength;
      const targetY = pointer.y * VISUAL_CONFIG.camera.parallaxStrength * 0.5;
      controls.target.x = THREE.MathUtils.lerp(controls.target.x, targetX, clampedDelta * 2.0);
      controls.target.y = THREE.MathUtils.lerp(controls.target.y, targetY, clampedDelta * 2.0);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={VISUAL_CONFIG.camera.dampingFactor}
      enablePan={false}
      minDistance={5.0}
      maxDistance={42.0}
      minPolarAngle={VISUAL_CONFIG.camera.minPolarAngle}
      maxPolarAngle={VISUAL_CONFIG.camera.maxPolarAngle}
      rotateSpeed={0.65}
      zoomSpeed={0.85}
    />
  );
}
