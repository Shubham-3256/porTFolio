'use client';

import { type MutableRefObject, useEffect, useMemo, useRef } from 'react';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NETWORK_CONFIG } from '@neural-engine/config/network.config';
import {
  THEME_PALETTES,
  VISUAL_CONFIG,
  type ThemeMode,
} from '@neural-engine/config/visual.config';
import type { NeuronActivationRecord } from '@neural-engine/engine/signal.types';
import type { NetworkTopology } from '@neural-engine/engine/types';

interface PortfolioNeuronLayerProps {
  topology: NetworkTopology;
  neuronActivations: readonly NeuronActivationRecord[];
  hoveredIndex: number | null;
  selectedIndex: number | null;
  theme: ThemeMode;
  haloEnabled?: boolean;
  entranceProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  onHoverChange: (index: number | null) => void;
  onSelectChange: (index: number | null) => void;
}

const PORTFOLIO_LAYER_COLORS: Record<ThemeMode, readonly string[]> = {
  dark: ['#22D3EE', '#3B82F6', '#6366F1', '#A78BFA', '#F1F5F9'],
  light: ['#0891B2', '#2563EB', '#4F46E5', '#7C3AED', '#0F172A'],
};

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aOffset;
  attribute float aScale;
  attribute vec3 aColor;
  attribute float aActivation;
  attribute float aSelected;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vActivation;
  varying float vSelected;

  void main() {
    vUv = uv;
    vColor = aColor;
    vActivation = aActivation;
    vSelected = aSelected;

    vec4 mvPosition = modelViewMatrix * vec4(aOffset, 1.0);
    mvPosition.xy += position.xy * aScale;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uIsDark;
  uniform float uHaloEnabled;
  uniform float uGlobalAlpha;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vActivation;
  varying float vSelected;

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float dist = length(centered);
    if (dist > 1.0) discard;

    // Slightly broader, crisper core in light mode so colored layer hue reads cleanly on ivory
    float coreRadius = uIsDark > 0.5 ? 0.31 : 0.37;
    float core = smoothstep(coreRadius, 0.06, dist);

    float falloff = mix(5.2, 2.9, clamp(vActivation + vSelected * 0.6, 0.0, 1.0));
    float halo = exp(-dist * falloff) * uHaloEnabled;

    // Subtle crisp collar ring in light theme + highlight ring when hovered/selected
    float lightCollar = (1.0 - uIsDark) * smoothstep(0.08, 0.015, abs(dist - 0.48)) * 0.24;
    float selectedRing = smoothstep(0.065, 0.015, abs(dist - 0.60)) * vSelected * 0.9;

    float haloStrength = uIsDark > 0.5 ? 0.52 : 0.34;
    float alpha = clamp(core * 0.98 + halo * haloStrength + lightCollar + selectedRing, 0.0, 1.0) * uGlobalAlpha;
    if (alpha < 0.008) discard;

    vec3 coreTint = mix(
      vColor,
      vec3(1.0),
      uIsDark > 0.5 ? 0.42 * core : 0.1 * core
    );
    vec3 finalColor = mix(vColor, coreTint, core) + vec3(uIsDark > 0.5 ? 0.25 : 0.05) * selectedRing;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

const TEMP_OBJECT = new THREE.Object3D();
const TEMP_COLOR = new THREE.Color();
const TARGET_COLOR = new THREE.Color();
const HIGHLIGHT_COLOR = new THREE.Color();
const DIM_COLOR = new THREE.Color();

/**
 * Portfolio-side neuron billboard adapter:
 * - Preserves exact Neural Engine topology, instanced rendering, activations, and raycasting
 * - Improves Light Theme colored-node chroma and layer differentiation on ivory surfaces
 */
export function PortfolioNeuronLayer({
  topology,
  neuronActivations,
  hoveredIndex,
  selectedIndex,
  theme,
  haloEnabled = true,
  entranceProgressRef,
  reducedMotion,
  onHoverChange,
  onSelectChange,
}: PortfolioNeuronLayerProps) {
  const pickMeshRef = useRef<THREE.InstancedMesh>(null);
  const count = topology.neurons.length;
  const outputLayerIndex = topology.layers.length - 1;
  const layerDivisor = Math.max(1, outputLayerIndex);
  const activeIndex = hoveredIndex ?? selectedIndex;
  const palette = THEME_PALETTES[theme];
  const layerColors = PORTFOLIO_LAYER_COLORS[theme];

  const currentScalesRef = useRef<Float32Array>(new Float32Array(count));
  const currentColorsRef = useRef<Float32Array>(new Float32Array(count * 3));

  const {
    billboardGeo,
    shaderMat,
    scaleAttr,
    colorAttr,
    activationAttr,
    selectedAttr,
    pickGeo,
    pickMat,
  } = useMemo(() => {
    const baseQuad = new THREE.PlaneGeometry(1, 1);
    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = baseQuad.index;
    instGeo.attributes.position = baseQuad.attributes.position;
    instGeo.attributes.uv = baseQuad.attributes.uv;
    instGeo.instanceCount = count;

    const offsets = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const activations = new Float32Array(count);
    const selected = new Float32Array(count);
    const initialColors = PORTFOLIO_LAYER_COLORS[theme];

    for (let i = 0; i < count; i++) {
      const n = topology.neurons[i];
      offsets[i * 3] = n.position[0];
      offsets[i * 3 + 1] = n.position[1];
      offsets[i * 3 + 2] = n.position[2];

      const baseScale =
        VISUAL_CONFIG.neuron.baseRadius *
        (n.layerIndex === outputLayerIndex
          ? NETWORK_CONFIG.outputRadiusMultiplier
          : 1) *
        4.25;
      scales[i] = baseScale;
      currentScalesRef.current[i] = baseScale;

      TEMP_COLOR.set(initialColors[n.layerIndex % initialColors.length]);
      colors[i * 3] = TEMP_COLOR.r;
      colors[i * 3 + 1] = TEMP_COLOR.g;
      colors[i * 3 + 2] = TEMP_COLOR.b;
      currentColorsRef.current[i * 3] = TEMP_COLOR.r;
      currentColorsRef.current[i * 3 + 1] = TEMP_COLOR.g;
      currentColorsRef.current[i * 3 + 2] = TEMP_COLOR.b;
    }

    const sAttr = new THREE.InstancedBufferAttribute(scales, 1);
    const cAttr = new THREE.InstancedBufferAttribute(colors, 3);
    const aAttr = new THREE.InstancedBufferAttribute(activations, 1);
    const selAttr = new THREE.InstancedBufferAttribute(selected, 1);

    instGeo.setAttribute(
      'aOffset',
      new THREE.InstancedBufferAttribute(offsets, 3),
    );
    instGeo.setAttribute('aScale', sAttr);
    instGeo.setAttribute('aColor', cAttr);
    instGeo.setAttribute('aActivation', aAttr);
    instGeo.setAttribute('aSelected', selAttr);

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uIsDark: { value: theme === 'dark' ? 1.0 : 0.0 },
        uHaloEnabled: { value: haloEnabled ? 1.0 : 0.0 },
        uGlobalAlpha: { value: reducedMotion ? 1.0 : 0.0 },
      },
    });

    const pGeo = new THREE.SphereGeometry(1, 8, 8);
    const pMat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
    });

    return {
      billboardGeo: instGeo,
      shaderMat: mat,
      scaleAttr: sAttr,
      colorAttr: cAttr,
      activationAttr: aAttr,
      selectedAttr: selAttr,
      pickGeo: pGeo,
      pickMat: pMat,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topology, count, outputLayerIndex]);

  useEffect(() => {
    shaderMat.uniforms.uIsDark.value = theme === 'dark' ? 1.0 : 0.0;
    shaderMat.uniforms.uHaloEnabled.value = haloEnabled ? 1.0 : 0.0;
  }, [theme, haloEnabled, shaderMat]);

  useEffect(() => {
    const pickMesh = pickMeshRef.current;
    if (!pickMesh) return;
    for (let i = 0; i < count; i++) {
      const n = topology.neurons[i];
      TEMP_OBJECT.position.set(n.position[0], n.position[1], n.position[2]);
      TEMP_OBJECT.scale.setScalar(VISUAL_CONFIG.neuron.baseRadius * 1.5);
      TEMP_OBJECT.updateMatrix();
      pickMesh.setMatrixAt(i, TEMP_OBJECT.matrix);
    }
    pickMesh.instanceMatrix.needsUpdate = true;
  }, [topology, count]);

  useEffect(() => {
    return () => {
      billboardGeo.dispose();
      shaderMat.dispose();
      pickGeo.dispose();
      pickMat.dispose();
    };
  }, [billboardGeo, shaderMat, pickGeo, pickMat]);

  useFrame((_, delta) => {
    const lerpFactor = reducedMotion ? 1 : Math.min(1, delta * 11);
    const isDark = theme === 'dark';
    const entrance = reducedMotion ? 1 : entranceProgressRef.current;
    shaderMat.uniforms.uGlobalAlpha.value = THREE.MathUtils.smoothstep(
      entrance,
      0.04,
      0.55,
    );

    const connectedSet =
      activeIndex !== null
        ? topology.adjacencyByNeuronIndex[activeIndex]?.connectedNeuronIndices
        : null;

    HIGHLIGHT_COLOR.set(isDark ? palette.neuronHighlightTint : '#0284C7');
    DIM_COLOR.set(isDark ? palette.neuronDimTint : '#CBD5E1');

    const scales = scaleAttr.array as Float32Array;
    const colors = colorAttr.array as Float32Array;
    const acts = activationAttr.array as Float32Array;
    const sels = selectedAttr.array as Float32Array;

    let dirty = false;

    for (let i = 0; i < count; i++) {
      const neuron = topology.neurons[i];
      const isSelected = i === selectedIndex;
      const isHovered = i === hoveredIndex;
      const isConnected = connectedSet ? connectedSet.has(i) : false;
      const actIntensity = neuronActivations[i]?.intensity ?? 0;

      const layerStart = (neuron.layerIndex / layerDivisor) * 0.45;
      const layerReveal = reducedMotion
        ? 1
        : THREE.MathUtils.smoothstep(
            entrance,
            layerStart,
            Math.min(1, layerStart + 0.42),
          );

      let targetScale =
        VISUAL_CONFIG.neuron.baseRadius *
        (neuron.layerIndex === outputLayerIndex
          ? NETWORK_CONFIG.outputRadiusMultiplier
          : 1) *
        (isDark ? 4.25 : 4.55) *
        (0.55 + 0.45 * layerReveal);

      if (isSelected) {
        targetScale *= VISUAL_CONFIG.neuron.selectedScale;
      } else if (isHovered) {
        targetScale *= VISUAL_CONFIG.neuron.hoverScale;
      } else if (isConnected) {
        targetScale *= 1.15;
      } else if (activeIndex !== null) {
        targetScale *= 0.82;
      } else if (actIntensity > 0.01) {
        targetScale *= 1 + actIntensity * 0.25;
      }

      const prevScale = currentScalesRef.current[i];
      const nextScale = THREE.MathUtils.lerp(prevScale, targetScale, lerpFactor);
      if (Math.abs(nextScale - scales[i]) > 0.0005) dirty = true;
      currentScalesRef.current[i] = nextScale;
      scales[i] = nextScale;

      const layerColor = layerColors[neuron.layerIndex % layerColors.length];
      TARGET_COLOR.set(layerColor);
      if (isHovered || isSelected) {
        TARGET_COLOR.lerp(HIGHLIGHT_COLOR, isDark ? 0.55 : 0.35);
      } else if (isConnected) {
        TARGET_COLOR.lerp(HIGHLIGHT_COLOR, isDark ? 0.22 : 0.18);
      } else if (activeIndex !== null) {
        TARGET_COLOR.lerp(DIM_COLOR, isDark ? 0.7 : 0.62);
      } else if (actIntensity > 0.01) {
        TARGET_COLOR.lerp(HIGHLIGHT_COLOR, actIntensity * (isDark ? 0.48 : 0.3));
      }

      const cIdx = i * 3;
      const r = THREE.MathUtils.lerp(
        currentColorsRef.current[cIdx],
        TARGET_COLOR.r,
        lerpFactor,
      );
      const g = THREE.MathUtils.lerp(
        currentColorsRef.current[cIdx + 1],
        TARGET_COLOR.g,
        lerpFactor,
      );
      const b = THREE.MathUtils.lerp(
        currentColorsRef.current[cIdx + 2],
        TARGET_COLOR.b,
        lerpFactor,
      );
      if (
        Math.abs(r - colors[cIdx]) > 0.0008 ||
        Math.abs(g - colors[cIdx + 1]) > 0.0008 ||
        Math.abs(b - colors[cIdx + 2]) > 0.0008
      ) {
        dirty = true;
      }
      currentColorsRef.current[cIdx] = r;
      currentColorsRef.current[cIdx + 1] = g;
      currentColorsRef.current[cIdx + 2] = b;
      colors[cIdx] = r;
      colors[cIdx + 1] = g;
      colors[cIdx + 2] = b;

      const nextAct = THREE.MathUtils.lerp(acts[i], actIntensity, lerpFactor);
      if (Math.abs(nextAct - acts[i]) > 0.002) dirty = true;
      acts[i] = nextAct;

      const targetSel = isSelected || isHovered ? 1 : 0;
      const nextSel = THREE.MathUtils.lerp(sels[i], targetSel, lerpFactor);
      if (Math.abs(nextSel - sels[i]) > 0.005) dirty = true;
      sels[i] = nextSel;
    }

    if (dirty) {
      scaleAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;
      activationAttr.needsUpdate = true;
      selectedAttr.needsUpdate = true;
    }
  });

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (typeof event.instanceId === 'number') {
      if (hoveredIndex !== event.instanceId) {
        onHoverChange(event.instanceId);
      }
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    onHoverChange(null);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (typeof event.instanceId === 'number') {
      onSelectChange(
        selectedIndex === event.instanceId ? null : event.instanceId,
      );
    }
  };

  return (
    <group>
      <mesh geometry={billboardGeo} material={shaderMat} raycast={() => null} />
      <instancedMesh
        ref={pickMeshRef}
        args={[pickGeo, pickMat, count]}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      />
    </group>
  );
}
