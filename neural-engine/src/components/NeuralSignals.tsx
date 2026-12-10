import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ANIMATION_CONFIG,
  SIGNAL_THEME_CONFIG,
} from '../config/animation.config';
import type { ThemeMode } from '../config/visual.config';
import type { PropagationScheduler } from '../engine/propagationScheduler';

interface NeuralSignalsProps {
  scheduler: PropagationScheduler;
  theme: ThemeMode;
}

const TEMP_OBJ = new THREE.Object3D();
const FORWARD_COLOR = new THREE.Color();
const OUTPUT_COLOR = new THREE.Color();
const TEMP_COLOR = new THREE.Color();

export function NeuralSignals({ scheduler, theme }: NeuralSignalsProps) {
  const coreRef = useRef<THREE.InstancedMesh>(null);
  const haloRef = useRef<THREE.InstancedMesh>(null);
  const capacity = scheduler.pool.capacity;
  const outputLayerIdx = scheduler.topology.layers.length - 1;
  const themeCfg = SIGNAL_THEME_CONFIG[theme];

  const { coreGeo, coreMat, haloGeo, haloMat } = useMemo(() => {
    const cGeo = new THREE.SphereGeometry(1, 14, 14);
    const cMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: themeCfg.useAdditive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    const hGeo = new THREE.SphereGeometry(1, 12, 12);
    const hMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: themeCfg.haloOpacity,
      depthWrite: false,
      blending: themeCfg.useAdditive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    return { coreGeo: cGeo, coreMat: cMat, haloGeo: hGeo, haloMat: hMat };
  }, []);

  useEffect(() => {
    const blending = themeCfg.useAdditive
      ? THREE.AdditiveBlending
      : THREE.NormalBlending;
    coreMat.blending = blending;
    haloMat.blending = blending;
    haloMat.opacity = themeCfg.haloOpacity;
    coreMat.needsUpdate = true;
    haloMat.needsUpdate = true;
  }, [themeCfg, coreMat, haloMat]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      coreMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
    };
  }, [coreGeo, coreMat, haloGeo, haloMat]);

  useFrame(() => {
    const coreMesh = coreRef.current;
    const haloMesh = haloRef.current;
    if (!coreMesh || !haloMesh) return;

    FORWARD_COLOR.set(themeCfg.forwardColor);
    OUTPUT_COLOR.set(themeCfg.outputColor);

    const signals = scheduler.pool.signals;
    const neurons = scheduler.topology.neurons;

    for (let i = 0; i < capacity; i++) {
      const s = signals[i];
      if (!s.active || s.progress < 0) {
        TEMP_OBJ.position.set(0, 0, 0);
        TEMP_OBJ.scale.setScalar(0);
        TEMP_OBJ.updateMatrix();
        coreMesh.setMatrixAt(i, TEMP_OBJ.matrix);
        haloMesh.setMatrixAt(i, TEMP_OBJ.matrix);
        continue;
      }

      const src =
        s.direction === 'backward'
          ? neurons[s.targetIndex].position
          : neurons[s.sourceIndex].position;
      const dst =
        s.direction === 'backward'
          ? neurons[s.sourceIndex].position
          : neurons[s.targetIndex].position;

      // Subtle smoothstep easing for organic computational motion
      const t = s.progress;
      const eased = t * t * (3 - 2 * t);

      const x = src[0] + (dst[0] - src[0]) * eased;
      const y = src[1] + (dst[1] - src[1]) * eased;
      const z = src[2] + (dst[2] - src[2]) * eased;

      const radius = ANIMATION_CONFIG.signalRadius * (0.75 + s.intensity * 0.35);
      TEMP_OBJ.position.set(x, y, z);
      TEMP_OBJ.scale.setScalar(radius);
      TEMP_OBJ.updateMatrix();
      coreMesh.setMatrixAt(i, TEMP_OBJ.matrix);

      TEMP_OBJ.scale.setScalar(radius * ANIMATION_CONFIG.signalHaloMultiplier);
      TEMP_OBJ.updateMatrix();
      haloMesh.setMatrixAt(i, TEMP_OBJ.matrix);

      const isNegative =
        s.weightedContribution !== null && s.weightedContribution < 0;
      TEMP_COLOR.copy(
        s.direction === 'backward' ||
          isNegative ||
          s.targetLayer === outputLayerIdx
          ? OUTPUT_COLOR
          : FORWARD_COLOR,
      );
      coreMesh.setColorAt(i, TEMP_COLOR);
      haloMesh.setColorAt(i, TEMP_COLOR);
    }

    coreMesh.instanceMatrix.needsUpdate = true;
    haloMesh.instanceMatrix.needsUpdate = true;
    if (coreMesh.instanceColor) coreMesh.instanceColor.needsUpdate = true;
    if (haloMesh.instanceColor) haloMesh.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh
        ref={coreRef}
        args={[coreGeo, coreMat, capacity]}
        raycast={() => null}
      />
      <instancedMesh
        ref={haloRef}
        args={[haloGeo, haloMat, capacity]}
        raycast={() => null}
      />
    </group>
  );
}
