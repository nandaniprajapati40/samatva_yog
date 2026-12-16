# 3D Animated Background Video Stage — Design

Date: 2026-12-16
Status: Proposed (awaiting user approval)
Scope: Project — Hero 3D video backdrop (`HeroSection`, `HeroBackground3D`, `HeroBackground3DWebGL`), video-backed `CinematicMediaBackdrop` instances (`ProgrammesSection`, `ContactCtaSection`), and `ContactCtaSection` card framing

## Intent & Why

Currently, background videos across the site feel either hidden or flat:
- In `HeroSection`, `HeroBackground3D` starts paused on a still photo (`isBackgroundAwakened = false`) until the visitor hovers or touches the hero, and even when awakened, `HeroBackground3DWebGL` shows a single gently curved `meshBasicMaterial` plane behind heavy dark scrims so the video barely reads as 3D.
- In `ProgrammesSection` (Video Cinema) and `ContactCtaSection`, `CinematicMediaBackdrop` renders `videoSrc` as a flat 2D `<video>` element with CSS/scroll parallax and heavy `backdrop-blur` scrims rather than WebGL 3D.

The goal is an unmistakably **3D animated view** for every background video on the site: the background video should be visibly alive in 3D space as soon as the section is in view (when motion is enabled), with continuous 3D depth motion, perspective, and layered geometry rather than a flat dimmed video.

## Goals, Non-Goals & Anti-Goals

- **Goals:**
  - **Hero 3D Animated Video Stage (`HeroSection`, `HeroBackground3D`, `HeroBackground3DWebGL`):**
    - Auto-awakens on mount when `!isMotionPaused` so the 3D animated background video plays immediately on load without waiting for hover/touch; explicit pointer/touch gestures still retry `play()` if browser autoplay policy deferred playback, and pointer/touch movement drives live 3D camera & mesh parallax.
    - Replaces the subtle single plane with an unmistakably 3D animated composition:
      1. A deeply curved panoramic 3D backdrop arc (`PlaneGeometry` bent smoothly in cylindrical/concave Z-depth with animated wave undulation) showing the active chapter's cover-fitted `VideoTexture` (crossfading smoothly from the chapter's poster photo once `readyState >= 2` and `!paused`).
      2. Depth-layered floating 3D angled video accent panels / framing planes (at staggered Z-depths and subtle Y/X tilt, framed with warm terracotta/sage accents) that drift, breathe, and respond to pointer parallax so 3D perspective and parallax separation are obvious even before moving the mouse.
      3. Continuous ambient camera orbital breathing/drift combined with interactive pointer/touch parallax, rotating 3D prana torus rings, and warm `Sparkles` in foreground Z-depth.
    - Rebalances the directional Hero scrim so left-column editorial typography remains high-contrast while the right/center 3D animated video stage shines through clearly.
    - Chapter pills (`01`–`04`) and the 9.5s chapter timer synchronize both the Hero 3D background video/poster and the foreground `TiltCard3D` card.
  - **Video-Backed `CinematicMediaBackdrop` Upgrade (`CinematicMediaBackdrop.tsx` + new `VideoBackdrop3D.tsx` / `VideoBackdrop3DWebGL.tsx`):**
    - When `CinematicMediaBackdrop` receives `videoSrc` (used in `ProgrammesSection` Video Cinema and `ContactCtaSection`), render a lightweight 3D WebGL animated video stage (`VideoBackdrop3D`) behind the tonal readability scrims instead of a flat 2D `<video>`.
    - Image-only `CinematicMediaBackdrop` instances (`PhilosophySection`, `ThreePillarsSection`, `SattvicLivingSection`, `InstructorSection`) keep their existing lightweight Framer Motion photo parallax unchanged.
    - The 3D stage renders a continuously animated, curved/tilting 3D video plane with subtle layered accent rings/depth glow, gentle autonomous breathing/sway motion, and cursor parallax.
    - Uses `IntersectionObserver` visibility gating (defaulting to active if `IntersectionObserver` is unavailable) so off-screen lower sections pause video playback / WebGL animation when out of view and avoid competing for GPU resources on mobile.
  - **Accessibility, Resilience & Fallbacks:**
    - Strictly honors `MotionContext` (`isMotionPaused` / `prefers-reduced-motion`): when paused, WebGL canvases unmount, videos pause, and static/calm fallback layers render cleanly.
    - Uses `detectWebGLSupport()`, `WebGLErrorBoundary`, `Suspense`, and `webglcontextlost` listeners (matching `webglUtils.tsx` patterns) to fall back seamlessly to the HTML `<video>` / `<img>` layer if WebGL is unavailable or lost.
    - Non-blocking `pointer-events-none` / `touch-pan-y` so scrolling, buttons, and forms remain fully responsive on desktop and mobile.

