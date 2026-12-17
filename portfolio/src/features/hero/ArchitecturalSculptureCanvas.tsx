'use client';

import {
  type MutableRefObject,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { RoundedBox } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ArchitecturalSculptureCanvasProps {
  theme: 'light' | 'dark';
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: MutableRefObject<number>;
  isActive: boolean;
  isFinePointer: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  onFirstFrame?: () => void;
  onContextLost?: () => void;
}

interface BlockSpec {
  readonly id: string;
  readonly size: readonly [number, number, number];
  readonly restPos: readonly [number, number, number];
  readonly offsetPos: readonly [number, number, number];
  readonly scrollSep: readonly [number, number, number];
  readonly delay: number;
}

const BLOCK_SPECS: readonly BlockSpec[] = [
  {
    id: 'plinth',
    size: [2.25, 0.44, 1.4],
    restPos: [0, -0.94, 0],
    offsetPos: [0, -0.35, 0],
    scrollSep: [0, -0.14, 0],
    delay: 0,
  },
  {
    id: 'pier',
    size: [0.62, 2.05, 0.86],
    restPos: [-0.64, -0.02, -0.1],
    offsetPos: [-0.35, 0.18, 0],
    scrollSep: [-0.16, 0.04, 0],
    delay: 0.08,
  },
  {
    id: 'bridge',
    size: [1.96, 0.52, 0.96],
    restPos: [0.22, 0.54, 0.12],
    offsetPos: [0.35, 0.35, 0.2],
    scrollSep: [0.06, 0.18, 0.12],
    delay: 0.16,
  },
  {
    id: 'counterweight',
    size: [0.84, 1.05, 0.82],
    restPos: [0.64, -0.22, -0.24],
    offsetPos: [0.35, -0.2, -0.3],
    scrollSep: [0.14, -0.06, -0.1],
    delay: 0.22,
  },
];

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

function SculptureCluster({
  theme,
  pointerRef,
  scrollProgressRef,
  isFinePointer,
  isMobile,
  reducedMotion,
  onFirstFrame,
}: Omit<ArchitecturalSculptureCanvasProps, 'isActive' | 'onContextLost'>) {
  const rootRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const blockRefs = useRef<(THREE.Mesh | null)[]>([]);
  const coreRef = useRef<THREE.Mesh>(null);
  const elapsedRef = useRef(0);
  const didNotifyFirstFrame = useRef(false);

  const materials = useMemo(() => {
    const isDark = theme === 'dark';
    return {
      plinth: new THREE.MeshStandardMaterial({
        color: isDark ? '#2B2A29' : '#6A6663',
        roughness: 0.88,
        metalness: 0.06,
      }),
      pier: new THREE.MeshStandardMaterial({
        color: isDark ? '#494644' : '#BEB9BC',
        roughness: 0.84,
        metalness: 0.04,
      }),
      bridge: new THREE.MeshStandardMaterial({
        color: isDark ? '#DCD8D4' : '#EEECE9',
        roughness: 0.56,
        metalness: 0.02,
      }),
      counterweight: new THREE.MeshStandardMaterial({
        color: isDark ? '#232325' : '#4A4644',
        roughness: 0.62,
        metalness: 0.18,
      }),
      core: new THREE.MeshStandardMaterial({
        color: '#0009F2',
        emissive: new THREE.Color('#0009F2'),
        emissiveIntensity: isDark ? 2.1 : 1.45,
        roughness: 0.25,
        metalness: 0.1,
      }),
    };
  }, [theme]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((_, delta) => {
    if (!didNotifyFirstFrame.current) {
      didNotifyFirstFrame.current = true;
      onFirstFrame?.();
    }

    const clampedDelta = Math.min(delta, 0.05);
    if (!reducedMotion) {
      elapsedRef.current = Math.min(2, elapsedRef.current + clampedDelta);
    } else {
      elapsedRef.current = 2;
    }

    const scroll = reducedMotion ? 0 : scrollProgressRef.current;

    BLOCK_SPECS.forEach((spec, idx) => {
      const mesh = blockRefs.current[idx];
      if (!mesh) return;
      const localT = reducedMotion
        ? 1
        : easeOutCubic((elapsedRef.current - spec.delay) / 0.72);
      const inv = 1 - localT;

      mesh.position.set(
        spec.restPos[0] + spec.offsetPos[0] * inv + spec.scrollSep[0] * scroll,
        spec.restPos[1] + spec.offsetPos[1] * inv + spec.scrollSep[1] * scroll,
        spec.restPos[2] + spec.offsetPos[2] * inv + spec.scrollSep[2] * scroll,
      );
    });

    if (coreRef.current) {
      const corePulse = reducedMotion ? 1 : 0.92 + scroll * 0.6;
      coreRef.current.scale.set(1, corePulse, 1);
    }

    const root = rootRef.current;
    if (root) {
      const enablePointer = !reducedMotion && isFinePointer && !isMobile;
      const targetRotY =
        -0.38 + (enablePointer ? pointerRef.current.x * 0.105 : 0);
      const targetRotX =
        0.16 + (enablePointer ? -pointerRef.current.y * 0.07 : 0);

      root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetRotY, 0.06);
      root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetRotX, 0.06);
      root.position.y = THREE.MathUtils.lerp(
        root.position.y,
        -scroll * 0.18,
        0.08,
      );
      const targetScale = 1 - scroll * 0.05;
      root.scale.setScalar(
        THREE.MathUtils.lerp(root.scale.x, targetScale, 0.08),
      );
    }

    if (keyLightRef.current && !reducedMotion && isFinePointer && !isMobile) {
      keyLightRef.current.position.x = THREE.MathUtils.lerp(
        keyLightRef.current.position.x,
        4.2 + pointerRef.current.x * 0.9,
        0.06,
      );
    }
  });

  const blockMaterials = [
    materials.plinth,
    materials.pier,
    materials.bridge,
    materials.counterweight,
  ];

  return (
    <>
      <ambientLight intensity={theme === 'dark' ? 0.55 : 0.85} />
      <directionalLight
        ref={keyLightRef}
        position={[4.2, 5.5, 4.5]}
        intensity={theme === 'dark' ? 1.55 : 1.35}
        castShadow={!isMobile}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight
        position={[-3.5, 2.2, -2.5]}
        intensity={theme === 'dark' ? 0.55 : 0.4}
        color={theme === 'dark' ? '#BEC2FF' : '#E0E0FF'}
      />
      <pointLight
        position={[0, 0.04, 0.3]}
        intensity={theme === 'dark' ? 1.1 : 0.65}
        distance={2.8}
        color="#0009F2"
      />

      <group ref={rootRef} rotation={[0.16, -0.38, 0]}>
        {BLOCK_SPECS.map((spec, idx) => (
          <RoundedBox
            key={spec.id}
            ref={(el) => {
              blockRefs.current[idx] = el;
            }}
            args={[spec.size[0], spec.size[1], spec.size[2]]}
            radius={0.035}
            smoothness={3}
            position={[
              spec.restPos[0] + spec.offsetPos[0],
              spec.restPos[1] + spec.offsetPos[1],
              spec.restPos[2] + spec.offsetPos[2],
            ]}
            material={blockMaterials[idx]}
            castShadow={!isMobile}
            receiveShadow={!isMobile}
          />
        ))}

        {/* Recessed electric-blue computational core seam */}
        <mesh
          ref={coreRef}
          position={[0, 0.04, 0.08]}
          material={materials.core}
        >
          <boxGeometry args={[1.28, 0.055, 0.7]} />
        </mesh>
      </group>
    </>
  );
}

export function ArchitecturalSculptureCanvas(
  props: ArchitecturalSculptureCanvasProps,
) {
  return (
    <Canvas
      dpr={props.isMobile ? [1, 1.5] : [1, 2]}
      frameloop={props.isActive ? 'always' : 'never'}
      shadows={!props.isMobile}
      camera={{ position: [0.3, 0.35, 4.6], fov: 36 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            props.onContextLost?.();
          },
          false,
        );
      }}
      className="h-full w-full"
    >
      <SculptureCluster
        theme={props.theme}
        pointerRef={props.pointerRef}
        scrollProgressRef={props.scrollProgressRef}
        isFinePointer={props.isFinePointer}
        isMobile={props.isMobile}
        reducedMotion={props.reducedMotion}
        onFirstFrame={props.onFirstFrame}
      />
    </Canvas>
  );
}
