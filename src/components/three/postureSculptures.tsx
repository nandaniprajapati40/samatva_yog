import type { PostureSculptureKey } from '../../data/samatvaData';
import {
  IndigoMaterial,
  IvoryMaterial,
  NatarajasanaFigure,
  TerracottaMaterial,
  createTubeGeometry,
  useStrictDisposedGeometries,
} from './sculpturePrimitives';

function AnjaneyasanaLungeFigure() {
  const g = useStrictDisposedGeometries(() => ({
    frontLeg: createTubeGeometry(
      [
        [0.06, -1.1, 0.44],
        [0.06, -0.78, 0.48],
        [0.05, -0.5, 0.42],
        [0.04, -0.42, 0.12],
      ],
      0.066,
      32,
      14
    ),
    backLeg: createTubeGeometry(
      [
        [-0.05, -0.44, 0.05],
        [-0.05, -0.68, -0.24],
        [-0.05, -0.94, -0.52],
        [-0.05, -1.1, -0.72],
      ],
      0.062,
      32,
      14
    ),
    torso: createTubeGeometry(
      [
        [0, -0.44, 0.08],
        [0, -0.15, 0.06],
        [0, 0.16, 0.02],
        [0, 0.4, -0.02],
      ],
      0.092,
      32,
      14
    ),
    leftArm: createTubeGeometry(
      [
        [-0.12, 0.36, 0.0],
        [-0.14, 0.65, -0.02],
        [-0.1, 0.92, -0.04],
        [-0.03, 1.12, -0.03],
      ],
      0.044,
      32,
      14
    ),
    rightArm: createTubeGeometry(
      [
        [0.12, 0.36, 0.0],
        [0.14, 0.65, -0.02],
        [0.1, 0.92, -0.04],
        [0.03, 1.12, -0.03],
      ],
      0.044,
      32,
      14
    ),
  }));

  if (!g) return null;

  return (
    <group rotation={[0, -Math.PI / 3.2, 0]}>
      <mesh geometry={g.frontLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.backLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.torso}>
        <TerracottaMaterial roughness={0.33} />
      </mesh>
      <mesh geometry={g.leftArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.rightArm}>
        <TerracottaMaterial />
      </mesh>
      {/* Front & back feet */}
      <mesh position={[0.06, -1.11, 0.49]} scale={[0.85, 0.42, 1.5]}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <IvoryMaterial roughness={0.34} metalness={0.1} />
      </mesh>
      <mesh position={[-0.05, -1.11, -0.74]} scale={[0.8, 0.45, 1.35]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <IvoryMaterial roughness={0.34} metalness={0.1} />
      </mesh>
      {/* Waist sash & serene head */}
      <mesh position={[0, -0.4, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.11, 0.02, 12, 32]} />
        <IvoryMaterial metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.62, -0.02]} scale={[0.92, 1.1, 0.98]}>
        <sphereGeometry args={[0.1, 24, 24]} />
        <IvoryMaterial metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.74, -0.05]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <TerracottaMaterial roughness={0.35} />
      </mesh>
      {/* Overhead anjali hands */}
      <mesh position={[0, 1.16, -0.03]} scale={[0.7, 1.3, 0.6]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  );
}

