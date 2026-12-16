# 3D Animated Background Video Stage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform all background video surfaces across the Samatva Yoga frontend (`HeroSection`, `ProgrammesSection` Video Cinema, and `ContactCtaSection`) into immediately visible, unmistakably 3D animated WebGL video stages with clean 2D/reduced-motion fallbacks.

**Architecture:** `HeroSection` auto-awakens `HeroBackground3D` on load whenever motion is enabled and deepens `HeroBackground3DWebGL` with a deeply curved panoramic video screen, layered floating 3D angled video panels, continuous autonomous camera drift, and lighter right-side scrims. Lower `videoSrc` sections (`ProgrammesSection`, `ContactCtaSection`) delegate through `CinematicMediaBackdrop` to a new visibility-gated `VideoBackdrop3D` / `VideoBackdrop3DWebGL` component with unblurred dark scrims and a translucent `ContactCtaSection` frame so the 3D animated video view reads sharply behind UI content.

**Architecture Diagram:**

```mermaid
graph TD
    subgraph "Hero 3D Animated Stage"
        HS[HeroSection] -->|isBackgroundAwakened = !isMotionPaused, pointerRef| HB[HeroBackground3D]
        HB -->|WebGL active| HBGL[HeroBackground3DWebGL: Curved Arc + Floating 3D Video Planes + Drift]
        HB -->|Paused / WebGL lost| HBFB[HTML img + video fallback]
    end

    subgraph "Lower Section Video Backdrops"
        PS[ProgrammesSection] -->|videoSrc, tone=dark| CMB[CinematicMediaBackdrop]
        CS[ContactCtaSection] -->|videoSrc, tone=dark| CMB
        CMB -->|videoSrc present| VB[VideoBackdrop3D: IntersectionObserver + MotionContext]
        CMB -->|imageSrc only| IMG[Existing Framer Motion Photo Layer]
        VB -->|Visible & WebGL active| VBGL[VideoBackdrop3DWebGL: Tilting Curved Video + Ring + Sparkles]
        VB -->|Out of view / Paused / Fallback| VBFB[HTML video fallback]
    end
```

**Tech Stack:** React 18, TypeScript, Three.js (`three`), `@react-three/fiber`, `@react-three/drei`, Framer Motion, Tailwind CSS, Vitest + React Testing Library (`jsdom`)

