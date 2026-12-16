import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export function createTubeGeometry(
  points: [number, number, number][],
  radius: number,
  tubularSegments = 36,
  radialSegments = 16
) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

/**
 * Creates BufferGeometry instances inside useEffect so React 18 StrictMode's
 * mount -> cleanup -> remount cycle disposes the first set and binds a fresh
 * live set on the second pass rather than rendering disposed geometries.
 */
export function useStrictDisposedGeometries<T extends Record<string, THREE.BufferGeometry>>(
  factory: () => T
): T | null {
  const [geometries, setGeometries] = useState<T | null>(null);
  const factoryRef = useRef(factory);
  factoryRef.current = factory;

  useEffect(() => {
    const created = factoryRef.current();
    setGeometries(created);
    return () => {
      Object.values(created).forEach((geometry) => geometry.dispose());
    };
  }, []);

  return geometries;
}

export function TerracottaMaterial({
  roughness = 0.34,
  metalness = 0.14,
}: {
  roughness?: number;
  metalness?: number;
}) {
  return (
    <meshStandardMaterial
      attach="material"
      color="#C4775B"
      roughness={roughness}
      metalness={metalness}
    />
  );
}

export function IvoryMaterial({
  roughness = 0.32,
  metalness = 0.09,
}: {
  roughness?: number;
  metalness?: number;
}) {
  return (
    <meshStandardMaterial
      attach="material"
      color="#F5F0E7"
      roughness={roughness}
      metalness={metalness}
    />
  );
}

export function IndigoMaterial({
  roughness = 0.35,
  metalness = 0.16,
}: {
  roughness?: number;
  metalness?: number;
}) {
  return (
    <meshStandardMaterial
      attach="material"
      color="#303653"
      roughness={roughness}
      metalness={metalness}
    />
  );
}

export function NatarajasanaFigure() {
  const geometries = useStrictDisposedGeometries(() => ({
    standingLeg: createTubeGeometry(
      [
        [0, -1.07, 0.03],
        [0.01, -0.82, 0.05],
        [0.02, -0.56, 0.07],
        [0.01, -0.3, 0.03],
        [0, -0.04, 0],
      ],
      0.068
    ),
    torso: createTubeGeometry(
      [
        [0, -0.05, 0],
        [0, 0.18, 0.05],
        [0, 0.42, 0.13],
        [0, 0.64, 0.18],
      ],
      0.095
    ),
    archedBackLeg: createTubeGeometry(
      [
        [-0.07, -0.02, -0.02],
        [-0.07, 0.04, -0.34],
        [-0.06, 0.34, -0.68],
        [-0.04, 0.72, -0.64],
        [-0.03, 1.03, -0.46],
      ],
      0.062
    ),
    extendedFrontArm: createTubeGeometry(
      [
        [0.11, 0.6, 0.17],
        [0.19, 0.63, 0.44],
        [0.17, 0.72, 0.72],
        [0.13, 0.81, 0.94],
      ],
      0.046
    ),
    reachingBackArm: createTubeGeometry(
      [
        [-0.11, 0.6, 0.14],
        [-0.12, 0.79, 0.02],
        [-0.08, 0.98, -0.2],
        [-0.03, 1.05, -0.43],
      ],
      0.045
    ),
    waistSash: createTubeGeometry(
      [
        [0.08, -0.06, 0.07],
        [0.14, -0.18, 0.2],
        [0.18, -0.36, 0.28],
        [0.15, -0.52, 0.22],
      ],
      0.024
    ),
  }));

  if (!geometries) return null;

  return (
    <group rotation={[0, -Math.PI / 3.3, 0]}>
      {/* Grounded standing foot + ankle */}
      <mesh position={[0, -1.1, 0.08]} scale={[0.85, 0.45, 1.55]}>
        <sphereGeometry args={[0.085, 20, 20]} />
        <TerracottaMaterial />
      </mesh>
      <mesh position={[0, -1.05, 0.03]}>
        <torusGeometry args={[0.078, 0.015, 12, 32]} />
        <IvoryMaterial roughness={0.35} metalness={0.15} />
      </mesh>

      {/* Standing leg */}
      <mesh geometry={geometries.standingLeg}>
        <TerracottaMaterial />
      </mesh>

      {/* Sculpted pelvis / hip */}
      <mesh position={[-0.02, -0.04, 0]} scale={[1.15, 0.85, 0.95]}>
        <sphereGeometry args={[0.115, 24, 24]} />
        <TerracottaMaterial />
      </mesh>

      {/* Ivory waist band & flowing drape */}
      <mesh position={[0, -0.01, 0.01]} rotation={[Math.PI / 2 - 0.18, 0, 0]}>
        <torusGeometry args={[0.115, 0.022, 14, 36]} />
        <IvoryMaterial metalness={0.1} />
      </mesh>
      <mesh geometry={geometries.waistSash}>
        <IvoryMaterial roughness={0.34} metalness={0.08} />
      </mesh>

      {/* Torso & sculpted chest */}
      <mesh geometry={geometries.torso}>
        <TerracottaMaterial roughness={0.33} />
      </mesh>
      <mesh position={[0, 0.52, 0.16]} rotation={[0.25, 0, 0]} scale={[1.25, 1.05, 0.9]}>
        <sphereGeometry args={[0.115, 24, 24]} />
        <TerracottaMaterial roughness={0.33} />
      </mesh>

      {/* Ivory collar accent */}
      <mesh position={[0, 0.67, 0.18]} rotation={[Math.PI / 2 + 0.15, 0, 0]}>
        <torusGeometry args={[0.082, 0.016, 12, 32]} />
        <IvoryMaterial roughness={0.3} metalness={0.12} />
      </mesh>

      {/* Neck & serene Ivory head with Terracotta topknot */}
      <mesh position={[0, 0.72, 0.19]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.042, 0.052, 0.13, 20]} />
        <TerracottaMaterial metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.86, 0.21]} rotation={[0.08, 0, 0]} scale={[0.92, 1.12, 0.98]}>
        <sphereGeometry args={[0.105, 28, 28]} />
        <IvoryMaterial metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.99, 0.17]}>
        <sphereGeometry args={[0.055, 20, 20]} />
        <TerracottaMaterial roughness={0.35} metalness={0.15} />
      </mesh>

      {/* Shoulders */}
      <mesh position={[0.11, 0.6, 0.17]}>
        <sphereGeometry args={[0.062, 18, 18]} />
        <TerracottaMaterial />
      </mesh>
      <mesh position={[-0.11, 0.6, 0.14]}>
        <sphereGeometry args={[0.062, 18, 18]} />
        <TerracottaMaterial />
      </mesh>

      {/* Extended front arm + serene Ivory mudra hand */}
      <mesh geometry={geometries.extendedFrontArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh position={[0.12, 0.83, 0.98]} rotation={[0.4, 0, 0]} scale={[0.75, 0.65, 1.35]}>
        <sphereGeometry args={[0.045, 18, 18]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Arched back leg + lifted foot */}
      <mesh geometry={geometries.archedBackLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh position={[-0.03, 1.07, -0.45]} rotation={[0.5, 0, 0]} scale={[0.75, 0.55, 1.3]}>
        <sphereGeometry args={[0.052, 18, 18]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>

      {/* Reaching back arm + hand meeting the lifted foot */}
      <mesh geometry={geometries.reachingBackArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh position={[-0.03, 1.06, -0.45]}>
        <sphereGeometry args={[0.046, 18, 18]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  );
}
