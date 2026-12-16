'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ThemeMode } from '@neural-engine/config/visual.config';
import type { PropagationScheduler } from '@neural-engine/engine/propagationScheduler';

interface PortfolioNeuralSignalsProps {
  scheduler: PropagationScheduler;
  theme: ThemeMode;
}

const HERO_SIGNAL_THEME = {
  dark: {
    forwardColor: '#22D3EE',
    outputColor: '#A78BFA',
    trailColor: '#38BDF8',
    coreOpacity: 0.94,
    haloOpacity: 0.22,
    trailOpacity: 0.64,
    additive: true,
  },
  light: {
    forwardColor: '#0284C7',
    outputColor: '#7C3AED',
    trailColor: '#2563EB',
    coreOpacity: 0.96,
    haloOpacity: 0.24,
    trailOpacity: 0.72,
    additive: false,
  },
} as const;

const SIGNAL_CORE_RADIUS = 0.038;
const SIGNAL_HALO_MULTIPLIER = 1.75;
const TRAIL_LENGTH = 0.14;

const TEMP_OBJ = new THREE.Object3D();
const FORWARD_COLOR = new THREE.Color();
const OUTPUT_COLOR = new THREE.Color();
const TRAIL_COLOR = new THREE.Color();
const TEMP_COLOR = new THREE.Color();

/**
 * Refined hero presentation for genuine PropagationScheduler pulses:
 * restrained small luminous cores and tapered path trails with no oversized blooms.
 */
