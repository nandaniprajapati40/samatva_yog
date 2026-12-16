ok # Hero Section Touch-Activated 3D Image & Video Background Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a full-bleed, touch- and pointer-activated 3D WebGL image & video background stage (`HeroBackground3D` + `HeroBackground3DWebGL`) to `HeroSection.tsx` so interacting anywhere on the Hero screen awakens the active yoga photo/video in real 3D perspective.

**Architecture:** `HeroSection` tracks section-level pointer/touch coordinates (`pointerRef`) and activation state (`isBackgroundAwakened`) without blocking scroll or clicks, passing them with the active chapter's `posterSrc` and `videoSrc` into `HeroBackground3D`. `HeroBackground3D` owns a muted looping `<video>` element and gates lazy-loaded `HeroBackground3DWebGL` behind `detectWebGLSupport()` and `WebGLErrorBoundary`, rendering a curved, wave-displaced 3D photo/video mesh with floating Prana rings, `Sparkles`, and lerped camera parallax in WebGL while falling back cleanly to a full-bleed `<img>`/`<video>` layer when WebGL is unavailable or motion is paused.

**Architecture Diagram:**

```mermaid
graph TD
    subgraph "HeroSection (Pointer & Touch Listeners)"
        HS[HeroSection.tsx] -->|pointerRef, isBackgroundAwakened, chapter media| HB[HeroBackground3D.tsx]
        HS -->|directional readability scrim| UI[Editorial Copy & TiltCard3D]
    end
    subgraph "3D Background Layer"
        HB -->|muted looping HTMLVideoElement| VID[Hidden/Layered Video Source]
        HB -->|WebGL supported & motion active| GL[HeroBackground3DWebGL.tsx]
        GL -->|curved 3D plane + VideoTexture + Prana rings + Sparkles| CANVAS[R3F Canvas]
        HB -->|isMotionPaused or no WebGL| FB[Full-Bleed Image/Video Fallback]
    end
```

**Tech Stack:** React 18, TypeScript, `@react-three/fiber`, `@react-three/drei`, `three`, Tailwind CSS, Vitest + React Testing Library.

