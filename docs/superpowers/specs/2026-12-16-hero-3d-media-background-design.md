# Hero Section Touch-Activated 3D Image & Video Background — Design

Date: 2026-12-16
Status: Proposed (awaiting user approval)
Scope: Small change — Hero section (`src/components/sections/HeroSection.tsx`) + dedicated 3D backdrop module

## Intent & Why
Replace the flat `#191C2E` solid Hero background with a full-bleed, trending 3D WebGL background stage powered by Samatva Yoga's real photography and slow-motion yoga videos. At rest, the active chapter's photo floats with calm 3D depth; as soon as the user touches, taps, or moves across the Hero screen, the active yoga video awakens full-screen in the 3D background and responds smoothly in 3D perspective to touch/pointer motion.

## Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Full-bleed 3D WebGL stage (`HeroBackground3D` / `HeroBackground3DWebGL`) behind Hero content.
  - Rest state displays the active chapter's photo (`posterSrc`) on a curved/depth-layered 3D plane with subtle 3D prana rings and warm `Sparkles`.
  - Touch / pointer interaction on the Hero section immediately awakens the active chapter's slow-motion video (`THREE.VideoTexture`) full-screen in 3D, with smooth camera parallax and gentle 3D wave/tilt depth following finger/mouse movement.
  - Chapter selector (`01`–`04`) updates both the 3D background media and the foreground card together.
  - Respects `MotionContext` (`isMotionPaused` / `prefers-reduced-motion`) and `detectWebGLSupport()` + `WebGLErrorBoundary` with a clean HTML/CSS fallback.
- **Non-Goals:** Altering lower homepage sections, removing the foreground `TiltCard3D` card, or importing external `.glb` 3D assets.
- **Anti-Goals:** Washout of Hero serif typography over bright video frames (prevented via a directional dark-indigo readability scrim stronger behind the left text column), or hijacking mobile vertical scroll (`touch-action` / non-blocking container listeners).

## Constraints
- Built on the existing stack (`react`, `three`, `@react-three/fiber`, `@react-three/drei`, `framer-motion`, `tailwindcss`) and `MEDIA_ASSETS` in `src/data/samatvaData.ts`.
- Must keep existing Vitest (`jsdom`) suites green by gating WebGL behind `detectWebGLSupport()` and lazy-loading the Three.js canvas.

## Approaches Considered
1. **Interactive 3D WebGL Spatial Stage + Touch-Activated Fullscreen Video/Photo Depth Plane (Selected):** Curved/displaced 3D photo+video plane with `THREE.VideoTexture`, 3D prana rings, particle depth, and touch/pointer camera parallax. Gives genuine trending 3D website depth and works across desktop & mobile touch.
2. **Existing `LiquidMorphBackdrop` Shader Upgrade:** 2.5D GLSL ripple shader only; faster to wire, but lacks multi-layer 3D depth, floating 3D geometry, and camera parallax.
3. **CSS 3D `preserve-3d` Layers:** Lightweight, but visually flatter without WebGL shaders, curved meshes, or 3D particles.

## Design Summary
- **`src/components/three/HeroBackground3D.tsx` & `src/components/three/HeroBackground3DWebGL.tsx`:**
  - Reuses `WebGLErrorBoundary`, `detectWebGLSupport` (`webglUtils.tsx`) and `applyCoverTextureFit`, `useCoverImageTexture`, `useCoverVideoTexture` (`media3DPrimitives.tsx`).
  - Renders a full-bleed `<Canvas dpr={[1, 1.5]} ...>` with `pointer-events-none` so buttons, links, and scroll never get blocked.
  - `HeroSection` tracks pointer/touch interaction (`onPointerEnter`, `onPointerMove`, `onPointerDown`, `onTouchStart`, `onTouchMove`) on the section container, passing normalized `{ x, y }` pointer coordinates and `isAwakened` state plus an offscreen/inline muted looping `<video>` element to `HeroBackground3D`.
  - Inside WebGL: a subdivided curved `PlaneGeometry` displays the cover-fitted photo texture and crossfades/awakens to the cover-fitted `VideoTexture` on interaction, gently undulating in Z-depth and tilting with pointer/touch parallax alongside subtle rotating 3D prana rings and `Sparkles`.
  - Fallback (when `isMotionPaused` or WebGL unavailable/lost) renders a crisp cover-fitted `<img>` (and slow-mo `<video>` when awakened & unpaused).
- **`src/components/sections/HeroSection.tsx`:**
  - Integrates `HeroBackground3D` as the full-bleed layer inside `<section>` with a directional dark-indigo readability gradient (`from-[#191C2E]/88 via-[#191C2E]/60 to-[#191C2E]/30`).
- **Verification:** Add component/interaction tests verifying initial photo render, touch/pointer activation of the background video stage, chapter synchronization, and `MotionProvider` paused fallback, plus `npm test` and `npm run build`.
