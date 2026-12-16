import { useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type MediaAlignY = 'center' | 'top';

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

/**
 * Advances video opacity blend toward targetOpacity, snapping immediately to 0
 * when targetOpacity <= 0 so unready or paused video frames never flash black.
 */
export function stepVideoOpacityBlend(
  currentBlend: number,
  targetOpacity: number,
  speed: number,
  dt: number
): number {
  if (targetOpacity <= 0) {
    return 0;
  }
  return THREE.MathUtils.lerp(currentBlend, targetOpacity, Math.min(1, dt * speed));
}

/**
 * Returns the shortest signed angular delta in [-PI, PI] for smooth orbital rotation.
 */
export function shortestAngleDiff(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Adjusts texture repeat/offset so an image or video fits a 3D surface like CSS `object-cover`.
 */
export function applyCoverTextureFit(
  texture: THREE.Texture,
  mediaWidth: number,
  mediaHeight: number,
  frameWidth: number,
  frameHeight: number,
  alignY: MediaAlignY = 'center'
) {
  if (!mediaWidth || !mediaHeight || !frameWidth || !frameHeight) return;

  const mediaAspect = mediaWidth / mediaHeight;
  const frameAspect = frameWidth / frameHeight;

  let repeatX = 1;
  let repeatY = 1;
  let offsetX = 0;
  let offsetY = 0;

  if (mediaAspect > frameAspect) {
    repeatX = frameAspect / mediaAspect;
    offsetX = (1 - repeatX) / 2;
  } else if (mediaAspect < frameAspect) {
    repeatY = mediaAspect / frameAspect;
    offsetY = alignY === 'top' ? 1 - repeatY : (1 - repeatY) / 2;
  }

  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.offset.set(offsetX, offsetY);
  texture.needsUpdate = true;
}

/**
 * Loads an image as an sRGB Three.js texture with cover UV fitting and clean disposal.
 */
export function useCoverImageTexture(
  src: string,
  frameWidth: number,
  frameHeight: number,
  alignY: MediaAlignY = 'center'
): THREE.Texture | null {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    let loadedTexture: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      src,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        const img = tex.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height) {
          applyCoverTextureFit(tex, img.width, img.height, frameWidth, frameHeight, alignY);
        }
        loadedTexture = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        if (active) setTexture(null);
      }
    );

    return () => {
      active = false;
      if (loadedTexture) {
        loadedTexture.dispose();
      }
    };
  }, [src, frameWidth, frameHeight, alignY]);

  return texture;
}

/**
 * Binds an HTMLVideoElement to an sRGB Three.js VideoTexture with cover UV fitting.
 */
export function useCoverVideoTexture(
  videoEl: HTMLVideoElement | null,
  frameWidth: number,
  frameHeight: number
): THREE.VideoTexture | null {
  const [texture, setTexture] = useState<THREE.VideoTexture | null>(null);

  useEffect(() => {
    if (!videoEl) {
      setTexture(null);
      return;
    }

    const vidTexture = new THREE.VideoTexture(videoEl);
    vidTexture.colorSpace = THREE.SRGBColorSpace;
    vidTexture.minFilter = THREE.LinearFilter;
    vidTexture.magFilter = THREE.LinearFilter;

    const syncDimensions = () => {
      if (videoEl.videoWidth && videoEl.videoHeight) {
        applyCoverTextureFit(
          vidTexture,
          videoEl.videoWidth,
          videoEl.videoHeight,
          frameWidth,
          frameHeight,
          'center'
        );
      }
      vidTexture.needsUpdate = true;
    };

    syncDimensions();
    videoEl.addEventListener('loadedmetadata', syncDimensions);
    videoEl.addEventListener('loadeddata', syncDimensions);
    setTexture(vidTexture);

    return () => {
      videoEl.removeEventListener('loadedmetadata', syncDimensions);
      videoEl.removeEventListener('loadeddata', syncDimensions);
      vidTexture.dispose();
    };
  }, [videoEl, frameWidth, frameHeight]);

  useFrame(() => {
    if (texture && videoEl && videoEl.readyState >= 2 && !videoEl.paused) {
      texture.needsUpdate = true;
    }
  });

  return texture;
}

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

/**
 * Creates a rounded-rectangle ShapeGeometry with normalized [0, 1] UVs so textures fit cleanly.
 */
export function createRoundedCardGeometry(width: number, height: number, radius: number) {
  const shape = createRoundedRectShape(width, height, radius);
  const geometry = new THREE.ShapeGeometry(shape, 16);
  const pos = geometry.attributes.position;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = (x + width / 2) / width;
    uvs[i * 2 + 1] = (y + height / 2) / height;
  }

  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geometry;
}

function createBeveledFrameGeometry(width: number, height: number, radius: number, depth: number) {
  const shape = createRoundedRectShape(width, height, radius);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
  geometry.center();
  return geometry;
}

export interface FramedMediaPlaqueProps {
  width: number;
  height: number;
  radius?: number;
  depth?: number;
  texture: THREE.Texture | null;
  accentColor?: string;
  backingColor?: string;
  isActive?: boolean;
  onClick?: () => void;
  onPointerOver?: () => void;
  onPointerOut?: () => void;
}

/**
 * Reusable beveled 3D gallery plaque displaying a real photo or live video texture on both sides.
 */
export function FramedMediaPlaque({
  width,
  height,
  radius = 0.14,
  depth = 0.07,
  texture,
  accentColor = '#C4775B',
  backingColor = '#F5F0E7',
  isActive = false,
  onClick,
  onPointerOver,
  onPointerOut,
}: FramedMediaPlaqueProps) {
  const geometries = useMemo(() => {
    const plaque = createBeveledFrameGeometry(width + 0.14, height + 0.14, radius + 0.04, depth);
    const rim = createBeveledFrameGeometry(
      width + 0.2,
      height + 0.2,
      radius + 0.06,
      depth * 0.55
    );
    const surface = createRoundedCardGeometry(width, height, radius);
    return { plaque, rim, surface };
  }, [width, height, radius, depth]);

  useEffect(() => {
    return () => {
      geometries.plaque.dispose();
      geometries.rim.dispose();
      geometries.surface.dispose();
    };
  }, [geometries]);

  const faceOffset = depth / 2 + 0.024;

  return (
    <group
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        if (!onPointerOver) return;
        e.stopPropagation();
        onPointerOver();
      }}
      onPointerOut={(e) => {
        if (!onPointerOut) return;
        e.stopPropagation();
        onPointerOut();
      }}
    >
      {/* Accent outer rim */}
      <mesh geometry={geometries.rim} position={[0, 0, -0.012]}>
        <meshStandardMaterial
          color={accentColor}
          roughness={0.34}
          metalness={isActive ? 0.35 : 0.2}
          emissive={isActive ? accentColor : '#000000'}
          emissiveIntensity={isActive ? 0.18 : 0}
        />
      </mesh>

      {/* Warm ivory / indigo beveled body */}
      <mesh geometry={geometries.plaque}>
        <meshStandardMaterial color={backingColor} roughness={0.42} metalness={0.12} />
      </mesh>

      {/* Front media face */}
      <mesh geometry={geometries.surface} position={[0, 0, faceOffset]}>
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#303653" roughness={0.6} />
        )}
      </mesh>

      {/* Back media face so orbiting 360° never shows a blank slab */}
      <mesh
        geometry={geometries.surface}
        position={[0, 0, -faceOffset]}
        rotation={[0, Math.PI, 0]}
      >
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#303653" roughness={0.6} />
        )}
      </mesh>
    </group>
  );
}