function BakasanaFigure() {
  const g = useStrictDisposedGeometries(() => ({
    leftArm: createTubeGeometry(
      [
        [-0.22, -1.1, 0.2],
        [-0.23, -0.84, 0.14],
        [-0.2, -0.58, 0.12],
      ],
      0.052,
      32,
      14
    ),
    rightArm: createTubeGeometry(
      [
        [0.22, -1.1, 0.2],
        [0.23, -0.84, 0.14],
        [0.2, -0.58, 0.12],
      ],
      0.052,
      32,
      14
    ),
    torso: createTubeGeometry(
      [
        [0, -0.36, -0.32],
        [0, -0.32, -0.12],
        [0, -0.38, 0.08],
        [0, -0.52, 0.24],
      ],
      0.105,
      32,
      14
    ),
    leftLeg: createTubeGeometry(
      [
        [-0.1, -0.36, -0.34],
        [-0.24, -0.44, -0.08],
        [-0.21, -0.62, 0.1],
        [-0.12, -0.54, -0.26],
        [-0.06, -0.42, -0.48],
      ],
      0.056,
      32,
      14
    ),
    rightLeg: createTubeGeometry(
      [
        [0.1, -0.36, -0.34],
        [0.24, -0.44, -0.08],
        [0.21, -0.62, 0.1],
        [0.12, -0.54, -0.26],
        [0.06, -0.42, -0.48],
      ],
      0.056,
      32,
      14
    ),
  }));

  if (!g) return null;

  return (
    <group rotation={[0, -Math.PI / 3.8, 0]}>
      <mesh geometry={g.leftArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.rightArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.torso}>
        <TerracottaMaterial roughness={0.33} />
      </mesh>
      <mesh geometry={g.leftLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.rightLeg}>
        <TerracottaMaterial />
      </mesh>
      {/* Planted palms */}
      <mesh position={[-0.22, -1.11, 0.22]} scale={[0.9, 0.35, 1.2]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <IvoryMaterial metalness={0.1} />
      </mesh>
      <mesh position={[0.22, -1.11, 0.22]} scale={[0.9, 0.35, 1.2]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <IvoryMaterial metalness={0.1} />
      </mesh>
      {/* Tucked feet */}
      <mesh position={[-0.05, -0.41, -0.51]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <IvoryMaterial metalness={0.1} />
      </mesh>
      <mesh position={[0.05, -0.41, -0.51]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <IvoryMaterial metalness={0.1} />
      </mesh>
      {/* Forward Drishti head */}
      <mesh position={[0, -0.54, 0.42]} scale={[0.94, 1.05, 0.98]}>
        <sphereGeometry args={[0.102, 22, 22]} />
        <IvoryMaterial metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.44, 0.36]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <IndigoMaterial metalness={0.18} />
      </mesh>
    </group>
  );
}

function SeatedHeartFigure() {
  const g = useStrictDisposedGeometries(() => ({
    frontLeg: createTubeGeometry(
      [
        [0.06, -1.04, 0.04],
        [0.36, -1.06, 0.22],
        [0.24, -1.06, 0.44],
        [-0.02, -1.05, 0.34],
      ],
      0.062,
      32,
      14
    ),
    backLeg: createTubeGeometry(
      [
        [-0.08, -1.04, -0.02],
        [-0.42, -1.02, -0.18],
        [-0.52, -0.76, -0.34],
        [-0.46, -0.42, -0.36],
      ],
      0.06,
      32,
      14
    ),
    torso: createTubeGeometry(
      [
        [0, -1.02, 0],
        [0.04, -0.74, 0.02],
        [0.06, -0.44, 0.04],
        [0.02, -0.2, 0.02],
      ],
      0.095,
      32,
      14
    ),
    hookArm: createTubeGeometry(
      [
        [-0.12, -0.24, 0.0],
        [-0.28, -0.18, -0.14],
        [-0.4, -0.28, -0.28],
        [-0.44, -0.4, -0.35],
      ],
      0.044,
      32,
      14
    ),
    openArm: createTubeGeometry(
      [
        [0.12, -0.24, 0.04],
        [0.28, -0.44, 0.22],
        [0.34, -0.74, 0.32],
        [0.3, -1.04, 0.28],
      ],
      0.044,
      32,
      14
    ),
  }));

  if (!g) return null;

  return (
    <group rotation={[0, -Math.PI / 5, 0]}>
      <mesh geometry={g.frontLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.backLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.torso}>
        <TerracottaMaterial roughness={0.33} />
      </mesh>
      <mesh geometry={g.hookArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.openArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh position={[0, -1.02, 0]} scale={[1.2, 0.78, 1.0]}>
        <sphereGeometry args={[0.12, 20, 20]} />
        <IvoryMaterial roughness={0.34} metalness={0.1} />
      </mesh>
      <mesh position={[-0.45, -0.41, -0.36]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[0.3, -1.06, 0.28]}>
        <sphereGeometry args={[0.044, 16, 16]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[0.01, 0.04, 0.02]} scale={[0.92, 1.1, 0.98]}>
        <sphereGeometry args={[0.102, 24, 24]} />
        <IvoryMaterial metalness={0.08} />
      </mesh>
      <mesh position={[0.01, 0.16, -0.02]}>
        <sphereGeometry args={[0.052, 16, 16]} />
        <TerracottaMaterial roughness={0.35} />
      </mesh>
    </group>
  );
}

function AnjaneyasanaBackbendFigure() {
  const g = useStrictDisposedGeometries(() => ({
    frontLeg: createTubeGeometry(
      [
        [0.05, -1.1, 0.5],
        [0.05, -0.78, 0.54],
        [0.04, -0.52, 0.44],
        [0.02, -0.54, 0.12],
      ],
      0.065,
      32,
      14
    ),
    kneelingLeg: createTubeGeometry(
      [
        [-0.04, -0.56, 0.06],
        [-0.04, -0.84, -0.18],
        [-0.04, -1.07, -0.22],
        [-0.04, -1.09, -0.62],
      ],
      0.062,
      32,
      14
    ),
    archedTorso: createTubeGeometry(
      [
        [0, -0.54, 0.08],
        [0, -0.24, 0.06],
        [0, 0.06, -0.04],
        [0, 0.3, -0.22],
      ],
      0.092,
      32,
      14
    ),
    leftArm: createTubeGeometry(
      [
        [-0.11, 0.28, -0.2],
        [-0.12, 0.58, -0.36],
        [-0.08, 0.84, -0.54],
        [-0.03, 1.0, -0.7],
      ],
      0.044,
      32,
      14
    ),
    rightArm: createTubeGeometry(
      [
        [0.11, 0.28, -0.2],
        [0.12, 0.58, -0.36],
        [0.08, 0.84, -0.54],
        [0.03, 1.0, -0.7],
      ],
      0.044,
      32,
      14
    ),
  }));

  if (!g) return null;

  return (
    <group rotation={[0, -Math.PI / 3, 0]}>
      <mesh geometry={g.frontLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.kneelingLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.archedTorso}>
        <TerracottaMaterial roughness={0.33} />
      </mesh>
      <mesh geometry={g.leftArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.rightArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh position={[0, -0.5, 0.08]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
        <torusGeometry args={[0.11, 0.02, 12, 32]} />
        <IvoryMaterial metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.49, -0.32]} rotation={[-0.45, 0, 0]} scale={[0.92, 1.08, 0.98]}>
        <sphereGeometry args={[0.1, 24, 24]} />
        <IvoryMaterial metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.56, -0.44]}>
        <sphereGeometry args={[0.048, 16, 16]} />
        <TerracottaMaterial roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.02, -0.72]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  );
}

function SirsasanaFigure() {
  const g = useStrictDisposedGeometries(() => ({
    leftForearm: createTubeGeometry(
      [
        [-0.24, -1.1, 0.1],
        [-0.14, -1.1, -0.06],
        [0, -1.1, -0.14],
      ],
      0.044,
      32,
      14
    ),
    rightForearm: createTubeGeometry(
      [
        [0.24, -1.1, 0.1],
        [0.14, -1.1, -0.06],
        [0, -1.1, -0.14],
      ],
      0.044,
      32,
      14
    ),
    leftUpperArm: createTubeGeometry(
      [
        [-0.24, -1.08, 0.1],
        [-0.18, -0.84, 0.06],
        [-0.13, -0.62, 0.02],
      ],
      0.048,
      32,
      14
    ),
    rightUpperArm: createTubeGeometry(
      [
        [0.24, -1.08, 0.1],
        [0.18, -0.84, 0.06],
        [0.13, -0.62, 0.02],
      ],
      0.048,
      32,
      14
    ),
    invertedTorso: createTubeGeometry(
      [
        [0, -0.66, 0],
        [0, -0.34, 0],
        [0, 0.04, 0],
      ],
      0.095,
      32,
      14
    ),
    leftLeg: createTubeGeometry(
      [
        [-0.07, 0.06, 0],
        [-0.07, 0.48, 0],
        [-0.06, 0.9, 0],
        [-0.05, 1.18, 0],
      ],
      0.062,
      32,
      14
    ),
    rightLeg: createTubeGeometry(
      [
        [0.07, 0.06, 0],
        [0.07, 0.48, 0],
        [0.06, 0.9, 0],
        [0.05, 1.18, 0],
      ],
      0.062,
      32,
      14
    ),
  }));

  if (!g) return null;

  return (
    <group rotation={[0, -Math.PI / 6, 0]}>
      <mesh geometry={g.leftForearm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.rightForearm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.leftUpperArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.rightUpperArm}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.invertedTorso}>
        <TerracottaMaterial roughness={0.33} />
      </mesh>
      <mesh geometry={g.leftLeg}>
        <TerracottaMaterial />
      </mesh>
      <mesh geometry={g.rightLeg}>
        <TerracottaMaterial />
      </mesh>
      {/* Head cradled in clasped hands */}
      <mesh position={[0, -1.01, -0.02]} scale={[0.92, 1.05, 0.96]}>
        <sphereGeometry args={[0.105, 24, 24]} />
        <IvoryMaterial metalness={0.08} />
      </mesh>
      <mesh position={[0, -1.09, -0.14]}>
        <sphereGeometry args={[0.056, 16, 16]} />
        <IndigoMaterial />
      </mesh>
      {/* Waist band */}
      <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.115, 0.02, 12, 32]} />
        <IvoryMaterial metalness={0.1} />
      </mesh>
      {/* Extended feet skyward */}
      <mesh position={[-0.05, 1.22, 0.03]} scale={[0.75, 1.25, 0.85]}>
        <sphereGeometry args={[0.052, 16, 16]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[0.05, 1.22, 0.03]} scale={[0.75, 1.25, 0.85]}>
        <sphereGeometry args={[0.052, 16, 16]} />
        <IvoryMaterial roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  );
}

export function PostureSculptureSwitch({ activePose }: { activePose: PostureSculptureKey }) {
  switch (activePose) {
    case 'anjaneyasana-lunge':
      return <AnjaneyasanaLungeFigure />;
    case 'bakasana':
      return <BakasanaFigure />;
    case 'seated-heart':
      return <SeatedHeartFigure />;
    case 'anjaneyasana-backbend':
      return <AnjaneyasanaBackbendFigure />;
    case 'sirsasana':
      return <SirsasanaFigure />;
    case 'natarajasana':
    default:
      return <NatarajasanaFigure />;
  }
}
