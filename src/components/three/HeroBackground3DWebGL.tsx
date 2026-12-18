import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import {
  applyCoverTextureFit,
  computeAwakenedVideoOpacityTarget,
  stepVideoOpacityBlend,
  useCoverImageTexture,
  useCoverVideoTexture,
} from './media3DPrimitives';

export { computeAwakenedVideoOpacityTarget };

export interface HeroBackground3DWebGLProps {
  imageSrc: string;
  videoEl: HTMLVideoElement | null;
  isAwakened: boolean;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  onContextLost?: () => void;
}

export const HERO_BACKDROP_GROUP_Z = -1.15;
export const HERO_PHOTO_SURFACE_Z = -0.22;
export const HERO_VIDEO_SURFACE_Z = -0.18;

export const HERO_PANEL_RIGHT = {
  x: 1.95,
  y: 0.25,
  width: 1.38,
  height: 1.84,
} as const;

export const HERO_PANEL_LEFT = {
  x: -1.95,
  y: -0.35,
  width: 1.155,
  height: 1.54,
} as const;

export interface HeroStageMotion {
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  stageRotX: number;
  stageRotY: number;
  panelLeftZ: number;
  panelRightZ: number;
}

/**
 * Computes continuous autonomous 3D camera orbital drift, stage rotation, and
 * staggered floating panel Z-depths blended with clamped pointer parallax.
 */
export function computeHeroStageMotion(
  time: number,
  pointer: { x: number; y: number },
  blend: number
): HeroStageMotion {
  const px = THREE.MathUtils.clamp(pointer.x, -1, 1);
  const py = THREE.MathUtils.clamp(pointer.y, -1, 1);
  const b = THREE.MathUtils.clamp(blend, 0, 1);

  const driftX = Math.sin(time * 0.42) * (0.28 + b * 0.14);
  const driftY = Math.cos(time * 0.34) * (0.16 + b * 0.08) + Math.sin(time * 0.84) * 0.05;
  const driftZ = Math.sin(time * 0.28) * 0.14;

  return {
    cameraX: driftX + px * 0.58,
    cameraY: driftY + py * 0.38,
    cameraZ: 4.65 - b * 0.34 + driftZ,
    stageRotX: Math.cos(time * 0.27) * (0.03 + b * 0.02) - py * (0.065 + b * 0.045),
    stageRotY: Math.sin(time * 0.31) * (0.045 + b * 0.03) + px * (0.09 + b * 0.06),
    panelLeftZ: 0.46 + Math.cos(time * 0.48 + 1.1) * 0.1 + b * 0.14,
    panelRightZ: 0.64 + Math.sin(time * 0.55) * 0.12 + b * 0.16,
  };
}

export interface HeroPanelTransform {
  position: [number, number, number];
  rotation: [number, number, number];
}

/**
 * Computes world-space position and Euler rotation for the left and right floating 3D video panels.
 */
export function computeHeroPanelTransforms(
  time: number,
  pointer: { x: number; y: number },
  blend: number
): { right: HeroPanelTransform; left: HeroPanelTransform } {
  const px = THREE.MathUtils.clamp(pointer.x, -1, 1);
  const py = THREE.MathUtils.clamp(pointer.y, -1, 1);
  const motion = computeHeroStageMotion(time, { x: px, y: py }, blend);

  return {
    right: {
      position: [HERO_PANEL_RIGHT.x, HERO_PANEL_RIGHT.y + Math.sin(time * 0.62) * 0.08, motion.panelRightZ],
      rotation: [
        0.08 + Math.cos(time * 0.38) * 0.05 - py * 0.1,
        -0.34 + Math.sin(time * 0.45) * 0.08 + px * 0.14,
        0.035 + Math.sin(time * 0.32) * 0.025,
      ],
    },
    left: {
      position: [HERO_PANEL_LEFT.x, HERO_PANEL_LEFT.y + Math.cos(time * 0.54) * 0.07, motion.panelLeftZ],
      rotation: [
        -0.07 + Math.sin(time * 0.36) * 0.045 - py * 0.08,
        0.38 + Math.cos(time * 0.41) * 0.07 + px * 0.12,
        -0.03 + Math.cos(time * 0.29) * 0.02,
      ],
    },
  };
}

