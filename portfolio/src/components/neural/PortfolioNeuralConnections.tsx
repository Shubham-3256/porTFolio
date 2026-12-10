'use client';

import { type MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ConnectionDisplayMode } from '@neural-engine/components/NeuralConnections';
import type { ThemeMode } from '@neural-engine/config/visual.config';
import type { ConnectionTrace } from '@neural-engine/engine/model/model.types';
import type { NetworkTopology } from '@neural-engine/engine/types';

interface PortfolioNeuralConnectionsProps {
  topology: NetworkTopology;
  connectionTraces?: readonly ConnectionTrace[];
  connectionMode?: ConnectionDisplayMode;
  activeNeuronIndex: number | null;
  theme: ThemeMode;
  entranceProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aColor;
  attribute float aAlpha;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uGlobalOpacity;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float alpha = clamp(vAlpha * uGlobalOpacity, 0.0, 1.0);
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

const DARK_COLORS = {
  base: '#94A3B8',
  positive: '#38BDF8',
  negative: '#8B5CF6',
  dim: '#334155',
} as const;

const LIGHT_COLORS = {
  base: '#CBD5E1',
  positive: '#0284C7',
  negative: '#6D28D9',
  dim: '#E2E8F0',
} as const;

const BASE_COLOR = new THREE.Color();
const POS_COLOR = new THREE.Color();
const NEG_COLOR = new THREE.Color();
const DIM_COLOR = new THREE.Color();

/**
 * Portfolio-side presentation adapter for network connections using per-vertex alpha.
 * Keeps all 672 mathematical edges intact while giving Light Mode crisp, untangled
 * vector transparency instead of darkened charcoal overlap under NormalBlending.
 */
export function PortfolioNeuralConnections({
  topology,
  connectionTraces,
  connectionMode = 'significant',
  activeNeuronIndex,
  theme,
  entranceProgressRef,
  reducedMotion,
}: PortfolioNeuralConnectionsProps) {
  const connectionCount = topology.connections.length;
  const layerTransitions = Math.max(1, topology.layers.length - 1);
  const activeSetRef = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (activeNeuronIndex === null) {
      activeSetRef.current = null;
      return;
    }
    const adjacency = topology.adjacencyByNeuronIndex[activeNeuronIndex];
    activeSetRef.current = new Set<number>([
      ...adjacency.incomingConnectionIndices,
      ...adjacency.outgoingConnectionIndices,
    ]);
  }, [topology, activeNeuronIndex]);

  const { geometry, material, colorAttr, alphaAttr } = useMemo(() => {
    const positions = new Float32Array(connectionCount * 2 * 3);
    const colors = new Float32Array(connectionCount * 2 * 3);
    const alphas = new Float32Array(connectionCount * 2);

    const initialBase = theme === 'dark' ? DARK_COLORS.base : LIGHT_COLORS.base;
    BASE_COLOR.set(initialBase);

    for (let i = 0; i < connectionCount; i++) {
      const conn = topology.connections[i];
      const src = topology.neurons[conn.sourceIndex].position;
      const dst = topology.neurons[conn.targetIndex].position;

      const pOffset = i * 6;
      positions[pOffset] = src[0];
      positions[pOffset + 1] = src[1];
      positions[pOffset + 2] = src[2];
      positions[pOffset + 3] = dst[0];
      positions[pOffset + 4] = dst[1];
      positions[pOffset + 5] = dst[2];

      colors[pOffset] = BASE_COLOR.r;
      colors[pOffset + 1] = BASE_COLOR.g;
      colors[pOffset + 2] = BASE_COLOR.b;
      colors[pOffset + 3] = BASE_COLOR.r;
      colors[pOffset + 4] = BASE_COLOR.g;
      colors[pOffset + 5] = BASE_COLOR.b;

      const aOffset = i * 2;
      alphas[aOffset] = 0.05;
      alphas[aOffset + 1] = 0.05;
    }

    const cAttr = new THREE.BufferAttribute(colors, 3);
    const aAttr = new THREE.BufferAttribute(alphas, 1);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', cAttr);
    geo.setAttribute('aAlpha', aAttr);

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uGlobalOpacity: { value: reducedMotion ? 1.0 : 0.0 },
      },
    });

    return { geometry: geo, material: mat, colorAttr: cAttr, alphaAttr: aAttr };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topology, connectionCount]);

  useEffect(() => {
    material.blending =
      theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending;
    material.needsUpdate = true;
  }, [theme, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    const colors = colorAttr.array as Float32Array;
    const alphas = alphaAttr.array as Float32Array;
    const lerpFactor = reducedMotion ? 1 : Math.min(1, delta * 9);
    const isDark = theme === 'dark';
    const palette = isDark ? DARK_COLORS : LIGHT_COLORS;

    BASE_COLOR.set(palette.base);
    POS_COLOR.set(palette.positive);
    NEG_COLOR.set(palette.negative);
    DIM_COLOR.set(palette.dim);

    const activeSet = activeSetRef.current;
    const entrance = reducedMotion ? 1 : entranceProgressRef.current;
    const targetGlobalOpacity = THREE.MathUtils.smoothstep(entrance, 0.12, 0.72);
    material.uniforms.uGlobalOpacity.value = THREE.MathUtils.lerp(
      material.uniforms.uGlobalOpacity.value,
      targetGlobalOpacity,
      lerpFactor,
    );

    let colorsDirty = false;
    let alphasDirty = false;

    for (let i = 0; i < connectionCount; i++) {
      const cOffset = i * 6;
      const aOffset = i * 2;
      const conn = topology.connections[i];
      const cTrace = connectionTraces?.[i];
      const mag = cTrace?.visualIntensity ?? 0.35;
      const isNeg = cTrace ? cTrace.weightedContribution < 0 : false;

      const layerStart = (conn.sourceLayer / layerTransitions) * 0.55;
      const layerGate = reducedMotion
        ? 1
        : THREE.MathUtils.smoothstep(
            entrance,
            layerStart,
            Math.min(1, layerStart + 0.4),
          );

      let tr: number;
      let tg: number;
      let tb: number;
      let targetAlpha: number;

      if (activeSet !== null) {
        if (activeSet.has(i)) {
          const activeColor = isNeg ? NEG_COLOR : POS_COLOR;
          tr = activeColor.r;
          tg = activeColor.g;
          tb = activeColor.b;
          targetAlpha = isDark ? 0.72 : 0.78;
        } else {
          tr = DIM_COLOR.r;
          tg = DIM_COLOR.g;
          tb = DIM_COLOR.b;
          targetAlpha = isDark ? 0.035 : 0.025;
        }
      } else if (connectionMode === 'significant') {
        const threshold = isDark ? 0.34 : 0.42;
        if (mag >= threshold) {
          const c = isNeg ? NEG_COLOR : POS_COLOR;
          tr = c.r;
          tg = c.g;
          tb = c.b;
          targetAlpha = isDark ? 0.14 + mag * 0.24 : 0.22 + mag * 0.34;
        } else {
          tr = BASE_COLOR.r;
          tg = BASE_COLOR.g;
          tb = BASE_COLOR.b;
          targetAlpha = isDark ? 0.042 : 0.036;
        }
      } else if (connectionMode === 'active') {
        if (mag >= 0.52) {
          const c = isNeg ? NEG_COLOR : POS_COLOR;
          tr = c.r;
          tg = c.g;
          tb = c.b;
          targetAlpha = isDark ? 0.18 + mag * 0.26 : 0.26 + mag * 0.34;
        } else {
          tr = BASE_COLOR.r;
          tg = BASE_COLOR.g;
          tb = BASE_COLOR.b;
          targetAlpha = isDark ? 0.025 : 0.022;
        }
      } else {
        tr = BASE_COLOR.r;
        tg = BASE_COLOR.g;
        tb = BASE_COLOR.b;
        targetAlpha = isDark ? 0.06 + mag * 0.1 : 0.04 + mag * 0.08;
      }

      targetAlpha *= layerGate;

      const nr = THREE.MathUtils.lerp(colors[cOffset], tr, lerpFactor);
      const ng = THREE.MathUtils.lerp(colors[cOffset + 1], tg, lerpFactor);
      const nb = THREE.MathUtils.lerp(colors[cOffset + 2], tb, lerpFactor);
      const na = THREE.MathUtils.lerp(alphas[aOffset], targetAlpha, lerpFactor);

      if (
        Math.abs(nr - colors[cOffset]) > 0.001 ||
        Math.abs(ng - colors[cOffset + 1]) > 0.001 ||
        Math.abs(nb - colors[cOffset + 2]) > 0.001
      ) {
        colorsDirty = true;
      }
      if (Math.abs(na - alphas[aOffset]) > 0.0008) {
        alphasDirty = true;
      }

      colors[cOffset] = nr;
      colors[cOffset + 1] = ng;
      colors[cOffset + 2] = nb;
      colors[cOffset + 3] = nr;
      colors[cOffset + 4] = ng;
      colors[cOffset + 5] = nb;

      alphas[aOffset] = na;
      alphas[aOffset + 1] = na;
    }

    if (colorsDirty) colorAttr.needsUpdate = true;
    if (alphasDirty) alphaAttr.needsUpdate = true;
  });

  return (
    <lineSegments geometry={geometry} material={material} raycast={() => null} />
  );
}
