import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import {
  applyCoverTextureFit,
  useCoverImageTexture,
  useCoverVideoTexture,
} from './media3DPrimitives';

export interface HeroBackground3DWebGLProps {
  imageSrc: string;
  videoEl: HTMLVideoElement | null;
  isAwakened: boolean;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  onContextLost?: () => void;
}

/**
 * Returns 1 only when awakened and the video has decoded enough frame data to avoid black flashes.
 */
export function computeAwakenedVideoOpacityTarget(
  isAwakened: boolean,
  videoEl: Pick<HTMLVideoElement, 'paused' | 'readyState'> | null
): number {
  if (!isAwakened || !videoEl || videoEl.paused || videoEl.readyState < 2) {
    return 0;
  }
  return 1;
}

const SEGMENTS_X = 28;
const SEGMENTS_Y = 20;

function HeroBackdropStage({
  imageSrc,
  videoEl,
  isAwakened,
  pointerRef,
}: Omit<HeroBackground3DWebGLProps, 'onContextLost'>) {
  const { viewport, camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const photoMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const videoMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  const smoothPointerRef = useRef(new THREE.Vector2(0, 0));
  const awakenBlendRef = useRef(0);

  const planeWidth = Math.max(viewport.width * 1.24, 4);
  const planeHeight = Math.max(viewport.height * 1.24, 3);

  const photoTexture = useCoverImageTexture(imageSrc, planeWidth, planeHeight, 'center');
  const videoTexture = useCoverVideoTexture(videoEl, planeWidth, planeHeight);

  // Re-sync cover fit if viewport aspect shifts noticeably
  useEffect(() => {
    if (photoTexture) {
      const img = photoTexture.image as { width?: number; height?: number } | undefined;
      if (img?.width && img?.height) {
        applyCoverTextureFit(photoTexture, img.width, img.height, planeWidth, planeHeight, 'center');
      }
    }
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
  }, [photoTexture, videoTexture, videoEl, planeWidth, planeHeight]);

  // Subdivided geometry with stored rest coordinates for deterministic 3D wave displacement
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

    const targetPointerX = THREE.MathUtils.clamp(pointerRef.current.x, -1, 1);
    const targetPointerY = THREE.MathUtils.clamp(pointerRef.current.y, -1, 1);
    smoothPointerRef.current.x = THREE.MathUtils.lerp(smoothPointerRef.current.x, targetPointerX, dt * 4.5);
    smoothPointerRef.current.y = THREE.MathUtils.lerp(smoothPointerRef.current.y, targetPointerY, dt * 4.5);

    const targetAwaken = computeAwakenedVideoOpacityTarget(isAwakened, videoEl);
    awakenBlendRef.current = THREE.MathUtils.lerp(awakenBlendRef.current, targetAwaken, dt * 3.2);
    const blend = awakenBlendRef.current;

    if (videoMatRef.current) {
      videoMatRef.current.opacity = blend;
    }
    if (photoMatRef.current) {
      photoMatRef.current.opacity = 1 - blend * 0.25;
    }

    // 3D camera parallax following touch/pointer movement
    const px = smoothPointerRef.current.x;
    const py = smoothPointerRef.current.y;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px * 0.55, dt * 3.8);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py * 0.36, dt * 3.8);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 4.65 - blend * 0.28, dt * 3.2);
    camera.lookAt(px * 0.16, py * 0.1, 0);

    // Subtle 3D stage tilt & breathing zoom
    if (groupRef.current) {
      const breathScale = 1 + Math.sin(t * ((Math.PI * 2) / 10)) * 0.018 + blend * 0.03;
      groupRef.current.scale.setScalar(breathScale);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        px * (0.08 + blend * 0.06),
        dt * 4
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -py * (0.06 + blend * 0.045),
        dt * 4
      );
    }

    // Gentle concave theater curve + interactive 3D pointer/touch wave displacement
    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const pointerWorldX = px * (planeWidth * 0.35);
    const pointerWorldY = py * (planeHeight * 0.35);

    for (let i = 0; i < posAttr.count; i += 1) {
      const i3 = i * 3;
      const x = basePositions[i3];
      const y = basePositions[i3 + 1];

      const normX = x / (planeWidth * 0.5);
      const normY = y / (planeHeight * 0.5);
      const concaveCurve = (normX * normX + normY * normY) * 0.16;

      const dx = x - pointerWorldX;
      const dy = y - pointerWorldY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const ripple =
        Math.sin(dist * 2.1 - t * (1.8 + blend * 1.4)) *
        Math.exp(-dist * 0.38) *
        (0.06 + blend * 0.14);

      const breathWave = Math.sin(normX * 1.8 + t * 0.7) * Math.cos(normY * 1.4 + t * 0.55) * 0.045;
      posAttr.setZ(i, concaveCurve + ripple + breathWave);
    }
    posAttr.needsUpdate = true;

    // Floating 3D Prana arcs in foreground Z-space
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * (0.1 + blend * 0.12);
      outerRingRef.current.rotation.y = Math.sin(t * 0.35) * 0.22 + px * 0.18;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= dt * (0.14 + blend * 0.14);
      innerRingRef.current.rotation.x = Math.cos(t * 0.42) * 0.18 - py * 0.16;
    }
  });

  return (
    <>
      <color attach="background" args={['#191C2E']} />
      <ambientLight intensity={1.1} color="#F5F0E7" />
      <pointLight position={[2.8, 1.8, 3.4]} intensity={0.9} color="#C4775B" />

      <group ref={groupRef}>
        {/* Rest Photo 3D Curved Surface */}
        <mesh geometry={geometry} position={[0, 0, -0.22]}>
          {photoTexture ? (
            <meshBasicMaterial
              ref={photoMatRef}
              map={photoTexture}
              transparent
              opacity={1}
              toneMapped={false}
            />
          ) : (
            <meshBasicMaterial ref={photoMatRef} color="#191C2E" transparent opacity={1} />
          )}
        </mesh>

        {/* Awakened Full-Screen Video 3D Curved Surface */}
        <mesh geometry={geometry} position={[0, 0, -0.18]}>
          {videoTexture ? (
            <meshBasicMaterial
              ref={videoMatRef}
              map={videoTexture}
              transparent
              opacity={0}
              toneMapped={false}
            />
          ) : (
            <meshBasicMaterial ref={videoMatRef} color="#191C2E" transparent opacity={0} />
          )}
        </mesh>
      </group>

      {/* Depth-layered 3D Prana Torus Rings */}
      <mesh ref={outerRingRef} position={[1.45, 0.15, 0.72]} rotation={[0.4, -0.3, 0]}>
        <torusGeometry args={[1.95, 0.012, 16, 110]} />
        <meshStandardMaterial
          color="#C4775B"
          roughness={0.3}
          metalness={0.35}
          transparent
          opacity={0.42}
        />
      </mesh>

      <mesh ref={innerRingRef} position={[1.45, 0.15, 0.96]} rotation={[-0.35, 0.42, 0.5]}>
        <torusGeometry args={[1.48, 0.009, 14, 96]} />
        <meshStandardMaterial
          color="#A9B4A0"
          roughness={0.35}
          metalness={0.25}
          transparent
          opacity={0.36}
        />
      </mesh>

      <Sparkles count={32} scale={[7.2, 4.4, 2.2]} size={2.2} speed={0.28} color="#F5F0E7" opacity={0.42} />
    </>
  );
}

export default function HeroBackground3DWebGL({
  imageSrc,
  videoEl,
  isAwakened,
  pointerRef,
  onContextLost,
}: HeroBackground3DWebGLProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.65], fov: 42 }}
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
        <HeroBackdropStage
          imageSrc={imageSrc}
          videoEl={videoEl}
          isAwakened={isAwakened}
          pointerRef={pointerRef}
        />
      </Suspense>
    </Canvas>
  );
}
