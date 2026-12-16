'use client';

import { type MutableRefObject, useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { VISUAL_CONFIG } from '@neural-engine/config/visual.config';

interface PortfolioCameraRigProps {
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: MutableRefObject<number>;
  entranceProgressRef: MutableRefObject<number>;
  isFinePointer: boolean;
  reducedMotion: boolean;
  onUserOrbit?: () => void;
  resetToken: number;
}

const DESIRED_POS = new THREE.Vector3();
const DESIRED_TARGET = new THREE.Vector3();
const DRAG_START_POS = new THREE.Vector3();

function computeHeroCameraPose(width: number, height: number, fovDeg: number) {
  const safeWidth = Math.max(240, width);
  const safeHeight = Math.max(150, height);
  const aspect = safeWidth / safeHeight;
  const tanHalfV = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);
  const tanHalfH = tanHalfV * aspect;

  const isDesktopSplit = safeWidth >= 1024;
  // Asymmetric negative target.x positions the 5-layer network in center-right field,
  // preserving editorial negative space behind larger desktop display typography
  const targetX = isDesktopSplit
    ? safeWidth >= 1900
      ? -3.95
      : safeWidth >= 1280
        ? -3.55
        : -3.05
    : 0;
  const targetY = isDesktopSplit ? -0.02 : -0.02;

  const minXExtent = isDesktopSplit ? 7.35 - targetX : 7.1;
  const minYExtent = isDesktopSplit ? 4.35 : 3.2;

  const distForWidth = minXExtent / Math.max(0.2, tanHalfH);
  const distForHeight = minYExtent / Math.max(0.2, tanHalfV);
  const baseDistance = Math.max(
    isDesktopSplit ? 16.8 : 12.2,
    distForWidth,
    distForHeight,
  );

  // Controlled oblique angle preserves clear 3D depth separation without pushing Layer 0 over text
  // Mobile uses a gentler angle so narrow portrait viewports keep all 5 layers clearly separated
  const dirX = isDesktopSplit ? -0.32 : -0.14;
  const dirY = isDesktopSplit ? 0.19 : 0.1;
  const dirZ = Math.sqrt(Math.max(0.1, 1 - dirX * dirX - dirY * dirY));

  return {
    target: [targetX, targetY, 0] as const,
    position: [
      targetX + dirX * baseDistance,
      targetY + dirY * baseDistance,
      dirZ * baseDistance,
    ] as const,
  };
}

/**
 * Frustum-aware hero camera rig:
 * - Fits all 5 neural layers across 320px..2560px viewports
 * - Handles 200-900ms entrance glide, fine-pointer parallax, and scroll depth shift
 * - Disables wheel zoom so natural scrolling is never hijacked
 */
export function PortfolioCameraRig({
  pointerRef,
  scrollProgressRef,
  entranceProgressRef,
  isFinePointer,
  reducedMotion,
  onUserOrbit,
  resetToken,
}: PortfolioCameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const manualOrbitRef = useRef(false);
  const smoothPointerRef = useRef({ x: 0, y: 0 });
  const didInitPoseRef = useRef(false);

  useEffect(() => {
    manualOrbitRef.current = false;
  }, [resetToken]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const handleStart = () => {
      DRAG_START_POS.copy(camera.position);
    };
    const handleEnd = () => {
      // Only treat real drags (not single neuron inspection clicks) as manual camera orbit
      if (camera.position.distanceTo(DRAG_START_POS) > 0.25) {
        manualOrbitRef.current = true;
        onUserOrbit?.();
      }
    };
    controls.addEventListener('start', handleStart);
    controls.addEventListener('end', handleEnd);
    return () => {
      controls.removeEventListener('start', handleStart);
      controls.removeEventListener('end', handleEnd);
    };
  }, [camera, onUserOrbit]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const clampedDelta = Math.min(delta, 0.05);
    const fov =
      camera instanceof THREE.PerspectiveCamera
        ? camera.fov
        : VISUAL_CONFIG.camera.fov;
    const pose = computeHeroCameraPose(size.width, size.height, fov);

    const pointerDamp = reducedMotion ? 1 : 1 - Math.exp(-5.5 * clampedDelta);
    const pxTarget =
      !reducedMotion && isFinePointer && size.width >= 1024
        ? pointerRef.current.x
        : 0;
    const pyTarget =
      !reducedMotion && isFinePointer && size.width >= 1024
        ? pointerRef.current.y
        : 0;

    smoothPointerRef.current.x = THREE.MathUtils.lerp(
      smoothPointerRef.current.x,
      pxTarget,
      pointerDamp,
    );
    smoothPointerRef.current.y = THREE.MathUtils.lerp(
      smoothPointerRef.current.y,
      pyTarget,
      pointerDamp,
    );

    const scroll = reducedMotion ? 0 : scrollProgressRef.current;
    const entranceRaw = reducedMotion ? 1 : entranceProgressRef.current;
    const entranceEase = THREE.MathUtils.smoothstep(entranceRaw, 0.05, 0.92);
    const introPullback = (1 - entranceEase) * 2.0;

    const parallaxTargetX = smoothPointerRef.current.x * 0.4;
    const parallaxTargetY = smoothPointerRef.current.y * 0.22;
    const parallaxCamX = smoothPointerRef.current.x * 0.55;
    const parallaxCamY = -smoothPointerRef.current.y * 0.32;

    DESIRED_TARGET.set(
      pose.target[0] + parallaxTargetX,
      pose.target[1] + parallaxTargetY - scroll * 0.32,
      0,
    );

    DESIRED_POS.set(
      pose.position[0] - introPullback * 0.6 + parallaxCamX,
      pose.position[1] + introPullback * 0.3 + parallaxCamY + scroll * 0.9,
      pose.position[2] + introPullback * 0.85 + scroll * 1.4,
    );

    if (!didInitPoseRef.current || reducedMotion) {
      camera.position.copy(DESIRED_POS);
      controls.target.copy(DESIRED_TARGET);
      controls.update();
      didInitPoseRef.current = true;
      return;
    }

    if (!manualOrbitRef.current) {
      const camDamp = 1 - Math.exp(-6.5 * clampedDelta);
      camera.position.lerp(DESIRED_POS, camDamp);
      controls.target.lerp(DESIRED_TARGET, camDamp);
      controls.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={VISUAL_CONFIG.camera.dampingFactor}
      enablePan={false}
      enableZoom={false}
      enableRotate={isFinePointer && !reducedMotion}
      minPolarAngle={VISUAL_CONFIG.camera.minPolarAngle}
      maxPolarAngle={VISUAL_CONFIG.camera.maxPolarAngle}
      rotateSpeed={0.55}
    />
  );
}