**Spec:** [2026-12-16-3d-animated-background-video-design.md](file:///home/hp-elitebook/webworld/Samtva/frontend/docs/superpowers/specs/2026-12-16-3d-animated-background-video-design.md)

## Global Constraints

- Existing stack only: React 18, TypeScript, `three`, `@react-three/fiber`, `@react-three/drei`, `framer-motion`, `tailwindcss`, and `MEDIA_ASSETS` in [samatvaData.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/data/samatvaData.ts) — no new npm dependencies or external `.glb`/`.gltf` assets.
- All 3D WebGL canvases must use `React.lazy` + `Suspense`, `dpr={[1, 1.5]}`, `detectWebGLSupport()`, `WebGLErrorBoundary`, and `webglcontextlost` handling (reusing [webglUtils.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/webglUtils.tsx) and [media3DPrimitives.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/media3DPrimitives.tsx)).
- Strictly honor `MotionContext` (`isMotionPaused` / `prefers-reduced-motion`): when paused, WebGL canvases unmount, `<video>` elements pause, and fallback layers render safely.
- Gate `VideoTexture` opacity on `!paused && readyState >= 2` (crossfading over the chapter poster photo in Hero and over the `#191C2E` dark surface in `VideoBackdrop3D`, with no extra poster `<img>` tags added to `ProgrammesSection` or `ContactCtaSection`).
- Keep `pointer-events-none` and `touch-pan-y` non-blocking so scrolling, buttons, and forms remain fully interactive.

## Review Focus

- `IntersectionObserver` is stubbed as a no-op in [setup.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/test/setup.ts) (or unavailable in older browsers) and never fires its callback -> `VideoBackdrop3D` must default `isVisible` to `true` and only pause when `IntersectionObserver` explicitly reports `isIntersecting === false`.
- Browser autoplay policy rejects `video.play()` on mount -> `HeroSection` and `VideoBackdrop3D` must catch rejected promises silently, keep `VideoTexture` opacity at `0` while `videoEl.paused === true`, and retry `play()` on user pointer/touch gestures (`pointerDown` / `touchStart`).
- Switching `videoSrc` across chapters (`HeroSection` `01`–`04` or `ProgrammesSection` card clicks) -> components must re-sync `playbackRate`, rebind `useCoverVideoTexture`, dispose old textures, and wait for `readyState >= 2` before fading in.
- WebGL context loss (`webglcontextlost`) or `Canvas` render throw -> `WebGLErrorBoundary` / `onContextLost` must unmount the `<Canvas>` and immediately display the HTML `<video>` fallback rather than a blank `#191C2E` surface.
- Dynamic `isMotionPaused` toggle (`false` <-> `true`) -> `HeroSection` and `VideoBackdrop3D` must sync `data-awakened`, pause/resume `<video>` playback, and mount/unmount the WebGL `<Canvas>` cleanly without stale state.

---

### Task 1: Auto-Awaken & Deepen Hero 3D Animated Video Stage

**Files:**
- Modify: [HeroBackground3DWebGL.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroBackground3DWebGL.tsx)
- Modify: [HeroBackground3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroBackground3D.tsx)
- Modify: [HeroSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/HeroSection.tsx)
- Test: [HeroBackground3D.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroBackground3D.test.tsx)

**Interfaces:**
- Consumes: `useCoverImageTexture`, `useCoverVideoTexture`, `applyCoverTextureFit` from [media3DPrimitives.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/media3DPrimitives.tsx); `WebGLErrorBoundary`, `detectWebGLSupport` from [webglUtils.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/webglUtils.tsx).
- Produces:
  - `computeHeroStageMotion(time: number, pointer: { x: number; y: number }, blend: number): { cameraX: number; cameraY: number; cameraZ: number; stageRotX: number; stageRotY: number; panelLeftZ: number; panelRightZ: number }` exported from [HeroBackground3DWebGL.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroBackground3DWebGL.tsx).
  - Updated `HeroBackground3D` & `HeroSection` auto-awakening when `!isMotionPaused`, lighter Hero right-side scrim, and multi-layered 3D animated video stage.

- [ ] **Step 1: Write failing unit and integration tests for auto-awakened 3D Hero motion**

Update [HeroBackground3D.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroBackground3D.test.tsx) to test `computeHeroStageMotion` autonomous drift at zero pointer, auto-awakening on `HeroSection` mount when `!isMotionPaused`, explicit-gesture autoplay retry after mount rejection, chapter switching sync, and dynamic `MotionProvider` pause toggling (while preserving existing `HeroBackground3D` paused/awakened/WebGL-loss tests).

```ts
import { computeAwakenedVideoOpacityTarget, computeHeroStageMotion } from './HeroBackground3DWebGL';

it('computes continuous autonomous 3D camera and floating panel motion even at neutral pointer', () => {
  const t0 = computeHeroStageMotion(0, { x: 0, y: 0 }, 1);
  const t1 = computeHeroStageMotion(1.8, { x: 0, y: 0 }, 1);
  expect(t0.cameraX).not.toBeCloseTo(t1.cameraX, 3);
  expect(t0.stageRotY).not.toBeCloseTo(t1.stageRotY, 3);
  expect(t0.panelRightZ).not.toBeCloseTo(t1.panelRightZ, 3);
});

it('auto-awakens HeroSection 3D background video on mount when motion is active and retries on gesture', async () => {
  // Renders HeroSection under MotionProvider initialPaused={false}
  // Expects data-awakened === "true" immediately on mount
  // Expects directional scrim classes: from-[#191C2E]/85 via-[#191C2E]/40 to-[#191C2E]/10
  // Verifies touchStart/pointerDown still retries play() when video remains paused, and chapter click updates all videos
});
```

- [ ] **Step 2: Run the Hero background tests to verify they fail**

Run: `npx vitest run src/components/three/HeroBackground3D.test.tsx`
Expected: FAIL (`computeHeroStageMotion` is not exported, and `HeroSection` starts with `data-awakened="false"` instead of `"true"`).

- [ ] **Step 3: Implement `computeHeroStageMotion` and the multi-layered 3D animated video stage in `HeroBackground3DWebGL.tsx`**

In [HeroBackground3DWebGL.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroBackground3DWebGL.tsx):
1. Export `computeHeroStageMotion(time, pointer, blend)` returning smooth figure-8 autonomous camera drift (`Math.sin(time * 0.42)`, `Math.cos(time * 0.34)`) blended with clamped pointer parallax, autonomous + pointer stage rotation (`stageRotX`, `stageRotY`), and staggered floating panel Z offsets (`panelLeftZ`, `panelRightZ`).
2. Deepen the main `PlaneGeometry` curvature (`concaveCurve = (normX * normX * 0.34 + normY * normY * 0.18)`) with multi-frequency Z-wave undulation so the backdrop arc wraps visibly in 3D space.
3. Add two depth-layered floating 3D angled video accent planes (`position={[1.95, 0.25, panelRightZ]}` and `position={[-1.95, -0.35, panelLeftZ]}`) sharing `videoTexture` (faded with `blend * 0.85` / `blend * 0.55` and framed by thin `#C4775B` / `#A9B4A0` border rims) that tilt and breathe continuously in 3D alongside the existing prana torus rings and `Sparkles`.
4. Drive `camera.position`, `camera.lookAt`, `groupRef.current.rotation`, and floating panel transforms in `useFrame` from `computeHeroStageMotion(...)`.

- [ ] **Step 4: Auto-awaken `HeroSection` on mount, preserve autoplay retry, and lighten the Hero scrim**

In [HeroSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/HeroSection.tsx):
1. Initialize `const [isBackgroundAwakened, setIsBackgroundAwakened] = useState(!isMotionPaused);` and add a `useEffect` syncing `setIsBackgroundAwakened(!isMotionPaused)` whenever `isMotionPaused` changes.
2. In [HeroBackground3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroBackground3D.tsx), keep the `play()` retry logic so when `playRetryKey` increments on `pointerDown` / `touchStart` / chapter click, `videoEl.play()` is invoked whenever `videoEl.paused` is still true (even if `activeAwakened` was already `true` from mount).
3. Update the directional scrim in [HeroSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/HeroSection.tsx#L189-L196) to `bg-gradient-to-r from-[#191C2E]/85 via-[#191C2E]/40 to-[#191C2E]/10` so left-column copy remains crisp while the 3D animated video stage shines on the right/center.

- [ ] **Step 5: Run Hero tests and existing fallback tests to verify they pass**

Run: `npx vitest run src/components/three/HeroBackground3D.test.tsx src/components/three/ThreeFallbacks.test.tsx`
Expected: PASS (all assertions green, including `ThreeFallbacks.test.tsx` `HeroSection` paused check).

- [ ] **Step 6: Commit Task 1**

```bash
git add src/components/three/HeroBackground3DWebGL.tsx src/components/three/HeroBackground3D.tsx src/components/sections/HeroSection.tsx src/components/three/HeroBackground3D.test.tsx
git commit -m "feat: auto-awaken and deepen Hero 3D animated video background"
```

---

### Task 2: Build Visibility-Gated `VideoBackdrop3D` & `VideoBackdrop3DWebGL`

**Files:**
- Create: [VideoBackdrop3DWebGL.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/VideoBackdrop3DWebGL.tsx)
- Create: [VideoBackdrop3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/VideoBackdrop3D.tsx)
- Test: [VideoBackdrop3D.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/VideoBackdrop3D.test.tsx)

**Interfaces:**
- Consumes: `useCoverVideoTexture`, `applyCoverTextureFit` from [media3DPrimitives.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/media3DPrimitives.tsx); `WebGLErrorBoundary`, `detectWebGLSupport` from [webglUtils.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/webglUtils.tsx); `computeAwakenedVideoOpacityTarget` from [HeroBackground3DWebGL.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroBackground3DWebGL.tsx); `useMotionPreferences` from [MotionContext.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/context/MotionContext.tsx).
- Produces:
  - `export interface VideoBackdrop3DProps { videoSrc: string; playbackRate?: number; pointerRef?: MutableRefObject<{ x: number; y: number }>; className?: string }`
  - `export function VideoBackdrop3D(props: VideoBackdrop3DProps): JSX.Element`
  - `export default function VideoBackdrop3DWebGL(props: { videoEl: HTMLVideoElement | null; pointerRef?: MutableRefObject<{ x: number; y: number }>; onContextLost?: () => void }): JSX.Element`

- [ ] **Step 1: Write failing tests for `VideoBackdrop3D`**

Create [VideoBackdrop3D.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/VideoBackdrop3D.test.tsx) covering:
1. Default visibility (`isVisible` starts `true` even when `IntersectionObserver` is a no-op stub), configures `playbackRate`, plays `<video>` when motion is active, and renders zero `<img>` tags.
2. `IntersectionObserver` gating: when `IntersectionObserver` reports `isIntersecting: false`, pauses `<video>` playback and unmounts the WebGL `<Canvas>`; when `isIntersecting: true`, resumes playback and mounts WebGL.
3. `MotionProvider` paused (`initialPaused`) pauses `<video>` playback and omits WebGL `<Canvas>`.
4. `webglcontextlost` and `WebGLErrorBoundary` errors unmount the WebGL `<Canvas>` and show the HTML `<video>` fallback (`opacity-100`).
5. Switching `videoSrc` updates `<video src>` and retries `play()` cleanly without unhandled rejections if `play()` rejects.

- [ ] **Step 2: Run the new test file to verify it fails**

Run: `npx vitest run src/components/three/VideoBackdrop3D.test.tsx`
Expected: FAIL (cannot resolve `./VideoBackdrop3D`).

- [ ] **Step 3: Implement `VideoBackdrop3DWebGL.tsx`**

Create [VideoBackdrop3DWebGL.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/VideoBackdrop3DWebGL.tsx):
1. `<Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.4], fov: 44 }} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}>` with `webglcontextlost` listener (`e.preventDefault(); onContextLost?.()`).
2. Inside `VideoBackdropStage`: subdivided curved `PlaneGeometry` (`24x16`) with `useCoverVideoTexture`, `applyCoverTextureFit`, opacity smoothly lerped to `computeAwakenedVideoOpacityTarget(true, videoEl)` over `#191C2E` dark backing so unready frames never flash black.
3. Continuous 3D animation in `useFrame`: gentle curved wave displacement, autonomous 3D tilt/breathing zoom (`rotation.x`, `rotation.y`) blended with `pointerRef` parallax if provided, plus a tilted foreground terracotta `torusGeometry` accent ring and subtle `Sparkles`, disposing geometry cleanly on unmount.

- [ ] **Step 4: Implement `VideoBackdrop3D.tsx`**

Create [VideoBackdrop3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/VideoBackdrop3D.tsx):
1. Track `isVisible` via `useState(true)` and attach `IntersectionObserver` (`threshold: 0.05`) to the container ref (updating `isVisible` from `entry.isIntersecting` when entries fire; safely cleaning up `observer.disconnect()`).
2. Render `<video ref={setVideoEl} key={videoSrc} src={videoSrc} muted loop playsInline preload="metadata" ... />` (no `<img>` poster). Set `playbackRate` (`0.65` default) and play only when `!isMotionPaused && isVisible`, catching autoplay rejections cleanly; also expose `data-testid="video-backdrop-3d"` and `data-visible={String(isVisible)}`.
3. When `!isMotionPaused && isVisible && webglAvailable && !hasWebGLError`, hide the `<video>` (`opacity-0`) and render `<WebGLErrorBoundary fallback={null} onError={() => setHasWebGLError(true)}><Suspense fallback={null}><VideoBackdrop3DWebGL ... /></Suspense></WebGLErrorBoundary>`; otherwise display the `<video>` fallback (`opacity-100` when `!isMotionPaused && isVisible`, `opacity-65` when paused).

- [ ] **Step 5: Run `VideoBackdrop3D.test.tsx` to verify it passes**

Run: `npx vitest run src/components/three/VideoBackdrop3D.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit Task 2**

```bash
git add src/components/three/VideoBackdrop3DWebGL.tsx src/components/three/VideoBackdrop3D.tsx src/components/three/VideoBackdrop3D.test.tsx
git commit -m "feat: add visibility-gated VideoBackdrop3D WebGL stage"
```

---

### Task 3: Wire `VideoBackdrop3D` into `CinematicMediaBackdrop` and Clear `ContactCtaSection` Wrapper

**Files:**
- Modify: [CinematicMediaBackdrop.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/cinematic/CinematicMediaBackdrop.tsx)
- Modify: [ContactCtaSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/ContactCtaSection.tsx)
- Test: [CinematicMedia.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/cinematic/CinematicMedia.test.tsx)

**Interfaces:**
- Consumes: `VideoBackdrop3D` from [VideoBackdrop3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/VideoBackdrop3D.tsx).
- Produces: Upgraded `CinematicMediaBackdrop` (`videoSrc` delegates to `VideoBackdrop3D` with unblurred clear `tone="dark"` scrim) and open/clear `ContactCtaSection` wrapper.

- [ ] **Step 1: Write failing tests in `CinematicMedia.test.tsx`**

Add tests to [CinematicMedia.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/cinematic/CinematicMedia.test.tsx) verifying:
1. Rendering `CinematicMediaBackdrop` with `videoSrc` and `tone="dark"` mounts `[data-testid="video-backdrop-3d"]`, passes `playbackRate`, and renders **no** `backdrop-blur-[3px]` scrim class so the 3D video displays clearly.
2. Rendering `CinematicMediaBackdrop` with `imageSrc` only does not mount `[data-testid="video-backdrop-3d"]` and keeps its photo scrim unchanged.
3. Rendering `ContactCtaSection` inside `MemoryRouter` + `MotionProvider` shows the 3D video backdrop (`[data-testid="video-backdrop-3d"]`) and omits `bg-indigo-deep/85` and `backdrop-blur-md` on the outer grid wrapper while keeping the enquiry form inside `bg-ivory`.

- [ ] **Step 2: Run `CinematicMedia.test.tsx` to verify the new tests fail**

Run: `npx vitest run src/components/cinematic/CinematicMedia.test.tsx`
Expected: FAIL (`video-backdrop-3d` not found, `backdrop-blur-[3px]` / `bg-indigo-deep/85` still present).

- [ ] **Step 3: Update `CinematicMediaBackdrop.tsx`**

In [CinematicMediaBackdrop.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/cinematic/CinematicMediaBackdrop.tsx):
1. Bridge `cursorX` / `cursorY` from `useCursorDepth(1)` into a `pointerRef = useRef({ x: 0, y: 0 })` (subscribed via `.on('change', ...)` inside `useEffect` when `videoSrc` is provided) so `VideoBackdrop3D` gets live cursor parallax without extra DOM listeners.
2. When `videoSrc` is provided, render `<VideoBackdrop3D videoSrc={videoSrc} playbackRate={playbackRate} pointerRef={pointerRef} />` inside the backdrop container; keep `imageSrc` rendering inside the Framer Motion `motion.div` unchanged.
3. When `videoSrc` is present and `tone === 'dark'`, replace `bg-[#1E2236]/80 backdrop-blur-[3px]` with an unblurred lighter tint (`bg-[#1E2236]/35`) and softer radial scrim (`rgba(24, 27, 44, 0.58)` edge) so the 3D animated video remains crisp and clear.

- [ ] **Step 4: Open up `ContactCtaSection.tsx` wrapper for clear 3D video visibility**

In [ContactCtaSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/ContactCtaSection.tsx#L36-L49):
1. Change the outer rounded container class from `bg-indigo-deep/85 backdrop-blur-md` to `bg-indigo-deep/30` (removing `backdrop-blur-md` and heavy opacity) so the clear 3D animated background video is visible across the section.
2. Add a subtle left-column readability backing (`rounded-2xl bg-[#191C2E]/45 p-5 sm:p-6` or gradient scrim behind the left copy block) so the ivory serif heading, subtitle, and buttons stay high-contrast over bright video frames while the right-hand form remains inside `bg-ivory`.

- [ ] **Step 5: Run the full test suite and production build**

Run: `npm test && npm run build`
Expected:
- All Vitest suites pass (`HeroBackground3D.test.tsx`, `VideoBackdrop3D.test.tsx`, `CinematicMedia.test.tsx`, `ThreeFallbacks.test.tsx`, `BookingFlows.test.tsx`, `LayoutChrome.test.tsx`, `App.test.tsx`, `bookingRules.test.ts`, `timezone.test.ts`), including `ProgrammesSection` `13` `<img>` + `5` `<video>` assertions.
- `tsc && vite build` exits with code `0`.

- [ ] **Step 6: Commit Task 3**

```bash
git add src/components/cinematic/CinematicMediaBackdrop.tsx src/components/sections/ContactCtaSection.tsx src/components/cinematic/CinematicMedia.test.tsx
git commit -m "feat: upgrade CinematicMediaBackdrop and ContactCtaSection to clear 3D animated video"
```

---

## Self-Review Checklist

- **Spec coverage:**
  - Hero auto-awakening + explicit gesture retry + curved panoramic screen + floating 3D angled video planes + continuous drift + lighter Hero scrim -> **Task 1**.
  - Reusable visibility-gated `VideoBackdrop3D` / `VideoBackdrop3DWebGL` with `#191C2E` surface fade, `IntersectionObserver`, `MotionContext`, and `webglcontextlost` fallback -> **Task 2**.
  - `CinematicMediaBackdrop` `videoSrc` delegation + clear unblurred `tone="dark"` scrim + `ContactCtaSection` open translucent wrapper -> **Task 3**.
- **Step scan & type consistency:** Every interface (`computeHeroStageMotion`, `VideoBackdrop3DProps`, `VideoBackdrop3DWebGLProps`) matches across producer and consumer tasks; `ThreeFallbacks.test.tsx` `img` count (`13`) and paused Hero check (`data-awakened="false"` when `initialPaused`) remain satisfied.
- **Review Focus:** All 5 failure modes (`IntersectionObserver` no-op, autoplay rejection, `videoSrc` switching, `webglcontextlost`/render error, dynamic `isMotionPaused` toggle) are explicitly covered by task tests.
