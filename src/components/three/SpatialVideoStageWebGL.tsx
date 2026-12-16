import { Suspense, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { FramedMediaPlaque, shortestAngleDiff, useCoverVideoTexture } from './media3DPrimitives';

function OrbitingVideoScreen({
  index,
  total,
  videoEl,
  isActive,
  onSelect,
}: {
  index: number;
  total: number;
  videoEl: HTMLVideoElement | null;
  isActive: boolean;
  onSelect: () => void;
}) {
  const screenRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const frameWidth = 1.24;
  const frameHeight = 2.04;
  const texture = useCoverVideoTexture(videoEl, frameWidth, frameHeight);

  const baseAngle = (index / total) * Math.PI * 2;
  const orbitRadius = 1.85;

  useFrame((state) => {
    if (!screenRef.current) return;
    const t = state.clock.getElapsedTime();
    const floatY = Math.sin(t * 0.9 + index * 1.4) * 0.1;
    const swayZ = Math.sin(t * 0.6 + index * 1.1) * 0.03;
    const targetScale = isActive ? 1.14 : hovered ? 1.05 : 0.94;

    screenRef.current.position.y = THREE.MathUtils.lerp(
      screenRef.current.position.y,
      (isActive ? 0.12 : 0) + floatY,
      0.08
    );
    screenRef.current.rotation.z = swayZ;
    screenRef.current.rotation.x = Math.cos(t * 0.55 + index) * 0.04;
    const nextScale = THREE.MathUtils.lerp(screenRef.current.scale.x, targetScale, 0.1);
    screenRef.current.scale.setScalar(nextScale);
  });

  const x = Math.sin(baseAngle) * orbitRadius;
  const z = Math.cos(baseAngle) * orbitRadius;

  return (
    <group ref={screenRef} position={[x, 0, z]} rotation={[0, baseAngle, 0]}>
      <FramedMediaPlaque
        width={frameWidth}
        height={frameHeight}
        radius={0.14}
        depth={0.07}
        texture={texture}
        accentColor={isActive ? '#C4775B' : '#A9B4A0'}
        backingColor={isActive ? '#F5F0E7' : '#303653'}
        isActive={isActive}
        onClick={onSelect}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      />
    </group>
  );
}

function VideoOrbitScene({
  activeVideoId,
  videoElements,
  onSelectVideo,
}: {
  activeVideoId: string;
  videoElements: Record<string, HTMLVideoElement | null>;
  onSelectVideo: (videoId: string) => void;
}) {
  const ringRef = useRef<THREE.Group>(null);
  const ringHaloRef = useRef<THREE.Mesh>(null);
  const videos = MEDIA_ASSETS.videos;
  const activeIndex = Math.max(
    0,
    videos.findIndex((item) => item.id === activeVideoId)
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();

    if (ringRef.current) {
      const targetRotation =
        -(activeIndex / videos.length) * Math.PI * 2 + Math.sin(t * 0.38) * 0.18;
      const diff = shortestAngleDiff(ringRef.current.rotation.y, targetRotation);
      ringRef.current.rotation.y += diff * Math.min(1, dt * 3.2);
    }

    if (ringHaloRef.current) {
      ringHaloRef.current.rotation.z += dt * 0.15;
    }
  });

  return (
    <>
      <ambientLight intensity={1.25} color="#F5F0E7" />
      <directionalLight position={[4, 6, 5]} intensity={1.35} color="#FFF8EE" />
      <pointLight position={[0, 1.8, 3.8]} intensity={0.85} color="#C4775B" />

      <group position={[0, 0.05, 0]}>
        <mesh position={[0, -1.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.45, 2.25, 64]} />
          <meshStandardMaterial
            color="#303653"
            roughness={0.5}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>

        <mesh ref={ringHaloRef} position={[0, -1.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.18, 0.016, 16, 84]} />
          <meshStandardMaterial color="#C4775B" roughness={0.32} metalness={0.25} />
        </mesh>

        <group ref={ringRef}>
          {videos.map((video, index) => (
            <OrbitingVideoScreen
              key={video.id}
              index={index}
              total={videos.length}
              videoEl={videoElements[video.id] ?? null}
              isActive={video.id === activeVideoId}
              onSelect={() => onSelectVideo(video.id)}
            />
          ))}
        </group>
      </group>

      <Sparkles count={24} scale={5.6} size={2} speed={0.2} color="#C4775B" opacity={0.4} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.32}
        minPolarAngle={Math.PI / 3.1}
        maxPolarAngle={Math.PI / 1.85}
      />
    </>
  );
}

export default function SpatialVideoStageWebGL({
  activeVideoId,
  videoElements,
  onSelectVideo,
  onContextLost,
}: {
  activeVideoId: string;
  videoElements: Record<string, HTMLVideoElement | null>;
  onSelectVideo: (videoId: string) => void;
  onContextLost?: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0.45, 5.55], fov: 42 }}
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
        <VideoOrbitScene
          activeVideoId={activeVideoId}
          videoElements={videoElements}
          onSelectVideo={onSelectVideo}
        />
      </Suspense>
    </Canvas>
  );
}