/**
 * Computes local Z displacement for a vertex on the curved panoramic backdrop surface.
 */
export function computeBackdropVertexZ(
  normX: number,
  normY: number,
  dx: number,
  dy: number,
  time: number,
  blend: number
): number {
  const b = THREE.MathUtils.clamp(blend, 0, 1);
  const concaveCurve = normX * normX * 0.34 + normY * normY * 0.18;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const ripple =
    Math.sin(dist * 2.1 - time * (1.8 + b * 1.4)) *
    Math.exp(-dist * 0.38) *
    (0.06 + b * 0.14);
  const primaryWave = Math.sin(normX * 2.1 + time * 0.72) * Math.cos(normY * 1.5 + time * 0.56) * 0.065;
  const secondaryWave = Math.cos(normX * 3.4 - time * 0.48 + normY * 1.9) * (0.025 + b * 0.02);
  return concaveCurve + ripple + primaryWave + secondaryWave;
}

function createPanelRimGeometry(width: number, height: number, borderWidth: number) {
  const outerW = width / 2 + borderWidth;
  const outerH = height / 2 + borderWidth;
  const innerW = width / 2;
  const innerH = height / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-outerW, -outerH);
  shape.lineTo(outerW, -outerH);
  shape.lineTo(outerW, outerH);
  shape.lineTo(-outerW, outerH);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-innerW, -innerH);
  hole.lineTo(-innerW, innerH);
  hole.lineTo(innerW, innerH);
  hole.lineTo(innerW, -innerH);
  hole.closePath();
  shape.holes.push(hole);

  return new THREE.ShapeGeometry(shape);
}

/**
 * A decorative, genuinely spatial field that gives the full-bleed media surface
 * a clear foreground / middle-ground / far-field hierarchy. It lives entirely
 * inside the WebGL scene and responds to the same pointer depth as the camera.
 */
