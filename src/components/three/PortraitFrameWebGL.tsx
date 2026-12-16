import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import { useCoverImageTexture } from './media3DPrimitives';
import type * as THREE from 'three';

function PortraitMedallionScene({ src }: { src: string }) {
  const medallionRef = useRef<THREE.Group>(null);
  const outerHaloRef = useRef<THREE.Mesh>(null);
  const innerHaloRef = useRef<THREE.Mesh>(null);
  const texture = useCoverImageTexture(src, 1, 1, 'top');

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();

    if (medallionRef.current) {
      medallionRef.current.position.y = Math.sin(t * 0.95) * 0.07;
      medallionRef.current.rotation.y = Math.sin(t * 0.6) * 0.22;
      medallionRef.current.rotation.x = Math.cos(t * 0.5) * 0.07;
    }

    if (outerHaloRef.current) {
      outerHaloRef.current.rotation.z += dt * 0.2;
    }

    if (innerHaloRef.current) {
      innerHaloRef.current.rotation.z -= dt * 0.26;
    }
  });

  return (
    <>
      <ambientLight intensity={1.25} color="#F5F0E7" />
      <directionalLight position={[3, 5, 5]} intensity={1.35} color="#FFF8EE" />
      <pointLight position={[-3, -2, 3]} intensity={0.85} color="#C4775B" />

      <group ref={medallionRef}>
        {/* Ivory & terracotta cylindrical disc aligned facing Z */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.38, 1.38, 0.08, 64]} />
          <meshStandardMaterial color="#F5F0E7" roughness={0.4} metalness={0.12} />
        </mesh>

        <mesh>
          <torusGeometry args={[1.4, 0.032, 18, 84]} />
          <meshStandardMaterial color="#C4775B" roughness={0.3} metalness={0.28} />
        </mesh>

        {/* Front portrait face */}
        <mesh position={[0, 0, 0.045]}>
          <circleGeometry args={[1.31, 64]} />
          {texture ? (
            <meshBasicMaterial map={texture} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#303653" roughness={0.6} />
          )}
        </mesh>

        {/* Back portrait face */}
        <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[1.31, 64]} />
          {texture ? (
            <meshBasicMaterial map={texture} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#303653" roughness={0.6} />
          )}
        </mesh>

        {/* Floating orbital halos */}
        <mesh ref={outerHaloRef} rotation={[0.28, -0.18, 0]}>
          <torusGeometry args={[1.64, 0.015, 16, 84]} />
          <meshStandardMaterial
            color="#303653"
            roughness={0.35}
            metalness={0.22}
            transparent
            opacity={0.45}
          />
        </mesh>

        <mesh ref={innerHaloRef} rotation={[-0.32, 0.24, 0]}>
          <torusGeometry args={[1.54, 0.014, 16, 84]} />
          <meshStandardMaterial
            color="#A9B4A0"
            roughness={0.35}
            metalness={0.18}
            transparent
            opacity={0.75}
          />
        </mesh>
      </group>

      <Sparkles count={18} scale={4} size={1.8} speed={0.2} color="#C4775B" opacity={0.4} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.55}
        minPolarAngle={Math.PI / 3.1}
        maxPolarAngle={Math.PI / 1.85}
      />
    </>
  );
}

export default function PortraitFrameWebGL({
  src,
  onContextLost,
}: {
  src: string;
  onContextLost?: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.4], fov: 40 }}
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
        <PortraitMedallionScene src={src} />
      </Suspense>
    </Canvas>
  );
}
