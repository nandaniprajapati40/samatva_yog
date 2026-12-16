import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uProgress;
  uniform float uTime;
  uniform float uMediaAspectA;
  uniform float uMediaAspectB;
  uniform float uViewportAspect;
  uniform vec2 uMouse;
  uniform float uBreathZoom;

  varying vec2 vUv;

  vec2 coverUv(vec2 uv, float mediaAspect, float viewportAspect) {
    vec2 scale = vec2(1.0);
    if (viewportAspect > mediaAspect) {
      scale.y = mediaAspect / viewportAspect;
    } else {
      scale.x = viewportAspect / mediaAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    // Subtle camera breath zoom & 3D cursor parallax
    vec2 centered = (vUv - 0.5) / uBreathZoom + 0.5;
    vec2 parallax = uMouse * 0.022;
    vec2 baseUv = clamp(centered + parallax, 0.002, 0.998);

    // Liquid morph bell curve: 0.0 at rest (p=0 or p=1), peaks at p=0.5
    float transitionBell = 4.0 * uProgress * (1.0 - uProgress);
    float distFromCenter = length(vUv - (0.5 + uMouse * 0.15));
    float ripple = sin(distFromCenter * 18.0 - uTime * 3.4);
    float waveX = cos(vUv.y * 9.0 + uTime * 1.8) * 0.5;
    vec2 liquidOffset = normalize(vUv - 0.5 + vec2(0.0001)) * ripple * 0.032 * transitionBell
                      + vec2(waveX, ripple) * 0.016 * transitionBell;

    vec2 uvA = coverUv(clamp(baseUv + liquidOffset * uProgress, 0.002, 0.998), uMediaAspectA, uViewportAspect);
    vec2 uvB = coverUv(clamp(baseUv - liquidOffset * (1.0 - uProgress), 0.002, 0.998), uMediaAspectB, uViewportAspect);

    vec4 texA = texture2D(uTexA, uvA);
    vec4 texB = texture2D(uTexB, uvB);

    // Organic iris wipe blended with smooth crossfade
    float radialMask = smoothstep(
      uProgress * 1.35 - 0.25,
      uProgress * 1.35 + 0.08,
      distFromCenter + ripple * 0.06 * transitionBell
    );
    float mixFactor = clamp(mix(uProgress, 1.0 - radialMask, 0.55), 0.0, 1.0);
    vec4 color = mix(texA, texB, mixFactor);

    // Subtle warm terracotta/sunlight cursor illumination glow
    float cursorGlow = smoothstep(0.68, 0.0, length(vUv - (0.5 + uMouse * 0.55)));
    color.rgb += vec3(0.768, 0.467, 0.357) * cursorGlow * 0.065;

    gl_FragColor = color;
  }
`;

function loadCoverTexture(
  src: string,
  onLoaded: (tex: THREE.Texture, aspect: number) => void
) {
  const loader = new THREE.TextureLoader();
  let cancelled = false;
  let loaded: THREE.Texture | null = null;

  loader.load(src, (tex) => {
    if (cancelled) {
      tex.dispose();
      return;
    }
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    const img = tex.image as { width?: number; height?: number } | undefined;
    const aspect = img?.width && img?.height ? img.width / img.height : 0.75;
    loaded = tex;
    onLoaded(tex, aspect);
  });

  return () => {
    cancelled = true;
    loaded?.dispose();
  };
}

function LiquidMorphPlane({ src }: { src: string }) {
  const { viewport, pointer } = useThree();
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const [texPair, setTexPair] = useState<{
    texA: THREE.Texture | null;
    texB: THREE.Texture | null;
    aspectA: number;
    aspectB: number;
    activeSrc: string;
  }>({
    texA: null,
    texB: null,
    aspectA: 0.75,
    aspectB: 0.75,
    activeSrc: '',
  });

  const progressRef = useRef(1);
  const smoothMouseRef = useRef(new THREE.Vector2(0, 0));
  const textureCacheRef = useRef<Map<string, { tex: THREE.Texture; aspect: number }>>(new Map());

  useEffect(() => {
    let cancelLoad: (() => void) | undefined;

    const applyNextTexture = (nextTex: THREE.Texture, nextAspect: number) => {
      setTexPair((prev) => {
        if (!prev.texB) {
          progressRef.current = 1;
          return {
            texA: nextTex,
            texB: nextTex,
            aspectA: nextAspect,
            aspectB: nextAspect,
            activeSrc: src,
          };
        }
        if (prev.activeSrc === src) return prev;
        progressRef.current = 0;
        return {
          texA: prev.texB,
          texB: nextTex,
          aspectA: prev.aspectB,
          aspectB: nextAspect,
          activeSrc: src,
        };
      });
    };

    const cached = textureCacheRef.current.get(src);
    if (cached) {
      applyNextTexture(cached.tex, cached.aspect);
    } else {
      cancelLoad = loadCoverTexture(src, (tex, aspect) => {
        textureCacheRef.current.set(src, { tex, aspect });
        applyNextTexture(tex, aspect);
      });
    }

    return () => {
      cancelLoad?.();
    };
  }, [src]);

  useEffect(() => {
    const cache = textureCacheRef.current;
    return () => {
      cache.forEach(({ tex }) => tex.dispose());
      cache.clear();
    };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTexA: { value: null as THREE.Texture | null },
      uTexB: { value: null as THREE.Texture | null },
      uProgress: { value: 1 },
      uTime: { value: 0 },
      uMediaAspectA: { value: 0.75 },
      uMediaAspectB: { value: 0.75 },
      uViewportAspect: { value: 1.6 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uBreathZoom: { value: 1.04 },
    }),
    []
  );

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat || !texPair.texA || !texPair.texB) return;

    const dt = Math.min(delta, 0.08);
    if (progressRef.current < 1) {
      progressRef.current = Math.min(1, progressRef.current + dt * 0.85);
    }

    // Smoothly ease uProgress with cubic-out feel
    const p = progressRef.current;
    const easedP = 1 - Math.pow(1 - p, 2.4);

    smoothMouseRef.current.x = THREE.MathUtils.lerp(
      smoothMouseRef.current.x,
      pointer.x * 0.5,
      dt * 3.5
    );
    smoothMouseRef.current.y = THREE.MathUtils.lerp(
      smoothMouseRef.current.y,
      pointer.y * 0.5,
      dt * 3.5
    );

    const t = state.clock.getElapsedTime();
    const breathZoom = 1.035 + Math.sin(t * ((Math.PI * 2) / 11)) * 0.025;

    mat.uniforms.uTexA.value = texPair.texA;
    mat.uniforms.uTexB.value = texPair.texB;
    mat.uniforms.uMediaAspectA.value = texPair.aspectA;
    mat.uniforms.uMediaAspectB.value = texPair.aspectB;
    mat.uniforms.uViewportAspect.value = viewport.width / Math.max(viewport.height, 0.001);
    mat.uniforms.uProgress.value = easedP;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uMouse.value.copy(smoothMouseRef.current);
    mat.uniforms.uBreathZoom.value = breathZoom;
  });

  if (!texPair.texA || !texPair.texB) return null;

  return (
    <mesh scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function LiquidMorphBackdropWebGL({
  src,
  onContextLost,
}: {
  src: string;
  onContextLost?: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 1], fov: 45 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (e: Event) => {
          e.preventDefault();
          onContextLost?.();
        };
        canvas.addEventListener('webglcontextlost', handleLost, false);
      }}
      className="h-full w-full"
    >
      <LiquidMorphPlane src={src} />
    </Canvas>
  );
}