export function PortfolioNeuralSignals({
  scheduler,
  theme,
}: PortfolioNeuralSignalsProps) {
  const coreRef = useRef<THREE.InstancedMesh>(null);
  const haloRef = useRef<THREE.InstancedMesh>(null);
  const capacity = scheduler.pool.capacity;
  const outputLayerIdx = scheduler.topology.layers.length - 1;
  const themeCfg = HERO_SIGNAL_THEME[theme];

  const {
    coreGeo,
    coreMat,
    haloGeo,
    haloMat,
    trailGeo,
    trailMat,
  } = useMemo(() => {
    const cGeo = new THREE.SphereGeometry(1, 12, 12);
    const cMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: themeCfg.coreOpacity,
      depthWrite: false,
      blending: themeCfg.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    const hGeo = new THREE.SphereGeometry(1, 10, 10);
    const hMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: themeCfg.haloOpacity,
      depthWrite: false,
      blending: themeCfg.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    const tPositions = new Float32Array(capacity * 2 * 3);
    const tColors = new Float32Array(capacity * 2 * 3);
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(tPositions, 3));
    tGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));

    const tMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: themeCfg.trailOpacity,
      depthWrite: false,
      blending: themeCfg.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    return {
      coreGeo: cGeo,
      coreMat: cMat,
      haloGeo: hGeo,
      haloMat: hMat,
      trailGeo: tGeo,
      trailMat: tMat,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capacity]);

  useEffect(() => {
    const blending = themeCfg.additive
      ? THREE.AdditiveBlending
      : THREE.NormalBlending;
    coreMat.blending = blending;
    coreMat.opacity = themeCfg.coreOpacity;
    haloMat.blending = blending;
    haloMat.opacity = themeCfg.haloOpacity;
    trailMat.blending = blending;
    trailMat.opacity = themeCfg.trailOpacity;
    coreMat.needsUpdate = true;
    haloMat.needsUpdate = true;
    trailMat.needsUpdate = true;
  }, [themeCfg, coreMat, haloMat, trailMat]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      coreMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      trailGeo.dispose();
      trailMat.dispose();
    };
  }, [coreGeo, coreMat, haloGeo, haloMat, trailGeo, trailMat]);

  useFrame(() => {
    const coreMesh = coreRef.current;
    const haloMesh = haloRef.current;
    if (!coreMesh || !haloMesh) return;

    const posAttr = trailGeo.getAttribute('position') as THREE.BufferAttribute;
    const colAttr = trailGeo.getAttribute('color') as THREE.BufferAttribute;
    const positions = posAttr.array as Float32Array;
    const colors = colAttr.array as Float32Array;

    FORWARD_COLOR.set(themeCfg.forwardColor);
    OUTPUT_COLOR.set(themeCfg.outputColor);
    TRAIL_COLOR.set(themeCfg.trailColor);

    const signals = scheduler.pool.signals;
    const neurons = scheduler.topology.neurons;

    for (let i = 0; i < capacity; i++) {
      const s = signals[i];
      const offset = i * 6;

      if (!s.active || s.progress < 0) {
        TEMP_OBJ.position.set(0, 0, 0);
        TEMP_OBJ.scale.setScalar(0);
        TEMP_OBJ.updateMatrix();
        coreMesh.setMatrixAt(i, TEMP_OBJ.matrix);
        haloMesh.setMatrixAt(i, TEMP_OBJ.matrix);

        positions[offset] = 0;
        positions[offset + 1] = 0;
        positions[offset + 2] = 0;
        positions[offset + 3] = 0;
        positions[offset + 4] = 0;
        positions[offset + 5] = 0;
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

      const tHead = s.progress;
      const headEased = tHead * tHead * (3 - 2 * tHead);
      const tTail = Math.max(0, tHead - TRAIL_LENGTH);
      const tailEased = tTail * tTail * (3 - 2 * tTail);

      const x = src[0] + (dst[0] - src[0]) * headEased;
      const y = src[1] + (dst[1] - src[1]) * headEased;
      const z = src[2] + (dst[2] - src[2]) * headEased;

      const radius = SIGNAL_CORE_RADIUS * (0.75 + s.intensity * 0.3);
      TEMP_OBJ.position.set(x, y, z);
      TEMP_OBJ.scale.setScalar(radius);
      TEMP_OBJ.updateMatrix();
      coreMesh.setMatrixAt(i, TEMP_OBJ.matrix);

      TEMP_OBJ.scale.setScalar(radius * SIGNAL_HALO_MULTIPLIER);
      TEMP_OBJ.updateMatrix();
      haloMesh.setMatrixAt(i, TEMP_OBJ.matrix);

      const isAccentTarget =
        s.direction === 'backward' ||
        (s.weightedContribution !== null && s.weightedContribution < 0) ||
        s.targetLayer === outputLayerIdx;

      TEMP_COLOR.copy(isAccentTarget ? OUTPUT_COLOR : FORWARD_COLOR);
      coreMesh.setColorAt(i, TEMP_COLOR);
      haloMesh.setColorAt(i, TEMP_COLOR);

      positions[offset] = src[0] + (dst[0] - src[0]) * tailEased;
      positions[offset + 1] = src[1] + (dst[1] - src[1]) * tailEased;
      positions[offset + 2] = src[2] + (dst[2] - src[2]) * tailEased;
      positions[offset + 3] = x;
      positions[offset + 4] = y;
      positions[offset + 5] = z;

      const trailTone = isAccentTarget ? OUTPUT_COLOR : TRAIL_COLOR;
      colors[offset] = trailTone.r * 0.08;
      colors[offset + 1] = trailTone.g * 0.08;
      colors[offset + 2] = trailTone.b * 0.08;
      colors[offset + 3] = trailTone.r * s.intensity;
      colors[offset + 4] = trailTone.g * s.intensity;
      colors[offset + 5] = trailTone.b * s.intensity;
    }

    coreMesh.instanceMatrix.needsUpdate = true;
    haloMesh.instanceMatrix.needsUpdate = true;
    if (coreMesh.instanceColor) coreMesh.instanceColor.needsUpdate = true;
    if (haloMesh.instanceColor) haloMesh.instanceColor.needsUpdate = true;
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  });

  return (
    <group>
      <lineSegments geometry={trailGeo} material={trailMat} raycast={() => null} />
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
