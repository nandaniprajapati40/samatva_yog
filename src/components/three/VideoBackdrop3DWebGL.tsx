import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { computeAwakenedVideoOpacityTarget } from './HeroBackground3DWebGL';
import { applyCoverTextureFit, useCoverVideoTexture } from './media3DPrimitives';

export interface VideoBackdrop3DWebGLProps {
  videoEl: HTMLVideoElement | null;
  pointerRef?: MutableRefObject<{ x: number; y: number }>;
  onContextLost?: () => void;
}

const SEGMENTS_X = 24;
const SEGMENTS_Y = 16;

function VideoBackdropStage({
  videoEl,
  pointerRef,
}: Pick<VideoBackdrop3DWebGLProps, 'videoEl' | 'pointerRef'>) {
  const { viewport } = useThree();
  const stageGroupRef = useRef<THREE.Group>(null);
  const videoMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const accentRingRef = useRef<THREE.Mesh>(null);
  const smoothPointerRef = useRef(new THREE.Vector2(0, 0));
  const opacityBlendRef = useRef(0);

  const planeWidth = Math.max(viewport.width * 1.32, 4.8);
  const planeHeight = Math.max(viewport.height * 1.32, 3.4);

  const videoTexture = useCoverVideoTexture(videoEl, planeWidth, planeHeight);

  useEffect(() => {
    opacityBlendRef.current = 0;
    if (videoMatRef.current) {
      videoMatRef.current.opacity = 0;
    }
  }, [videoEl]);

  useEffect(() => {
    if (videoTexture && videoEl?.videoWidth && videoEl?.videoHeight) {
      applyCoverTextureFit(
        videoTexture,
        videoEl.videoWidth,
        videoEl.videoHeight,
        planeWidth,
        planeHeight,
        'center'
      );
    }
  }, [videoTexture, videoEl, planeWidth, planeHeight]);

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(planeWidth, planeHeight, SEGMENTS_X, SEGMENTS_Y);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(pos.array.length);
    base.set(pos.array as Float32Array);
    return { geometry: geo, basePositions: base };
  }, [planeWidth, planeHeight]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    const t = state.clock.getElapsedTime();

    const targetPointerX = pointerRef ? THREE.MathUtils.clamp(pointerRef.current.x, -1, 1) : 0;
    const targetPointerY = pointerRef ? THREE.MathUtils.clamp(pointerRef.current.y, -1, 1) : 0;
    smoothPointerRef.current.x = THREE.MathUtils.lerp(smoothPointerRef.current.x, targetPointerX, dt * 4);
    smoothPointerRef.current.y = THREE.MathUtils.lerp(smoothPointerRef.current.y, targetPointerY, dt * 4);

    const targetOpacity = computeAwakenedVideoOpacityTarget(true, videoEl);
    opacityBlendRef.current =
      targetOpacity === 0
        ? 0
        : THREE.MathUtils.lerp(opacityBlendRef.current, targetOpacity, dt * 3.5);
    const blend = opacityBlendRef.current;

    if (videoMatRef.current) {
      videoMatRef.current.opacity = blend;
    }

    const px = smoothPointerRef.current.x;
    const py = smoothPointerRef.current.y;

    if (stageGroupRef.current) {
      const breathScale = 1 + Math.sin(t * ((Math.PI * 2) / 10)) * 0.02 + blend * 0.02;
      stageGroupRef.current.scale.setScalar(breathScale);

      const targetRotY = Math.sin(t * 0.34) * 0.055 + px * 0.095;
      const targetRotX = Math.cos(t * 0.29) * 0.038 - py * 0.075;
      stageGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        stageGroupRef.current.rotation.y,
        targetRotY,
        dt * 3.8
      );
      stageGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        stageGroupRef.current.rotation.x,
        targetRotX,
        dt * 3.8
      );
    }

    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i += 1) {
      const i3 = i * 3;
      const x = basePositions[i3];
      const y = basePositions[i3 + 1];
      const normX = x / (planeWidth * 0.5);
      const normY = y / (planeHeight * 0.5);

      const concaveCurve = normX * normX * 0.24 + normY * normY * 0.12;
      const wave =
        Math.sin(normX * 2.2 + t * 0.7) * Math.cos(normY * 1.6 + t * 0.52) * 0.06 +
        Math.cos(normX * 3.1 - t * 0.45 + normY * 1.4) * 0.025;
      posAttr.setZ(i, concaveCurve + wave);
    }
    posAttr.needsUpdate = true;

    if (accentRingRef.current) {
      accentRingRef.current.rotation.z += dt * 0.12;
      accentRingRef.current.rotation.y = -0.3 + Math.sin(t * 0.36) * 0.16 + px * 0.14;
      accentRingRef.current.rotation.x = 0.42 + Math.cos(t * 0.32) * 0.12 - py * 0.12;
    }
  });

  return (
    <>
      <color attach="background" args={['#191C2E']} />
      <ambientLight intensity={1.05} color="#F5F0E7" />
      <pointLight position={[2.4, 1.6, 3.2]} intensity={0.85} color="#C4775B" />

      <group ref={stageGroupRef} position={[0, 0, -0.95]}>
        {/* Solid #191C2E backing plane so unready video frames never flash black */}
        <mesh geometry={geometry} position={[0, 0, -0.04]}>
          <meshBasicMaterial color="#191C2E" />
        </mesh>

        {/* Curved animated VideoTexture surface */}
        <mesh geometry={geometry} position={[0, 0, 0]}>
          {videoTexture ? (
            <meshBasicMaterial
              key="video-backdrop-textured"
              ref={videoMatRef}
              map={videoTexture}
              color="#ffffff"
              transparent
              opacity={0}
              toneMapped={false}
            />
          ) : (
            <meshBasicMaterial
              key="video-backdrop-solid"
              ref={videoMatRef}
              color="#191C2E"
              transparent
              opacity={0}
            />
          )}
        </mesh>
      </group>

      {/* Tilted foreground terracotta accent torus ring */}
      <mesh ref={accentRingRef} position={[0.9, 0.08, 0.85]} rotation={[0.42, -0.3, 0.2]}>
        <torusGeometry args={[1.62, 0.011, 14, 96]} />
        <meshStandardMaterial
          color="#C4775B"
          roughness={0.32}
          metalness={0.3}
          transparent
          opacity={0.38}
        />
      </mesh>

      <Sparkles
        count={24}
        scale={[6.4, 4.0, 2.0]}
        size={2.0}
        speed={0.25}
        color="#F5F0E7"
        opacity={0.36}
      />
    </>
  );
}

/**
 * Lazy-loaded Three.js WebGL stage for background videos with curved Z-wave
 * undulation, smooth opacity fade-in, terracotta torus ring, and context-loss guard.
 */
export default function VideoBackdrop3DWebGL({
  videoEl,
  pointerRef,
  onContextLost,
}: VideoBackdrop3DWebGLProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.4], fov: 44 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault();
            onContextLost?.();
          },
          { once: true }
        );
      }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <VideoBackdropStage videoEl={videoEl} pointerRef={pointerRef} />
      </Suspense>
    </Canvas>
  );
}
