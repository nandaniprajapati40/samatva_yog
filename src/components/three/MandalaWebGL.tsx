import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function MandalaScene({ intensity }: { intensity: 'hero' | 'ambient' }) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreOrbRef = useRef<THREE.Mesh>(null);

  const orbitalPositions = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => {
      const theta = (idx / 12) * Math.PI * 2;
      return [Math.cos(theta) * 2.15, Math.sin(theta) * 2.15, 0] as [number, number, number];
    });
  }, []);

  const outerPositions = useMemo(() => {
    return Array.from({ length: 16 }, (_, idx) => {
      const theta = (idx / 16) * Math.PI * 2;
      return [Math.cos(theta) * 2.75, Math.sin(theta) * 2.75, 0] as [number, number, number];
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const breath = 1 + Math.sin(t * ((Math.PI * 2) / 8)) * 0.065;

    if (rootRef.current) {
      const targetX = state.pointer.y * 0.18;
      const targetY = state.pointer.x * 0.24;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetX, 0.04);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetY, 0.04);
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.09;
      outerRingRef.current.rotation.x = Math.sin(t * 0.25) * 0.16;
    }

    if (midRingRef.current) {
      midRingRef.current.rotation.z -= delta * 0.14;
      midRingRef.current.rotation.y = Math.cos(t * 0.3) * 0.22;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += delta * 0.2;
      innerRingRef.current.scale.setScalar(breath);
    }

    if (coreOrbRef.current) {
      coreOrbRef.current.rotation.y += delta * 0.22;
      coreOrbRef.current.rotation.x += delta * 0.12;
      coreOrbRef.current.scale.setScalar(breath);
    }
  });

  const baseScale = intensity === 'hero' ? 1 : 0.85;

  return (
    <>
      <ambientLight intensity={1.15} color="#F5F0E7" />
      <directionalLight position={[4, 5, 5]} intensity={1.4} color="#FFF8EE" />
      <pointLight position={[-4, -3, 3]} intensity={0.9} color="#C4775B" />

      <Float speed={1.2} rotationIntensity={0.18} floatIntensity={0.35}>
        <group ref={rootRef} scale={baseScale}>
          <mesh ref={outerRingRef}>
            <torusGeometry args={[2.75, 0.022, 16, 96]} />
            <meshStandardMaterial color="#C4775B" roughness={0.35} metalness={0.25} />
            {outerPositions.map((pos, idx) => (
              <mesh key={`outer-node-${idx}`} position={pos}>
                <sphereGeometry args={[0.045, 16, 16]} />
                <meshStandardMaterial color="#A9B4A0" roughness={0.3} metalness={0.2} />
              </mesh>
            ))}
          </mesh>

          <mesh ref={midRingRef}>
            <torusGeometry args={[2.15, 0.026, 16, 96]} />
            <meshStandardMaterial color="#303653" roughness={0.4} metalness={0.3} />
            {orbitalPositions.map((pos, idx) => (
              <mesh key={`mid-node-${idx}`} position={pos}>
                <sphereGeometry args={[0.068, 16, 16]} />
                <meshStandardMaterial color="#C4775B" roughness={0.28} metalness={0.25} />
              </mesh>
            ))}
          </mesh>

          <mesh ref={innerRingRef}>
            <torusGeometry args={[1.45, 0.018, 16, 80]} />
            <meshStandardMaterial color="#A9B4A0" roughness={0.35} metalness={0.15} />
          </mesh>

          <mesh ref={coreOrbRef}>
            <icosahedronGeometry args={[0.88, 1]} />
            <meshStandardMaterial
              color="#C4775B"
              wireframe
              transparent
              opacity={0.55}
              roughness={0.25}
            />
          </mesh>

          <mesh>
            <sphereGeometry args={[0.54, 32, 32]} />
            <meshStandardMaterial
              color="#303653"
              roughness={0.35}
              metalness={0.15}
              transparent
              opacity={0.18}
            />
          </mesh>
        </group>
      </Float>

      <Sparkles count={28} scale={6.5} size={2.2} speed={0.22} color="#C4775B" opacity={0.45} />
    </>
  );
}

export default function MandalaWebGL({ intensity }: { intensity: 'hero' | 'ambient' }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.2], fov: 44 }}
      dpr={[1, 1.8]}
      eventSource={typeof document !== 'undefined' ? document.body : undefined}
      eventPrefix="client"
    >
      <Suspense fallback={null}>
        <MandalaScene intensity={intensity} />
      </Suspense>
    </Canvas>
  );
}
