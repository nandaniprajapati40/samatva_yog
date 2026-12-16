import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import {
  MEDIA_ASSETS,
  PRACTICE_SCULPTURES,
  type PostureSculptureKey,
} from '../../data/samatvaData';
import { FramedMediaPlaque, shortestAngleDiff, useCoverImageTexture } from './media3DPrimitives';

interface GalleryEntry {
  poseKey: PostureSculptureKey;
  accentColor: string;
  src: string;
  index: number;
}

function SanctuaryPedestal({ accentColor }: { accentColor: string }) {
  return (
    <group>
      <mesh position={[0, -1.52, 0]}>
        <cylinderGeometry args={[1.45, 1.56, 0.12, 56]} />
        <meshStandardMaterial color="#23273D" roughness={0.48} metalness={0.25} />
      </mesh>
      <mesh position={[0, -1.4, 0]}>
        <cylinderGeometry args={[1.18, 1.28, 0.1, 56]} />
        <meshStandardMaterial color="#303653" roughness={0.4} metalness={0.26} />
      </mesh>
      <mesh position={[0, -1.32, 0]}>
        <cylinderGeometry args={[1.05, 1.08, 0.03, 56]} />
        <meshStandardMaterial color="#A9B4A0" roughness={0.55} metalness={0.08} />
      </mesh>
      <mesh position={[0, -1.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.02, 16, 72]} />
        <meshStandardMaterial color={accentColor} roughness={0.32} metalness={0.28} />
      </mesh>
    </group>
  );
}

function BreathRing({ accentColor }: { accentColor: string }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();
    const breathWave = Math.sin(t * ((Math.PI * 2) / 8));
    const breathScale = 1 + breathWave * 0.045;

    if (outerRef.current) {
      outerRef.current.rotation.z += dt * 0.16;
      outerRef.current.scale.setScalar(breathScale);
    }

    if (innerRef.current) {
      innerRef.current.rotation.z -= dt * 0.2;
      innerRef.current.scale.setScalar(1 + breathWave * 0.03);
    }
  });

  return (
    <group position={[0, -0.08, 0]}>
      <mesh ref={outerRef} rotation={[Math.PI / 2.35, 0.24, 0]}>
        <torusGeometry args={[2.35, 0.014, 14, 96]} />
        <meshStandardMaterial
          color={accentColor}
          roughness={0.32}
          metalness={0.22}
          transparent
          opacity={0.58}
        />
      </mesh>
      <mesh ref={innerRef} rotation={[Math.PI / 1.95, -0.35, 0]}>
        <torusGeometry args={[1.95, 0.011, 14, 96]} />
        <meshStandardMaterial
          color="#F5F0E7"
          roughness={0.3}
          metalness={0.14}
          transparent
          opacity={0.48}
        />
      </mesh>
    </group>
  );
}