**Spec:** [2026-12-16-hero-3d-media-background-design.md](file:///home/hp-elitebook/webworld/Samtva/frontend/docs/superpowers/specs/2026-12-16-hero-3d-media-background-design.md)

## Global Constraints
- Build strictly on existing dependencies (`react`, `three`, `@react-three/fiber`, `@react-three/drei`, `framer-motion`, `tailwindcss`) and `MEDIA_ASSETS` in [samatvaData.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/data/samatvaData.ts).
- Respect `useMotionPreferences()` (`isMotionPaused` / `prefers-reduced-motion: reduce`) across both WebGL and fallback layers.
- Never block mobile vertical scroll (`touch-action: pan-y`) or button/link clicks (`pointer-events-none` on backdrop layers).
- Preserve hero text contrast over bright video frames using a directional `#191C2E` readability scrim.
- Keep existing Vitest suites ([App.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/App.test.tsx), [CinematicMedia.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/cinematic/CinematicMedia.test.tsx), [ThreeFallbacks.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx)) passing without regression.

## Review Focus
- **Touch/pointer on mobile without blocking scroll:** `onTouchStart`/`onTouchMove` on `<section>` must not call `preventDefault()` and backdrop wrapper must stay `pointer-events-none`.
- **Autoplay rejection by browser policy:** `videoEl.play().catch(...)` must fail silently without unhandled promise rejections while keeping photo texture visible.
- **Motion paused / reduced motion override:** When `isMotionPaused` is `true`, even if `isAwakened` toggles or user touches the Hero, `<video>` stays paused and WebGL `<Canvas>` is unmounted in favor of the static photo fallback.
- **Chapter switch mid-interaction:** Switching from `01 · Natarajasana` to `03 · Vrksasana` updates both `imageSrc` and `videoSrc` cleanly without stale texture leaks or breaking `container.querySelector('video')` assertions.
- **WebGL context loss or unsupported browser:** `detectWebGLSupport()` returning `false` or `webglcontextlost` event seamlessly switches to the HTML photo/video fallback without throwing.

---

### Task 1: Create `HeroBackground3D` and `HeroBackground3DWebGL`

**Files:**
- Create: `src/components/three/HeroBackground3DWebGL.tsx`
- Create: `src/components/three/HeroBackground3D.tsx`
- Test: `src/components/three/HeroBackground3D.test.tsx`

**Interfaces:**
- Consumes: `WebGLErrorBoundary`, `detectWebGLSupport` from [webglUtils.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/webglUtils.tsx); `applyCoverTextureFit`, `useCoverImageTexture`, `useCoverVideoTexture` from [media3DPrimitives.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/media3DPrimitives.tsx); `useMotionPreferences` from [MotionContext.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/context/MotionContext.tsx).
- Produces:
  - `HeroBackground3DProps` and `HeroBackground3D(props: HeroBackground3DProps): JSX.Element` in `src/components/three/HeroBackground3D.tsx`
  - `HeroBackground3DWebGLProps` and default export `HeroBackground3DWebGL(props: HeroBackground3DWebGLProps): JSX.Element` in `src/components/three/HeroBackground3DWebGL.tsx`

- [ ] **Step 1: Write the failing unit tests for `HeroBackground3D`**

Create `src/components/three/HeroBackground3D.test.tsx` covering rest photo state, awakened slow-mo video playback, paused-motion override, and WebGL failure fallback:

```tsx
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MotionProvider } from '../../context/MotionContext';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { HeroBackground3D } from './HeroBackground3D';

function Harness({
  isAwakened,
  isSlowMo = true,
}: {
  isAwakened: boolean;
  isSlowMo?: boolean;
}) {
  const pointerRef = useRef({ x: 0, y: 0 });
  return (
    <HeroBackground3D
      imageSrc={MEDIA_ASSETS.hero.src}
      imageAlt={MEDIA_ASSETS.hero.alt}
      videoSrc={MEDIA_ASSETS.videos[0].src}
      isAwakened={isAwakened}
      isSlowMo={isSlowMo}
      pointerRef={pointerRef}
    />
  );
}

describe('HeroBackground3D', () => {
  it('renders rest photo and keeps video paused when not awakened or motion is paused', () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container, rerender } = render(
      <MotionProvider initialPaused={false}>
        <Harness isAwakened={false} />
      </MotionProvider>
    );

    const stage = screen.getByTestId('hero-background-3d');
    expect(stage).toHaveAttribute('data-awakened', 'false');
    expect(container.querySelector('img')).toHaveAttribute('src', MEDIA_ASSETS.hero.src);
    expect(container.querySelector('video')).toHaveAttribute('src', MEDIA_ASSETS.videos[0].src);
    expect(playMock).not.toHaveBeenCalled();

    rerender(
      <MotionProvider initialPaused>
        <Harness isAwakened />
      </MotionProvider>
    );
    expect(playMock).not.toHaveBeenCalled();
  });

  it('plays full-bleed slow-mo background video when awakened with motion active', async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container } = render(
      <MotionProvider initialPaused={false}>
        <Harness isAwakened isSlowMo />
      </MotionProvider>
    );

    expect(screen.getByTestId('hero-background-3d')).toHaveAttribute('data-awakened', 'true');
    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video.playbackRate).toBeCloseTo(0.65, 2);
    await waitFor(() => expect(playMock).toHaveBeenCalled());
  });

  it('falls back to HTML backdrop when WebGL context creation throws', async () => {
    const origWebGL = (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    (window as unknown as { WebGLRenderingContext: unknown }).WebGLRenderingContext = function () {};
    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => ({}));

    try {
      const { container } = render(
        <MotionProvider initialPaused={false}>
          <Harness isAwakened={false} />
        </MotionProvider>
      );
      expect(container.querySelector('img')).toHaveAttribute('src', MEDIA_ASSETS.hero.src);
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext = origWebGL;
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/three/HeroBackground3D.test.tsx`
Expected: FAIL because `HeroBackground3D` module does not exist yet.

- [ ] **Step 3: Implement `HeroBackground3DWebGL` in `src/components/three/HeroBackground3DWebGL.tsx`**

Implement default export `HeroBackground3DWebGL({ imageSrc, videoEl, isAwakened, pointerRef, onContextLost }: HeroBackground3DWebGLProps)` with:
- `<Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.6], fov: 42 }} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}>` and `webglcontextlost` listener calling `onContextLost?.()`.
- Curved/wave-displaced subdivided `planeGeometry` (`args={[viewport.width * 1.24, viewport.height * 1.24, 28, 20]}`) whose vertex Z-positions subtly breathe at rest and bend in a smooth radial 3D wave toward `pointerRef.current` when `isAwakened` is `true`, plus camera parallax smoothly lerped toward `pointerRef.current`.
- Layered photo mesh (`useCoverImageTexture(imageSrc, planeW, planeH, 'center')`) and video mesh (`useCoverVideoTexture(videoEl, planeW, planeH)`) whose opacity crossfades smoothly (`THREE.MathUtils.lerp`) between `0` (rest photo) and `1` (awakened live video).
- Subtle rotating 3D Prana torus arcs (`#C4775B` and `#A9B4A0`) and `Sparkles` in foreground Z-depth.
- Clean disposal of cloned/base position buffers on unmount.

- [ ] **Step 4: Implement `HeroBackground3D` in `src/components/three/HeroBackground3D.tsx`**

Implement exported `HeroBackground3D({ imageSrc, imageAlt, videoSrc, isAwakened, isSlowMo = true, pointerRef, className = '' }: HeroBackground3DProps)`:
- Renders outer `div` with `data-testid="hero-background-3d"`, `data-awakened={String(isAwakened && !isMotionPaused)}`, `aria-hidden="true"`, `className="pointer-events-none absolute inset-0 overflow-hidden bg-[#191C2E] ..."`.
- Keeps a muted looping `<video>` element (`src={videoSrc}`, `playsInline`, `preload="auto"`) synchronized to `playbackRate = isSlowMo ? 0.65 : 1` and `play()` / `pause()` via `isAwakened && !isMotionPaused`.
- Detects WebGL support via `detectWebGLSupport()` on mount; when active & supported, renders lazy `HeroBackground3DWebGL` wrapped in `WebGLErrorBoundary` + `Suspense`, while keeping the `<img>` + `<video>` layer as the seamless fallback when paused or WebGL is unavailable/lost.

- [ ] **Step 5: Run tests to verify `HeroBackground3D.test.tsx` passes**

Run: `npx vitest run src/components/three/HeroBackground3D.test.tsx`
Expected: PASS (3/3 tests).

- [ ] **Step 6: Commit Task 1**

```bash
git add src/components/three/HeroBackground3DWebGL.tsx src/components/three/HeroBackground3D.tsx src/components/three/HeroBackground3D.test.tsx
git commit -m "feat(hero): add HeroBackground3D WebGL stage and fallback"
```

---

### Task 2: Wire Touch-Activated 3D Background into `HeroSection`

**Files:**
- Modify: `src/components/sections/HeroSection.tsx:75-150`
- Test: `src/components/three/HeroBackground3D.test.tsx`

**Interfaces:**
- Consumes: `HeroBackground3D` from `src/components/three/HeroBackground3D.tsx`.
- Produces: Updated `HeroSection` rendering `<HeroBackground3D>` full-bleed behind Hero content, awakening on pointer/touch or chapter selection, with directional `#191C2E` readability scrim.

- [ ] **Step 1: Add integration tests for `HeroSection` touch/pointer awakening and chapter sync**

Append to `src/components/three/HeroBackground3D.test.tsx`:

```tsx
import { MemoryRouter } from 'react-router-dom';
import { fireEvent } from '@testing-library/react';
import { HeroSection } from '../sections/HeroSection';

describe('HeroSection 3D background integration', () => {
  it('awakens the full-screen 3D background video on touch/pointer interaction and syncs chapter changes', async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container } = render(
      <MemoryRouter>
        <MotionProvider initialPaused={false}>
          <HeroSection />
        </MotionProvider>
      </MemoryRouter>
    );

    const stage = screen.getByTestId('hero-background-3d');
    expect(stage).toHaveAttribute('data-awakened', 'false');

    const section = container.querySelector('section') as HTMLElement;
    fireEvent.touchStart(section, {
      touches: [{ clientX: 240, clientY: 180 }],
    });

    expect(stage).toHaveAttribute('data-awakened', 'true');
    await waitFor(() => expect(playMock).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: /03 · Vrksasana/i }));
    const videos = Array.from(container.querySelectorAll('video'));
    expect(videos.length).toBeGreaterThanOrEqual(2);
    videos.forEach((v) => {
      expect(v).toHaveAttribute('src', MEDIA_ASSETS.videos[2].src);
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/three/HeroBackground3D.test.tsx`
Expected: FAIL because `HeroSection` does not render `hero-background-3d` yet.

- [ ] **Step 3: Update `HeroSection` in `src/components/sections/HeroSection.tsx`**

Wire:
- `const [isBackgroundAwakened, setIsBackgroundAwakened] = useState(false);`
- `const pointerRef = useRef({ x: 0, y: 0 });`
- Helper `handleHeroInteract(clientX?: number, clientY?: number)` updating normalized `pointerRef.current` in `[-1, 1]` from `sectionRef.current.getBoundingClientRect()` and setting `setIsBackgroundAwakened(true)` (when `!isMotionPaused`).
- Attach `onPointerEnter`, `onPointerMove`, `onPointerDown`, `onTouchStart`, `onTouchMove` to `<section ref={sectionRef} ...>` without calling `preventDefault()`.
- Render `<HeroBackground3D imageSrc={activeChapter.posterSrc} imageAlt={activeChapter.title} videoSrc={activeChapter.videoSrc} isAwakened={isBackgroundAwakened} isSlowMo={isSlowMo} pointerRef={pointerRef} />` and a directional readability scrim (`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191C2E]/90 via-[#191C2E]/62 to-[#191C2E]/28` + bottom fade `bg-gradient-to-t from-[#191C2E] via-transparent to-[#191C2E]/35`) right inside `<section>` behind the `z-10` content container.
- Chapter button `onClick` also awakens the 3D background (`setChapterIndex(idx); if (!isMotionPaused) setIsBackgroundAwakened(true);`).

- [ ] **Step 4: Run tests to verify `HeroBackground3D.test.tsx` and existing Hero tests pass**

Run: `npx vitest run src/components/three/HeroBackground3D.test.tsx src/components/cinematic/CinematicMedia.test.tsx`
Expected: PASS across all tests in both files.

- [ ] **Step 5: Commit Task 2**

```bash
git add src/components/sections/HeroSection.tsx src/components/three/HeroBackground3D.test.tsx
git commit -m "feat(hero): wire touch-activated 3D media background into HeroSection"
```

---

### Task 3: Full Test Suite, Type-Check & Production Build Verification

**Files:**
- Verify: `src/**/*.test.tsx`, `src/**/*.test.ts`, `dist/`

**Interfaces:**
- Consumes: Task 1 and Task 2 deliverables.
- Produces: Verified green Vitest suite and clean `tsc && vite build`.

- [ ] **Step 1: Run the entire Vitest test suite**

Run: `npm test`
Expected: All test files and test cases PASS with 0 failures.

- [ ] **Step 2: Run TypeScript type-check and production Vite build**

Run: `npm run build`
Expected: `tsc && vite build` exits with code 0 and produces updated bundle chunks including the lazy `HeroBackground3DWebGL` chunk.

- [ ] **Step 3: Check git status (if git repo) / workspace cleanliness**

Run: `ls -la src/components/three/HeroBackground3D*`
Expected: Clean files with no leftover temporary artifacts.