- **Non-Goals:**
  - Converting image-only `CinematicMediaBackdrop` sections into WebGL 3D video stages.
  - Removing or replacing the foreground `TiltCard3D` video player in `HeroSection` or the `SpatialVideoCard` / `SpatialVideoStage` widgets in `ProgrammesSection`.
  - Importing external `.glb`/`.gltf` 3D models or adding new npm dependencies.

- **Anti-Goals:**
  - Washing out Hero or CTA text over bright video frames (readability scrims stay darker behind text columns and lighter over open 3D video space).
  - Showing black flashes while `<video>` buffers (gate `VideoTexture` opacity on `!paused && readyState >= 2`, crossfading over the chapter poster photo in Hero and over the dark `#191C2E` / `#1B1F32` surface in `VideoBackdrop3D`).
  - Blocking vertical touch scrolling or exhausting WebGL contexts across multiple sections.

## Constraints

- Existing stack only: React 18, TypeScript, Three.js (`three`), `@react-three/fiber`, `@react-three/drei`, Framer Motion, Tailwind CSS, and `MEDIA_ASSETS` in `src/data/samatvaData.ts`.
- All 3D WebGL canvases must use lazy loading (`React.lazy` + `Suspense`), `dpr={[1, 1.5]}`, and `detectWebGLSupport()` so existing and new Vitest (`jsdom`) tests run cleanly without real WebGL contexts.
- Reuse shared primitives from `src/components/three/media3DPrimitives.tsx` (`applyCoverTextureFit`, `useCoverImageTexture`, `useCoverVideoTexture`) and `src/components/three/webglUtils.tsx` (`detectWebGLSupport`, `WebGLErrorBoundary`).

## Approaches Considered

1. **Full 3D Animated Video Backdrops Across Hero & Video Sections (Selected):** Auto-awaken and upgrade `HeroBackground3DWebGL` into a multi-layered, continuously animated 3D video stage (panoramic curved screen + floating 3D angled video planes + continuous camera drift/parallax + prana rings/sparkles), and upgrade `videoSrc` usages of `CinematicMediaBackdrop` (`ProgrammesSection`, `ContactCtaSection`) to a visibility-gated WebGL 3D animated video stage (`VideoBackdrop3D` / `VideoBackdrop3DWebGL`) with clean 2D fallbacks. Chosen because it ensures every background video on the site delivers an immediate, unmistakably 3D animated view while keeping GPU load controlled via `IntersectionObserver` and existing fallback mechanisms.
2. **Hero-Only Deep 3D Animated Video Stage:** Upgrades only `HeroBackground3DWebGL`, leaving `ProgrammesSection` and `ContactCtaSection` on 2D Framer Motion `CinematicMediaBackdrop`. Lower GPU cost, but leaves lower-page background videos flat 2D.
3. **Hero Multi-Frame 3D Animated Video Arc / Carousel:** Arranges multiple chapter video plaques in a floating 3D carousel behind the Hero copy. Strong 3D card silhouette, but competes visually with the foreground `TiltCard3D` chapter player.

## Architecture & Component Design

### 1. Hero 3D Animated Video Stage
- **`src/components/sections/HeroSection.tsx`:**
  - Initialize `isBackgroundAwakened` from `!isMotionPaused` and keep it synced with `isMotionPaused` (so when motion is active, the background video stage awakens immediately on load; when motion is paused, it stays paused).
  - Keep pointer/touch listeners (`onPointerEnter`, `onPointerMove`, `onPointerDown`, `onTouchStart`, `onTouchMove`) updating `pointerRef` and bumping `playRetryKey` on explicit gesture (`pointerDown` / `touchStart` / chapter click) so browsers that block unmuted/initial autoplay still start playback on first interaction.
  - Tune the directional scrim (`bg-gradient-to-r from-[#191C2E]/88 via-[#191C2E]/45 to-[#191C2E]/15`) so left-column typography stays crisp while the center/right 3D animated video depth is clearly visible.
- **`src/components/three/HeroBackground3D.tsx`:**
  - Retains the baseline `<img>` + fallback `<video>` (`muted`, `loop`, `playsInline`, `preload="auto"`, `playbackRate = isSlowMo ? 0.65 : 1`) and `HeroBackground3DWebGL` lazy WebGL layer.
  - When `activeAwakened` is true and `!showWebGL`, displays the fallback `<video>` cleanly; when `showWebGL` is true, keeps the HTML `<video>` hidden (`opacity-0`) as the live media source for `THREE.VideoTexture`.
