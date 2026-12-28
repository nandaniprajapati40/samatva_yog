import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { Hero3DModelConfig } from '../../types/asanaLibrary';

export interface YoginiModelStageProps {
  config: Hero3DModelConfig;
  isMotionPaused?: boolean;
  onReady?: () => void;
  onError?: () => void;
  className?: string;
}

const TARGET_MODEL_HEIGHT = 2.15;
const GROUND_Y = -1.06;

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface ErrorBoundaryProps {
  onError?: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    this.props.onError?.();
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface ModelContentProps {
  config: Hero3DModelConfig;
  isMotionPaused: boolean;
  onReady?: () => void;
}

function ModelContent({ config, isMotionPaused, onReady }: ModelContentProps) {
  const gltf = useGLTF(config.src);
  const breathGroupRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionRef = useRef<THREE.AnimationAction | null>(null);
  const hasClips = gltf.animations.length > 0;
  const shouldPlay = config.autoPlay !== false && !isMotionPaused;

  // Normalize position & scale once per loaded scene so any exported .glb fits nicely.
  const transform = useMemo(() => {
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxAxis = Math.max(size.x, size.y, size.z, 0.001);
    const normalizedScale =
      config.scale && config.scale > 0
        ? config.scale
        : TARGET_MODEL_HEIGHT / (size.y > 0.001 ? size.y : maxAxis);

    return {
      scale: normalizedScale,
      position: [
        -center.x * normalizedScale,
        GROUND_Y - box.min.y * normalizedScale,
        -center.z * normalizedScale,
      ] as [number, number, number],
    };
  }, [gltf.scene, config.scale]);

  // Configure shadows softly on every mesh inside the loaded model.
  useEffect(() => {
    gltf.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [gltf.scene]);

  // Bind embedded glTF animation clip when present.
  useEffect(() => {
    if (!hasClips) {
      mixerRef.current = null;
      actionRef.current = null;
      return;
    }

    const mixer = new THREE.AnimationMixer(gltf.scene);
    const selectedClip = config.clipName
      ? gltf.animations.find((clip) => clip.name === config.clipName) ?? gltf.animations[0]
      : gltf.animations[0];

    const action = mixer.clipAction(selectedClip);
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.reset().play();
    action.paused = !shouldPlay;

    mixerRef.current = mixer;
    actionRef.current = action;

    return () => {
      action.stop();
      mixer.stopAllAction();
      mixer.uncacheRoot(gltf.scene);
      mixerRef.current = null;
      actionRef.current = null;
    };
  }, [gltf.scene, gltf.animations, hasClips, config.clipName]);

  // Sync Pause/Resume smoothly without resetting the clip timestamp.
  useEffect(() => {
    if (actionRef.current) {
      actionRef.current.paused = !shouldPlay;
    }
  }, [shouldPlay]);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  // Drive animation mixer or gentle idle breathing if the .glb is a static pose mesh.
  useFrame((state, delta) => {
    if (mixerRef.current) {
      if (shouldPlay) {
        mixerRef.current.update(Math.min(delta, 0.05));
      }
      return;
    }

    const group = breathGroupRef.current;
    if (!group) return;

    if (!shouldPlay) {
      return;
    }

    const t = state.clock.getElapsedTime();
    const breath = Math.sin(t * 1.15);
    group.position.y = breath * 0.018;
    group.rotation.y = Math.sin(t * 0.42) * 0.045;
    group.scale.set(1 + breath * 0.006, 1 + breath * 0.012, 1 + breath * 0.006);
  });

  return (
    <group ref={breathGroupRef}>
      <primitive
        object={gltf.scene}
        position={transform.position}
        scale={transform.scale}
      />
    </group>
  );
}

/**
 * Interactive transparent Three.js / React Three Fiber stage for the hero `.glb`
 * yoga character. Falls back gracefully if WebGL is unavailable or loading fails.
 */
export function YoginiModelStage({
  config,
  isMotionPaused = false,
  onReady,
  onError,
  className = '',
}: YoginiModelStageProps) {
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const enableOrbit = config.enableOrbit !== false;
  const exposure = config.exposure ?? 1.0;

  useEffect(() => {
    if (!webglOk) {
      onError?.();
    }
  }, [webglOk, onError]);

  if (!webglOk) {
    return null;
  }

  return (
    <div
      className={`relative h-full w-full ${className}`}
      role="img"
      aria-label={
        config.alt ?? 'Interactive 3D Samatva Yoga practitioner pose'
      }
    >
      <ModelErrorBoundary onError={onError}>
        <Canvas
          dpr={[1, 2]}
          shadows
          camera={{ position: [0, 0.25, 3.65], fov: 35, near: 0.1, far: 50 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: exposure,
          }}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
        >
          {/* Warm ivory studio lighting matching the Samatva Yoga canvas */}
          <ambientLight intensity={0.78} color="#fffaf2" />
          <directionalLight
            position={[2.8, 4.4, 3.8]}
            intensity={1.35}
            color="#fff4e6"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight
            position={[-3.2, 2.0, 2.2]}
            intensity={0.62}
            color="#eef2f6"
          />
          <directionalLight
            position={[0.6, 2.6, -3.4]}
            intensity={0.72}
            color="#ebd2bb"
          />

          <Suspense fallback={null}>
            <ModelContent
              config={config}
              isMotionPaused={isMotionPaused}
              onReady={onReady}
            />
          </Suspense>

          <ContactShadows
            position={[0, GROUND_Y, 0]}
            opacity={0.22}
            scale={4.2}
            blur={2.4}
            far={2.6}
            color="#3b2620"
          />

          {enableOrbit && (
            <OrbitControls
              target={[0, 0.02, 0]}
              enableZoom={false}
              enablePan={false}
              enableDamping
              dampingFactor={0.08}
              minPolarAngle={Math.PI * 0.34}
              maxPolarAngle={Math.PI * 0.56}
              rotateSpeed={0.65}
            />
          )}
        </Canvas>
      </ModelErrorBoundary>

      {enableOrbit && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-samatva-linen/80 bg-samatva-bg/80 px-3 py-1 text-[0.6875rem] font-medium tracking-[0.06em] text-samatva-muted backdrop-blur-sm"
        >
          Drag to rotate · 3D
        </span>
      )}
    </div>
  );
}