function OrbitingPhotoCard({
  entry,
  total,
  isActive,
  onSelect,
}: {
  entry: GalleryEntry;
  total: number;
  isActive: boolean;
  onSelect: (poseKey: PostureSculptureKey) => void;
}) {
  const cardRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const frameWidth = 1.24;
  const frameHeight = 1.56;
  const texture = useCoverImageTexture(entry.src, frameWidth, frameHeight, 'center');

  const baseAngle = (entry.index / total) * Math.PI * 2;
  const orbitRadius = 1.88;

  useFrame((state) => {
    if (!cardRef.current) return;
    const t = state.clock.getElapsedTime();
    const bob = Math.sin(t * 0.95 + entry.index * 1.05) * 0.09;
    const swayZ = Math.sin(t * 0.65 + entry.index * 0.9) * 0.035;
    const targetScale = isActive ? 1.18 : hovered ? 1.07 : 0.94;

    cardRef.current.position.y = THREE.MathUtils.lerp(
      cardRef.current.position.y,
      (isActive ? 0.16 : 0.02) + bob,
      0.08
    );
    cardRef.current.rotation.z = swayZ;
    cardRef.current.rotation.x = Math.cos(t * 0.55 + entry.index) * 0.045;
    const nextScale = THREE.MathUtils.lerp(cardRef.current.scale.x, targetScale, 0.1);
    cardRef.current.scale.setScalar(nextScale);
  });

  const x = Math.sin(baseAngle) * orbitRadius;
  const z = Math.cos(baseAngle) * orbitRadius;

  return (
    <group
      ref={cardRef}
      position={[x, 0.04, z]}
      rotation={[0, baseAngle, 0]}
    >
      <FramedMediaPlaque
        width={frameWidth}
        height={frameHeight}
        radius={0.13}
        depth={0.065}
        texture={texture}
        accentColor={isActive ? entry.accentColor : '#A9B4A0'}
        backingColor={isActive ? '#F5F0E7' : '#EFE8DA'}
        isActive={isActive}
        onClick={() => onSelect(entry.poseKey)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      />
    </group>
  );
}

function PracticeGalleryScene({
  activePose,
  onSelectPose,
}: {
  activePose: PostureSculptureKey;
  onSelectPose?: (poseKey: PostureSculptureKey) => void;
}) {
  const ringRef = useRef<THREE.Group>(null);

  const entries: GalleryEntry[] = useMemo(
    () =>
      PRACTICE_SCULPTURES.map((sculpture, index) => ({
        poseKey: sculpture.poseKey,
        accentColor: sculpture.accentColor,
        src: MEDIA_ASSETS.gallery[index]?.src ?? MEDIA_ASSETS.hero.src,
        index,
      })),
    []
  );

  const activeIndex = Math.max(
    0,
    entries.findIndex((item) => item.poseKey === activePose)
  );
  const accentColor = entries[activeIndex]?.accentColor ?? '#C4775B';

  useFrame((state, delta) => {
    if (!ringRef.current) return;
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();
    const targetRotation = -(activeIndex / entries.length) * Math.PI * 2 + Math.sin(t * 0.42) * 0.16;
    const diff = shortestAngleDiff(ringRef.current.rotation.y, targetRotation);
    ringRef.current.rotation.y += diff * Math.min(1, dt * 3.4);
  });

  return (
    <>
      <ambientLight intensity={1.25} color="#F5F0E7" />
      <directionalLight position={[4, 6, 5]} intensity={1.45} color="#FFF8EE" />
      <directionalLight position={[-4, 2, -4]} intensity={0.75} color="#A9B4A0" />
      <pointLight position={[0, 1.5, 3.8]} intensity={0.85} color="#C4775B" />

      <group position={[0, 0.12, 0]}>
        <SanctuaryPedestal accentColor={accentColor} />
        <BreathRing accentColor={accentColor} />

        <group ref={ringRef}>
          {entries.map((entry) => (
            <OrbitingPhotoCard
              key={entry.poseKey}
              entry={entry}
              total={entries.length}
              isActive={entry.poseKey === activePose}
              onSelect={(poseKey) => onSelectPose?.(poseKey)}
            />
          ))}
        </group>
      </group>

      <Sparkles count={24} scale={5.2} size={2} speed={0.22} color="#C4775B" opacity={0.42} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.35}
        minPolarAngle={Math.PI / 3.1}
        maxPolarAngle={Math.PI / 1.85}
      />
    </>
  );
}

export default function PracticeGalleryWebGL({
  activePose,
  onSelectPose,
  onContextLost,
}: {
  activePose: PostureSculptureKey;
  onSelectPose?: (poseKey: PostureSculptureKey) => void;
  onContextLost?: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0.55, 5.4], fov: 42 }}
      dpr={[1, 1.8]}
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
    >
      <Suspense fallback={null}>
        <PracticeGalleryScene activePose={activePose} onSelectPose={onSelectPose} />
      </Suspense>
    </Canvas>
  );
}