function ImmersiveMandalaField({ pointerRef }: { pointerRef: MutableRefObject<{ x: number; y: number }> }) {
  const fieldRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Group>(null);
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.08);
    const px = THREE.MathUtils.clamp(pointerRef.current.x, -1, 1);
    const py = THREE.MathUtils.clamp(pointerRef.current.y, -1, 1);

    if (fieldRef.current) {
      fieldRef.current.rotation.y = THREE.MathUtils.lerp(
        fieldRef.current.rotation.y,
        px * 0.34 + Math.sin(t * 0.18) * 0.12,
        dt * 2.4
      );
      fieldRef.current.rotation.x = THREE.MathUtils.lerp(
        fieldRef.current.rotation.x,
        -py * 0.2 + Math.cos(t * 0.16) * 0.05,
        dt * 2.2
      );
      fieldRef.current.position.y = Math.sin(t * 0.42) * 0.1;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.065;
      haloRef.current.rotation.y = -t * 0.042 + px * 0.16;
    }
    if (orbRef.current) {
      orbRef.current.position.y = 0.72 + Math.sin(t * 0.6) * 0.14;
      orbRef.current.position.x = 2.85 + px * 0.12;
      orbRef.current.scale.setScalar(1 + Math.sin(t * 0.8) * 0.08);
    }
  });

  return (
    <>
      {/* Far-field glow: deliberately behind the live media plane. */}
      <mesh position={[2.85, 0.72, -1.85]} ref={orbRef}>
        <sphereGeometry args={[0.66, 28, 28]} />
        <meshBasicMaterial
          color="#C4775B"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Mid-field sacred-geometry rings emerge around the footage on hover. */}
      <group ref={fieldRef} position={[1.72, 0.05, 0.32]}>
        <mesh rotation={[0.5, 0.15, 0.22]}>
          <torusGeometry args={[2.48, 0.018, 16, 120]} />
          <meshStandardMaterial color="#E4A68C" metalness={0.72} roughness={0.24} transparent opacity={0.48} />
        </mesh>
        <mesh rotation={[-0.72, -0.28, 0.68]}>
          <torusGeometry args={[1.86, 0.012, 14, 100]} />
          <meshStandardMaterial color="#B9C8B0" metalness={0.58} roughness={0.3} transparent opacity={0.42} />
        </mesh>
        <mesh rotation={[0.2, 0.76, -0.25]}>
          <torusGeometry args={[1.18, 0.009, 12, 90]} />
          <meshStandardMaterial color="#F5F0E7" metalness={0.4} roughness={0.35} transparent opacity={0.34} />
        </mesh>
      </group>

      {/* Foreground orbital traces create a discernible near plane. */}
      <group ref={haloRef} position={[2.55, 0.15, 1.42]} rotation={[0.38, -0.28, 0]}>
        <mesh>
          <torusGeometry args={[1.06, 0.011, 12, 96]} />
          <meshBasicMaterial color="#F5F0E7" transparent opacity={0.32} />
        </mesh>
        <mesh rotation={[1.12, 0.25, 0.78]}>
          <torusGeometry args={[0.72, 0.009, 12, 84]} />
          <meshBasicMaterial color="#C4775B" transparent opacity={0.54} />
        </mesh>
      </group>
    </>
  );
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
  const rightPanelRef = useRef<THREE.Group>(null);
  const leftPanelRef = useRef<THREE.Group>(null);
  const rightPanelMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const leftPanelMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rightRimMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const leftRimMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  const smoothPointerRef = useRef(new THREE.Vector2(0, 0));
  const awakenBlendRef = useRef(0);

  useEffect(() => {
    awakenBlendRef.current = 0;
    if (photoMatRef.current) {
      photoMatRef.current.opacity = 1;
    }
    if (videoMatRef.current) {
      videoMatRef.current.opacity = 0;
    }
    if (rightPanelMatRef.current) {
      rightPanelMatRef.current.opacity = 0;
    }
    if (leftPanelMatRef.current) {
      leftPanelMatRef.current.opacity = 0;
    }
    if (rightRimMatRef.current) {
      rightRimMatRef.current.opacity = 0;
    }
    if (leftRimMatRef.current) {
      leftRimMatRef.current.opacity = 0;
    }
  }, [videoEl]);

  const planeWidth = Math.max(viewport.width * 1.38, 5.2);
  const planeHeight = Math.max(viewport.height * 1.38, 3.8);

  const photoTexture = useCoverImageTexture(imageSrc, planeWidth, planeHeight, 'center');
  const videoTexture = useCoverVideoTexture(videoEl, planeWidth, planeHeight);
  const panelVideoTexture = useCoverVideoTexture(
    videoEl,
    HERO_PANEL_RIGHT.width,
    HERO_PANEL_RIGHT.height
  );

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
    if (panelVideoTexture && videoEl?.videoWidth && videoEl?.videoHeight) {
      applyCoverTextureFit(
        panelVideoTexture,
        videoEl.videoWidth,
        videoEl.videoHeight,
        HERO_PANEL_RIGHT.width,
        HERO_PANEL_RIGHT.height,
        'center'
      );
    }
  }, [photoTexture, videoTexture, panelVideoTexture, videoEl, planeWidth, planeHeight]);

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

  const panelGeometries = useMemo(() => {
    const rightGeo = new THREE.PlaneGeometry(HERO_PANEL_RIGHT.width, HERO_PANEL_RIGHT.height);
    const rightRimGeo = createPanelRimGeometry(HERO_PANEL_RIGHT.width, HERO_PANEL_RIGHT.height, 0.024);
    const leftGeo = new THREE.PlaneGeometry(HERO_PANEL_LEFT.width, HERO_PANEL_LEFT.height);
    const leftRimGeo = createPanelRimGeometry(HERO_PANEL_LEFT.width, HERO_PANEL_LEFT.height, 0.02);
    return { rightGeo, rightRimGeo, leftGeo, leftRimGeo };
  }, []);

  useEffect(() => {
    return () => {
      panelGeometries.rightGeo.dispose();
      panelGeometries.rightRimGeo.dispose();
      panelGeometries.leftGeo.dispose();
      panelGeometries.leftRimGeo.dispose();
    };
  }, [panelGeometries]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.08);
    const t = state.clock.getElapsedTime();

    const targetPointerX = THREE.MathUtils.clamp(pointerRef.current.x, -1, 1);
    const targetPointerY = THREE.MathUtils.clamp(pointerRef.current.y, -1, 1);
    smoothPointerRef.current.x = THREE.MathUtils.lerp(smoothPointerRef.current.x, targetPointerX, dt * 4.5);
    smoothPointerRef.current.y = THREE.MathUtils.lerp(smoothPointerRef.current.y, targetPointerY, dt * 4.5);

    const targetAwaken = computeAwakenedVideoOpacityTarget(isAwakened, videoEl);
    awakenBlendRef.current = stepVideoOpacityBlend(awakenBlendRef.current, targetAwaken, 3.2, dt);
    const blend = awakenBlendRef.current;

    if (videoMatRef.current) {
      videoMatRef.current.opacity = blend;
    }
    if (photoMatRef.current) {
      photoMatRef.current.opacity = 1 - blend * 0.25;
    }
    if (rightPanelMatRef.current) {
      rightPanelMatRef.current.opacity = blend * 0.85;
    }
    if (leftPanelMatRef.current) {
      leftPanelMatRef.current.opacity = blend * 0.55;
    }
    if (rightRimMatRef.current) {
      rightRimMatRef.current.opacity = blend * 0.72;
    }
    if (leftRimMatRef.current) {
      leftRimMatRef.current.opacity = blend * 0.55;
    }

    // Continuous autonomous 3D camera orbital drift + pointer/touch parallax
    const px = smoothPointerRef.current.x;
    const py = smoothPointerRef.current.y;
    const motion = computeHeroStageMotion(t, { x: px, y: py }, blend);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, motion.cameraX, dt * 3.8);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, motion.cameraY, dt * 3.8);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, motion.cameraZ, dt * 3.2);
    camera.lookAt(px * 0.16 + Math.sin(t * 0.3) * 0.08, py * 0.1 + Math.cos(t * 0.26) * 0.05, 0);

    // Subtle 3D stage tilt & breathing zoom
    if (groupRef.current) {
      const breathScale = 1 + Math.sin(t * ((Math.PI * 2) / 10)) * 0.018 + blend * 0.03;
      groupRef.current.scale.setScalar(breathScale);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        motion.stageRotY,
        dt * 4
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        motion.stageRotX,
        dt * 4
      );
    }

    // Floating 3D angled video accent planes
    const panels = computeHeroPanelTransforms(t, { x: px, y: py }, blend);
    if (rightPanelRef.current) {
      rightPanelRef.current.position.set(...panels.right.position);
      rightPanelRef.current.rotation.set(...panels.right.rotation);
    }
    if (leftPanelRef.current) {
      leftPanelRef.current.position.set(...panels.left.position);
      leftPanelRef.current.rotation.set(...panels.left.rotation);
    }

    // Deepened concave theater curve + multi-frequency Z-wave undulation
    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    const pointerWorldX = px * (planeWidth * 0.35);
    const pointerWorldY = py * (planeHeight * 0.35);

    for (let i = 0; i < posAttr.count; i += 1) {
      const i3 = i * 3;
      const x = basePositions[i3];
      const y = basePositions[i3 + 1];

      const normX = x / (planeWidth * 0.5);
      const normY = y / (planeHeight * 0.5);
      posAttr.setZ(
        i,
        computeBackdropVertexZ(normX, normY, x - pointerWorldX, y - pointerWorldY, t, blend)
      );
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

      <group ref={groupRef} position={[0, 0, HERO_BACKDROP_GROUP_Z]}>
        {/* Rest Photo 3D Curved Surface */}
        <mesh geometry={geometry} position={[0, 0, HERO_PHOTO_SURFACE_Z]}>
          {photoTexture ? (
            <meshBasicMaterial
              key="photo-textured"
              ref={photoMatRef}
              map={photoTexture}
              color="#ffffff"
              transparent
              opacity={1}
              toneMapped={false}
            />
          ) : (
            <meshBasicMaterial key="photo-solid" ref={photoMatRef} color="#191C2E" transparent opacity={1} />
          )}
        </mesh>

        {/* Awakened Full-Screen Video 3D Curved Surface */}
        <mesh geometry={geometry} position={[0, 0, HERO_VIDEO_SURFACE_Z]}>
          {videoTexture ? (
            <meshBasicMaterial
              key="video-textured"
              ref={videoMatRef}
              map={videoTexture}
              color="#ffffff"
              transparent
              opacity={0}
              toneMapped={false}
            />
          ) : (
            <meshBasicMaterial key="video-solid" ref={videoMatRef} color="#191C2E" transparent opacity={0} />
          )}
        </mesh>
      </group>

      {/* Depth-layered Floating 3D Angled Video Accent Planes (3:4 cover-fitted texture) */}
      <group ref={rightPanelRef} position={[HERO_PANEL_RIGHT.x, HERO_PANEL_RIGHT.y, 0.64]} rotation={[0.08, -0.34, 0.035]}>
        <mesh geometry={panelGeometries.rightGeo}>
          {panelVideoTexture ? (
            <meshBasicMaterial
              key="right-panel-textured"
              ref={rightPanelMatRef}
              map={panelVideoTexture}
              color="#ffffff"
              transparent
              opacity={0}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          ) : (
            <meshBasicMaterial key="right-panel-solid" ref={rightPanelMatRef} color="#191C2E" transparent opacity={0} />
          )}
        </mesh>
        <mesh geometry={panelGeometries.rightRimGeo} position={[0, 0, 0.006]}>
          <meshBasicMaterial
            ref={rightRimMatRef}
            color="#C4775B"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <group ref={leftPanelRef} position={[HERO_PANEL_LEFT.x, HERO_PANEL_LEFT.y, 0.46]} rotation={[-0.07, 0.38, -0.03]}>
        <mesh geometry={panelGeometries.leftGeo}>
          {panelVideoTexture ? (
            <meshBasicMaterial
              key="left-panel-textured"
              ref={leftPanelMatRef}
              map={panelVideoTexture}
              color="#ffffff"
              transparent
              opacity={0}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          ) : (
            <meshBasicMaterial key="left-panel-solid" ref={leftPanelMatRef} color="#191C2E" transparent opacity={0} />
          )}
        </mesh>
        <mesh geometry={panelGeometries.leftRimGeo} position={[0, 0, 0.006]}>
          <meshBasicMaterial
            ref={leftRimMatRef}
            color="#A9B4A0"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Depth-layered 3D Prana Torus Rings */}
      <mesh ref={outerRingRef} position={[1.45, 0.15, 1.05]} rotation={[0.4, -0.3, 0]}>
        <torusGeometry args={[1.95, 0.012, 16, 110]} />
        <meshStandardMaterial
          color="#C4775B"
          roughness={0.3}
          metalness={0.35}
          transparent
          opacity={0.42}
        />
      </mesh>

      <mesh ref={innerRingRef} position={[1.45, 0.15, 1.25]} rotation={[-0.35, 0.42, 0.5]}>
        <torusGeometry args={[1.48, 0.009, 14, 96]} />
        <meshStandardMaterial
          color="#A9B4A0"
          roughness={0.35}
          metalness={0.25}
          transparent
          opacity={0.36}
        />
      </mesh>

      <ImmersiveMandalaField pointerRef={pointerRef} />

      <Sparkles count={72} scale={[8.4, 5.2, 3.6]} size={2.4} speed={0.32} color="#F5F0E7" opacity={0.5} />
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
