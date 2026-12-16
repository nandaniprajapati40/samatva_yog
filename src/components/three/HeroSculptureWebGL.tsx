import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { useStrictDisposedGeometries } from './sculpturePrimitives';
import { FramedMediaPlaque, useCoverImageTexture } from './media3DPrimitives';

function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.11, 0.14, 0.13, 0.36, 0, 0.52);
  shape.bezierCurveTo(-0.13, 0.36, -0.11, 0.14, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  geo.center();
  return geo;
}

function LotusMandalaPedestal() {
  const geometries = useStrictDisposedGeometries(() => ({
    petal: createPetalGeometry(),
  }));

  const outerPetals = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => {
        const angle = (idx / 12) * Math.PI * 2;
        return {
          angle,
          position: [Math.cos(angle) * 0.94, -1.19, Math.sin(angle) * 0.94] as [
            number,
            number,
            number,
          ],
        };
      }),
    []
  );

  const innerPetals = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => {
        const angle = ((idx + 0.5) / 12) * Math.PI * 2;
        return {
          angle,
          position: [Math.cos(angle) * 0.78, -1.14, Math.sin(angle) * 0.78] as [
            number,
            number,
            number,
          ],
        };
      }),
    []
  );

  return (
    <group>
      {/* Base indigo plinth */}
      <mesh position={[0, -1.42, 0]}>
        <cylinderGeometry args={[1.28, 1.38, 0.14, 64]} />
        <meshStandardMaterial color="#23273D" roughness={0.5} metalness={0.25} />
      </mesh>

      {/* Mid stepped indigo dais */}
      <mesh position={[0, -1.29, 0]}>
        <cylinderGeometry args={[1.06, 1.16, 0.12, 64]} />
        <meshStandardMaterial color="#303653" roughness={0.42} metalness={0.25} />
      </mesh>

      {/* Upper lotus platform */}
      <mesh position={[0, -1.18, 0]}>
        <cylinderGeometry args={[0.84, 0.92, 0.1, 64]} />
        <meshStandardMaterial color="#303653" roughness={0.38} metalness={0.28} />
      </mesh>

      {/* Terracotta trim ring */}
      <mesh position={[0, -1.125, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.84, 0.024, 18, 72]} />
        <meshStandardMaterial color="#C4775B" roughness={0.32} metalness={0.3} />
      </mesh>

      {/* Outer Soft Sage radial lotus petals */}
      {geometries &&
        outerPetals.map((petal, idx) => (
          <group
            key={`outer-petal-${idx}`}
            position={petal.position}
            rotation={[0, -petal.angle + Math.PI / 2, 0]}
          >
            <mesh geometry={geometries.petal} rotation={[1.05, 0, 0]} scale={[0.95, 0.88, 0.9]}>
              <meshStandardMaterial color="#A9B4A0" roughness={0.45} metalness={0.12} />
            </mesh>
          </group>
        ))}

      {/* Inner Ivory accent petals */}
      {geometries &&
        innerPetals.map((petal, idx) => (
          <group
            key={`inner-petal-${idx}`}
            position={petal.position}
            rotation={[0, -petal.angle + Math.PI / 2, 0]}
          >
            <mesh geometry={geometries.petal} rotation={[0.72, 0, 0]} scale={[0.68, 0.65, 0.8]}>
              <meshStandardMaterial color="#F5F0E7" roughness={0.4} metalness={0.1} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

function PranaRingsAndBreath() {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const haloRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.getElapsedTime();
    // Sama Vritti: 8-second symmetrical breath cycle
    const breathWave = Math.sin(t * ((Math.PI * 2) / 8));
    const breathScale = 1 + breathWave * 0.055;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * 0.14;
      outerRingRef.current.scale.setScalar(breathScale);
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= dt * 0.18;
      innerRingRef.current.scale.setScalar(1 + breathWave * 0.04);
    }

    if (haloRingRef.current) {
      haloRingRef.current.rotation.y += dt * 0.12;
      haloRingRef.current.scale.setScalar(1 + breathWave * 0.035);
    }
  });

  return (
    <group position={[0, -0.08, 0]}>
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.4, 0.32, 0]}>
        <torusGeometry args={[1.36, 0.014, 16, 96]} />
        <meshStandardMaterial
          color="#C4775B"
          roughness={0.3}
          metalness={0.25}
          transparent
          opacity={0.72}
        />
      </mesh>

      <mesh ref={innerRingRef} rotation={[Math.PI / 1.9, -0.45, 0]}>
        <torusGeometry args={[1.14, 0.012, 16, 96]} />
        <meshStandardMaterial
          color="#A9B4A0"
          roughness={0.35}
          metalness={0.18}
          transparent
          opacity={0.78}
        />
      </mesh>

      <mesh ref={haloRingRef} position={[0, 0.12, 0]} rotation={[0.12, 0.25, 0]}>
        <torusGeometry args={[1.34, 0.01, 14, 96]} />
        <meshStandardMaterial
          color="#F5F0E7"
          roughness={0.25}
          metalness={0.15}
          transparent
          opacity={0.55}
        />
      </mesh>
    </group>
  );
}

function FloatingHeroPhotoPlaque({ photoSrc }: { photoSrc: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const frameWidth = 1.66;
  const frameHeight = 2.12;
  const texture = useCoverImageTexture(photoSrc, frameWidth, frameHeight, 'center');

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!groupRef.current) return;
    groupRef.current.position.y = 0.04 + Math.sin(t * 0.9) * 0.07;
    groupRef.current.rotation.z = Math.sin(t * 0.55) * 0.025;
    groupRef.current.rotation.x = Math.cos(t * 0.65) * 0.04;
  });

  return (
    <group ref={groupRef} position={[0, 0.04, 0]}>
      <FramedMediaPlaque
        width={frameWidth}
        height={frameHeight}
        radius={0.16}
        depth={0.08}
        texture={texture}
        accentColor="#C4775B"
        backingColor="#F5F0E7"
        isActive
      />
    </group>
  );
}

function HeroSculptureScene({ photoSrc }: { photoSrc: string }) {
  return (
    <>
      <ambientLight intensity={1.15} color="#F5F0E7" />
      <directionalLight position={[4, 6, 5]} intensity={1.45} color="#FFF8EE" />
      <directionalLight position={[-4, 2, -4]} intensity={0.75} color="#A9B4A0" />
      <pointLight position={[-3.5, -1.5, 3.5]} intensity={0.85} color="#C4775B" />

      <group position={[0, 0.14, 0]}>
        <LotusMandalaPedestal />
        <FloatingHeroPhotoPlaque photoSrc={photoSrc} />
        <PranaRingsAndBreath />
      </group>

      <Sparkles count={28} scale={4.6} size={2.1} speed={0.22} color="#C4775B" opacity={0.45} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.85}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 1.85}
      />
    </>
  );
}

export default function HeroSculptureWebGL({
  photoSrc = MEDIA_ASSETS.hero.src,
  onContextLost,
}: {
  photoSrc?: string;
  onContextLost?: () => void;
} = {}) {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 5.4], fov: 40 }}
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
        <HeroSculptureScene photoSrc={photoSrc} />
      </Suspense>
    </Canvas>
  );
}