- **`src/components/three/HeroBackground3DWebGL.tsx`:**
  - **Main panoramic 3D curved video & photo surface:** Deeply curved concave arc geometry (stronger cylindrical wrap + smooth multi-frequency animated Z-wave ripple) with `VideoTexture` crossfading over `photoTexture` using `computeAwakenedVideoOpacityTarget(isAwakened, videoEl)`.
  - **Floating 3D angled video depth planes:** Two depth-layered, framed secondary 3D video planes (using the same `videoTexture` with slight UV zoom/crop or mirrored framing, subtle terracotta/sage border accents, and Z-offsets in front of the main backdrop) gently orbiting, tilting in 3D (`rotation.x` / `rotation.y` / `rotation.z`), and separating via parallax.
  - **Continuous animated 3D camera + stage motion:** Autonomous figure-8 / breathing camera drift combined with pointer/touch parallax (`camera.position` + `lookAt`), plus the rotating foreground 3D prana torus rings and warm `Sparkles`.

### 2. Visibility-Gated 3D Video Backdrop for `CinematicMediaBackdrop` & `ContactCtaSection`
- **`src/components/three/VideoBackdrop3D.tsx` & `src/components/three/VideoBackdrop3DWebGL.tsx`:**
  - Dedicated reusable 3D video backdrop component accepting `videoSrc`, `tone` (`'dark' | 'ivory' | 'warm'`), `playbackRate`, and optional `pointerRef` / container pointer tracking, with internal `IntersectionObserver` visibility gating (defaulting to visible when `IntersectionObserver` is unavailable).
  - **No extra poster `<img>` layer (design call):** Fades the cover-fitted `VideoTexture` smoothly in from `0` to `1` over the `#191C2E` dark sanctuary surface once `!paused && readyState >= 2`, rather than adding poster `<img>` tags to `ProgrammesSection` or `ContactCtaSection`. This keeps `CinematicMediaBackdrop`'s mutually exclusive `videoSrc` vs `imageSrc` contract and existing `ThreeFallbacks.test.tsx` image counts intact while `HeroBackground3D` retains its chapter photo-to-video crossfade.
  - Renders an HTML `<video>` (`muted`, `loop`, `playsInline`, `preload="metadata"`, `playbackRate`) that plays only when `!isMotionPaused && isVisible`.
  - When `!isMotionPaused && webglAvailable && !hasWebGLError && isVisible`, mounts lazy `VideoBackdrop3DWebGL` (`Canvas` with `dpr={[1, 1.5]}`, `webglcontextlost` handler, `WebGLErrorBoundary`) showing a continuously animated 3D curved/tilting video plane with subtle Z-wave undulation, a floating accent 3D ring, soft `Sparkles`, and gentle autonomous + pointer-driven 3D camera tilt.
- **`src/components/cinematic/CinematicMediaBackdrop.tsx`:**
  - Keep existing `imageSrc`-only Framer Motion behavior intact.
  - When `videoSrc` is provided, delegate media rendering to `VideoBackdrop3D`. For `tone="dark"` video backdrops, remove the heavy `backdrop-blur-[3px]` and lighten the dark scrim opacity so the 3D animated video view displays crisply and clearly instead of appearing blurred/dimmed.
- **`src/components/sections/ContactCtaSection.tsx`:**
  - Replace the heavy `bg-indigo-deep/85 backdrop-blur-md` wrapper around the CTA/form grid with a lighter, unblurred translucent frame (`bg-indigo-deep/30` or gradient contrast backing on the left text column without `backdrop-blur-md`) so the clear 3D animated background video shows directly behind the section while the right-hand enquiry form remains crisp inside its solid `bg-ivory` card.

### 3. Verification & Test Updates
- Update `src/components/three/HeroBackground3D.test.tsx` to verify auto-awakening on mount when motion is active, paused state when `MotionProvider` is paused, autoplay-rejection retry on `pointerDown`, chapter switching sync, and WebGL context-loss / error fallback.
- Add tests covering `VideoBackdrop3D` / `CinematicMediaBackdrop` with `videoSrc` (WebGL mount when supported, `IntersectionObserver` visibility gating, `MotionProvider` paused fallback, and `webglcontextlost` / error boundary fallback).
- Run full `npm test` and `npm run build` (`vite build` + TypeScript checks if configured) after implementation.

## What's Left to the Builder

- Exact mesh dimensions, segment counts, curvature coefficients, floating panel positions/rotations, and camera drift speeds to ensure smooth 60fps performance and balanced framing across desktop (`lg:`) and mobile viewports.
- Whether `VideoBackdrop3DWebGL` unmounts or pauses its `Canvas` frameloop when `isVisible` is false (prefer pausing or unmounting cleanly without leaking WebGL contexts, ensuring `dispose()` runs on unmount).
- Exact Tailwind scrim opacity tweaks on `HeroSection` and `CinematicMediaBackdrop` dark tone to balance 3D video visibility with WCAG contrast for foreground text.
