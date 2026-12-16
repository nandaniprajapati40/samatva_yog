# Full 3D Sculptural Replacement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static Hero `<img>` and 6-photo Practice Moments `<img>` gallery with interactive procedural Three.js 3D sculptural scenes, and frame the founder's portrait in a 3D floating medallion.

**Architecture:** Extract shared WebGL detection and `WebGLErrorBoundary` into `webglUtils.tsx`, build a lazy-loaded `HeroSculptureCanvas` (`HeroSculptureWebGL` + SVG fallback) to replace the hero image in `HeroSection.tsx`, build a single-canvas `PracticeGallery3D` (`PracticeGalleryWebGL` + 6 `TiltCard3D` posture selector cards + SVG fallback) to replace the flat gallery grid in `ProgrammesSection.tsx`, and wrap the founder portrait in `PortraitFrame3D` across `InstructorSection.tsx` and `InstructorPage.tsx`. Every 3D component honors `MotionContext` (`isMotionPaused` / `prefersReducedMotion`) and keeps total `HomePage` WebGL contexts to at most 3.

**Architecture Diagram:**

```mermaid
graph TD
    subgraph "Shared Three.js Infrastructure"
        WU[webglUtils.tsx: detectWebGLSupport + WebGLErrorBoundary]
        MC[MotionContext: isMotionPaused]
        SD[samatvaData.ts: MEDIA_ASSETS + PRACTICE_SCULPTURES]
    end

    subgraph "Hero Replacement"
        HS[HeroSection.tsx] --> HSC[HeroSculptureCanvas.tsx]
        HSC --> WU
        HSC --> MC
        HSC -->|WebGL active| HSW[HeroSculptureWebGL.tsx]
        HSC -->|Fallback / Paused| HSSVG[HeroSculptureSVG]
    end

    subgraph "Practice Gallery Replacement"
        PS[ProgrammesSection.tsx] --> PG[PracticeGallery3D.tsx]
        PG --> WU
        PG --> MC
        PG --> SD
        PG -->|Single WebGL Stage| PGW[PracticeGalleryWebGL.tsx]
        PG -->|6 Selector Cards| TC[TiltCard3D.tsx]
        PG -->|Fallback / Paused| PGSVG[PracticeSculptureSVG]
    end

    subgraph "Founder Portrait 3D Framing"
        IS[InstructorSection.tsx] --> PF[PortraitFrame3D.tsx]
        IP[InstructorPage.tsx] --> PF
        PF --> TC
        PF --> SD
    end
```

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Three.js (`three`, `@react-three/fiber`, `@react-three/drei`), Framer Motion, Vitest, React Testing Library.

**Spec:** [2026-12-15-full-3d-sculptural-replacement-design.md](file:///home/hp-elitebook/webworld/Samtva/frontend/docs/superpowers/specs/2026-12-15-full-3d-sculptural-replacement-design.md)

## Global Constraints

- **Palette (exact hex values):** Deep Indigo `#303653`, Ivory `#F5F0E7`, Terracotta `#C4775B`, Soft Sage `#A9B4A0`, Ink `#23273D`.
- **WebGL Context Budget:** Maximum 3 WebGL `<Canvas>` instances mounted simultaneously on `HomePage` (1 ambient `MandalaCanvas`, 1 `HeroSculptureCanvas`, 1 shared `PracticeGallery3D` stage).
- **Procedural Assets Only:** Zero external `.glb`/`.gltf` model downloads; all 3D sculptures are built procedurally from Three.js geometries.
- **Preserved Content:** Keep all 4 `SpatialVideoCard` video flows (`MEDIA_ASSETS.videos`) in `ProgrammesSection.tsx` and keep `MEDIA_ASSETS` exports intact for existing tests.
- **No-Git Workspace Note:** `/home/hp-elitebook/webworld/Samtva` is not a git repository; each task concludes with targeted test + build verification instead of `git commit`.
- **Node/NPM Path:** Run CLI commands with `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH"`.

## Review Focus

- **WebGL unavailable or throwing during mount:** Stubbing `WebGLRenderingContext` or throwing in `getContext` must trigger `WebGLErrorBoundary` / `detectWebGLSupport()` and render accessible SVG fallbacks in `MandalaCanvas`, `HeroSculptureCanvas`, and `PracticeGallery3D` without crashing (verified in Tasks 1, 2, 4).
- **Reduced motion / paused motion (`isMotionPaused`):** Mounting with `<MotionProvider initialPaused>` or `prefers-reduced-motion: reduce` must render static SVG fallbacks in `HeroSculptureCanvas` and `PracticeGallery3D` and disable tilt transforms in `PortraitFrame3D` (verified in Tasks 2, 4, 5).
- **Single-canvas gallery constraint:** `PracticeGallery3D` must use at most one `<Canvas>` stage regardless of how many posture cards exist (6), preventing WebGL context exhaustion (verified in Task 4).
- **Unknown or rapid posture selection in `PracticeGallery3D`:** Passing an unknown `initialPose` or rapidly clicking between all 6 posture cards must resolve safely to a valid sculpture without throwing (verified in Task 4).
- **No regressions to `MEDIA_ASSETS` data contracts or sitemap headings:** Updating `samatvaData.ts`, `HeroSection.tsx`, `ProgrammesSection.tsx`, `InstructorSection.tsx`, and `InstructorPage.tsx` must keep all 42 existing tests passing and pass `tsc && vite build` (verified in Task 6).

---

### Task 1: Shared WebGL Utilities & Posture Sculpture Data

**Files:**
- Create: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/webglUtils.tsx`
- Modify: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/MandalaCanvas.tsx`
- Modify: `/home/hp-elitebook/webworld/Samtva/frontend/src/data/samatvaData.ts`
- Test: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx`

**Interfaces:**
- Produces in `webglUtils.tsx`:
  - `export class WebGLErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }>`
  - `export function detectWebGLSupport(): boolean`
- Produces in `samatvaData.ts`:
  - `export type PostureSculptureKey = 'natarajasana' | 'anjaneyasana-lunge' | 'bakasana' | 'seated-heart' | 'anjaneyasana-backbend' | 'sirsasana';`
  - `export interface PracticeSculpture { id: string; poseKey: PostureSculptureKey; posture: string; sanskritFocus: string; title: string; caption: string; accentColor: string; }`
  - `export const PRACTICE_SCULPTURES: PracticeSculpture[]` (6 items matching the 6 existing gallery postures)

- [ ] **Step 1: Write the failing test for `PRACTICE_SCULPTURES` and shared `detectWebGLSupport`**

Add to [ThreeFallbacks.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx):
```tsx
import { PRACTICE_SCULPTURES } from '../../data/samatvaData';
import { detectWebGLSupport } from './webglUtils';

it('exports 6 distinct PRACTICE_SCULPTURES and safely detects WebGL support in jsdom', () => {
  expect(PRACTICE_SCULPTURES).toHaveLength(6);
  const keys = new Set(PRACTICE_SCULPTURES.map((item) => item.poseKey));
  expect(keys.size).toBe(6);
  expect(detectWebGLSupport()).toBe(false);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx
```
Expected: FAIL because `./webglUtils` and `PRACTICE_SCULPTURES` do not exist yet.

- [ ] **Step 3: Create `webglUtils.tsx`, update `MandalaCanvas.tsx`, and add `PRACTICE_SCULPTURES` to `samatvaData.ts`**

1. Create [webglUtils.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/webglUtils.tsx) by moving `WebGLErrorBoundary` and `detectWebGLSupport()` from [MandalaCanvas.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/MandalaCanvas.tsx#L11-L40).
2. Update [MandalaCanvas.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/MandalaCanvas.tsx) to import `{ WebGLErrorBoundary, detectWebGLSupport } from './webglUtils'` instead of defining duplicates locally.
3. Add `PostureSculptureKey`, `PracticeSculpture`, and `PRACTICE_SCULPTURES` (6 entries for `natarajasana`, `anjaneyasana-lunge`, `bakasana`, `seated-heart`, `anjaneyasana-backbend`, `sirsasana`, preserving the existing `MEDIA_ASSETS` object untouched) in [samatvaData.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/data/samatvaData.ts).

- [ ] **Step 4: Run tests to verify they pass**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx src/utils/bookingRules.test.ts
```
Expected: PASS (all tests in both files pass).

---

### Task 2: `HeroSculptureCanvas` & `HeroSculptureWebGL` (3D Natarajasana Centerpiece)

**Files:**
- Create: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroSculptureWebGL.tsx`
- Create: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroSculptureCanvas.tsx`
- Test: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx`

**Interfaces:**
- Consumes: `WebGLErrorBoundary`, `detectWebGLSupport` from `./webglUtils`, `useMotionPreferences` from `../../context/MotionContext`.
- Produces in `HeroSculptureWebGL.tsx`: `export default function HeroSculptureWebGL()`
- Produces in `HeroSculptureCanvas.tsx`: `export function HeroSculptureCanvas({ className }: { className?: string })`

- [ ] **Step 1: Write the failing tests for `HeroSculptureCanvas` fallback & WebGL error boundary**

Add to [ThreeFallbacks.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx):
```tsx
import { HeroSculptureCanvas } from './HeroSculptureCanvas';

it('renders HeroSculptureCanvas SVG fallback when motion is paused or WebGL unavailable', () => {
  render(
    <MotionProvider initialPaused>
      <HeroSculptureCanvas />
    </MotionProvider>
  );

  expect(screen.getByLabelText(/3d natarajasana sculpture fallback/i)).toBeInTheDocument();
});

it('renders HeroSculptureCanvas SVG fallback when WebGL context throws during Canvas mount', () => {
  const origWebGL = (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext;
  (window as unknown as { WebGLRenderingContext: unknown }).WebGLRenderingContext = function () {};
  const origGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => ({}));

  render(
    <MotionProvider>
      <HeroSculptureCanvas />
    </MotionProvider>
  );

  expect(screen.getByLabelText(/3d natarajasana sculpture fallback/i)).toBeInTheDocument();

  HTMLCanvasElement.prototype.getContext = origGetContext;
  (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext = origWebGL;
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx
```
Expected: FAIL because `./HeroSculptureCanvas` does not exist yet.

- [ ] **Step 3: Implement `HeroSculptureWebGL.tsx` and `HeroSculptureCanvas.tsx`**

1. Create [HeroSculptureWebGL.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroSculptureWebGL.tsx):
   - Uses `<Canvas camera={{ position: [0, 0.4, 5.4], fov: 40 }} dpr={[1, 1.8]}>` with `<OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.65} minPolarAngle={Math.PI / 3.2} maxPolarAngle={Math.PI / 1.85} />`.
   - Renders a stepped lotus-mandala pedestal (Deep Indigo `#303653`, Soft Sage `#A9B4A0` radial petals, Terracotta `#C4775B` trim ring), a stylized procedural 3D *Natarajasana* sculpture (grounded leg, arched back leg reaching toward back hand, extended front arm, graceful torso/head in satin Terracotta `#C4775B` and warm Ivory `#F5F0E7`), and *Sama Vritti* 8-second breath-synced orbital prana rings + `<Sparkles />`.
2. Create [HeroSculptureCanvas.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/HeroSculptureCanvas.tsx):
   - Lazy-loads `HeroSculptureWebGL`, uses `detectWebGLSupport()`, `WebGLErrorBoundary`, and `useMotionPreferences()`.
   - Renders `HeroSculptureSVG` (with `aria-label="3D Natarajasana sculpture fallback"`) when `isMotionPaused || !webglAvailable` or on WebGL error/suspense, sized cleanly for `aspect-[4/5] w-full`.

- [ ] **Step 4: Run test to verify it passes**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx
```
Expected: PASS.

---

### Task 3: Wire `HeroSculptureCanvas` into `HeroSection.tsx`

**Files:**
- Modify: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/HeroSection.tsx:74-89`
- Test: `/home/hp-elitebook/webworld/Samtva/frontend/src/App.test.tsx`

**Interfaces:**
- Consumes: `HeroSculptureCanvas` from `../three/HeroSculptureCanvas`.

- [ ] **Step 1: Write the failing test verifying HeroSection renders the 3D centerpiece instead of the flat hero `<img>`**

Add to [ThreeFallbacks.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx):
```tsx
import { MemoryRouter } from 'react-router-dom';
import { HeroSection } from '../sections/HeroSection';

it('renders 3D HeroSculptureCanvas instead of a static hero img in HeroSection', () => {
  const { container } = render(
    <MemoryRouter>
      <MotionProvider initialPaused>
        <HeroSection />
      </MotionProvider>
    </MemoryRouter>
  );

  expect(container.querySelector('img')).toBeNull();
  expect(screen.getByLabelText(/3d natarajasana sculpture fallback/i)).toBeInTheDocument();
  expect(screen.getByText(/Natarajasana/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx
```
Expected: FAIL because `HeroSection` still renders `<img src={MEDIA_ASSETS.hero.src} ... />`.

- [ ] **Step 3: Replace the hero `<img>` in `HeroSection.tsx` with `HeroSculptureCanvas`**

In [HeroSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/HeroSection.tsx#L74-L89), replace the `<img ... />` block with `<HeroSculptureCanvas className="w-full aspect-[4/5] rounded-[1.5rem] bg-gradient-to-b from-[#FAF7F2] to-[#EFE8DA]" />`, keeping the glass caption card showing `MEDIA_ASSETS.hero.posture`, `MEDIA_ASSETS.hero.caption`, and a subtle interactive hint `Interactive 3D · Drag to orbit`. Lower the background `MandalaCanvas` opacity slightly (`opacity-25 lg:opacity-35`) so the foreground 3D sculpture reads clearly.

- [ ] **Step 4: Run tests to verify they pass**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx src/App.test.tsx
```
Expected: PASS.

---

### Task 4: `PracticeGallery3D` & `PracticeGalleryWebGL` (Replace Practice Moments `<img>` Grid)

**Files:**
- Create: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/PracticeGalleryWebGL.tsx`
- Create: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/PracticeGallery3D.tsx`
- Modify: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/ProgrammesSection.tsx:138-162`
- Test: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx`

**Interfaces:**
- Consumes: `PRACTICE_SCULPTURES`, `PostureSculptureKey`, `PracticeSculpture` from `../../data/samatvaData`, `TiltCard3D` from `./TiltCard3D`, `WebGLErrorBoundary`, `detectWebGLSupport` from `./webglUtils`, `useMotionPreferences` from `../../context/MotionContext`.
- Produces in `PracticeGalleryWebGL.tsx`: `export default function PracticeGalleryWebGL({ activePose }: { activePose: PostureSculptureKey })`
- Produces in `PracticeGallery3D.tsx`: `export function PracticeGallery3D({ initialPose = 'natarajasana' }: { initialPose?: PostureSculptureKey })`

- [ ] **Step 1: Write the failing tests for `PracticeGallery3D` switching, fallback, and `ProgrammesSection` integration**

Add to [ThreeFallbacks.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx):
```tsx
import { PracticeGallery3D } from './PracticeGallery3D';
import { ProgrammesSection } from '../sections/ProgrammesSection';

it('switches active 3D posture sculpture and falls back safely for unknown pose or paused motion', () => {
  render(
    <MotionProvider initialPaused>
      <PracticeGallery3D initialPose={'unknown-pose' as never} />
    </MotionProvider>
  );

  expect(screen.getByLabelText(/3d posture study: natarajasana/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /bakasana/i }));
  expect(screen.getByLabelText(/3d posture study: bakasana/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /salamba sirsasana/i }));
  expect(screen.getByLabelText(/3d posture study: salamba sirsasana/i)).toBeInTheDocument();
});

it('replaces static Practice Moments gallery imgs in ProgrammesSection with PracticeGallery3D', () => {
  const { container } = render(
    <MemoryRouter>
      <MotionProvider initialPaused>
        <ProgrammesSection showFullGallery />
      </MotionProvider>
    </MemoryRouter>
  );

  expect(container.querySelectorAll('img')).toHaveLength(0);
  expect(screen.getByRole('button', { name: /salamba sirsasana/i })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx
```
Expected: FAIL because `./PracticeGallery3D` does not exist yet and `ProgrammesSection` still renders 6 `<img>` tags.

- [ ] **Step 3: Implement `PracticeGalleryWebGL.tsx`, `PracticeGallery3D.tsx`, and update `ProgrammesSection.tsx`**

1. Create [PracticeGalleryWebGL.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/PracticeGalleryWebGL.tsx):
   - Single `<Canvas camera={{ position: [0, 0.7, 5.2], fov: 40 }} dpr={[1, 1.8]}>` with `<OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6} />`.
   - Renders a sanctuary pedestal + breath ring + distinct procedural 3D sculpture group keyed by `activePose` (`natarajasana`, `anjaneyasana-lunge`, `bakasana`, `seated-heart`, `anjaneyasana-backbend`, `sirsasana`), falling back to `natarajasana` if an unknown key is passed.
2. Create [PracticeGallery3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/PracticeGallery3D.tsx):
   - Resolves `activeItem` safely from `PRACTICE_SCULPTURES` (defaulting to index 0 if `initialPose` does not match).
   - Displays the interactive 3D stage (WebGL when supported and not paused, or a posture-specific SVG sculpture with `aria-label={`3D posture study: ${activeItem.posture}`}` inside the fallback container AND `aria-label` on the stage header/wrapper so both modes expose semantic state) alongside posture title, Sanskrit focus, and caption.
   - Below/beside the stage, renders 6 selector `<button>` cards wrapped in `TiltCard3D`, each with a custom miniature geometric posture emblem `<svg>`, posture name, and active terracotta highlight.
3. Update [ProgrammesSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/ProgrammesSection.tsx#L138-L162) to render `<PracticeGallery3D />` when `showFullGallery` is true instead of the 6 `<img>` elements. Keep `SpatialVideoCard` intact above it.

- [ ] **Step 4: Run tests to verify they pass**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx src/App.test.tsx
```
Expected: PASS.

---

### Task 5: `PortraitFrame3D` for Founder Portrait (`InstructorSection.tsx` & `InstructorPage.tsx`)

**Files:**
- Create: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/PortraitFrame3D.tsx`
- Modify: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/InstructorSection.tsx:10-25`
- Modify: `/home/hp-elitebook/webworld/Samtva/frontend/src/pages/InstructorPage.tsx:10-19`
- Test: `/home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx`

**Interfaces:**
- Consumes: `TiltCard3D` from `./TiltCard3D`.
- Produces in `PortraitFrame3D.tsx`: `export function PortraitFrame3D({ src, alt, caption, maxWidthClass = 'max-w-sm' }: { src: string; alt: string; caption?: string; maxWidthClass?: string })`

- [ ] **Step 1: Write the failing test for `PortraitFrame3D`**

Add to [ThreeFallbacks.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx):
```tsx
import { PortraitFrame3D } from './PortraitFrame3D';

it('renders PortraitFrame3D with founder portrait img and optional caption', () => {
  render(
    <MotionProvider>
      <PortraitFrame3D
        src="/IMG-20261209-WA0108.jpg.jpeg"
        alt="Mahak Chaudhary portrait"
        caption="Mahak Chaudhary — Founder"
      />
    </MotionProvider>
  );

  const img = screen.getByRole('img', { name: /mahak chaudhary portrait/i });
  expect(img).toHaveAttribute('src', '/IMG-20261209-WA0108.jpg.jpeg');
  expect(screen.getByText(/mahak chaudhary — founder/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx
```
Expected: FAIL because `./PortraitFrame3D` does not exist yet.

- [ ] **Step 3: Implement `PortraitFrame3D.tsx` and apply it in `InstructorSection.tsx` and `InstructorPage.tsx`**

1. Create [PortraitFrame3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/PortraitFrame3D.tsx) wrapping the circular portrait inside `TiltCard3D`, with layered depth rings (`translateZ` via inline transform style when `!isMotionPaused`, static `none` when paused), soft terracotta/sage radial glow, and optional caption below.
2. Replace the circular `<img>` wrapper in [InstructorSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/InstructorSection.tsx#L10-L25) and [InstructorPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/InstructorPage.tsx#L10-L19) with `<PortraitFrame3D ... />`.

- [ ] **Step 4: Run tests to verify they pass**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npx vitest run src/components/three/ThreeFallbacks.test.tsx src/App.test.tsx
```
Expected: PASS.

---

### Task 6: Full Suite, TypeScript Build & Visual Browser Verification

**Files:**
- Verify all modified/created files in `/home/hp-elitebook/webworld/Samtva/frontend/src`

- [ ] **Step 1: Run the entire Vitest suite**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npm test
```
Expected: All test files pass with 0 failures and 0 skipped tests.

- [ ] **Step 2: Run TypeScript typecheck and Vite production build**

Run:
```bash
export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && cd frontend && npm run build
```
Expected: `tsc && vite build` exits 0 and emits `dist/`.

- [ ] **Step 3: Verify rendered 3D scenes in a live browser**

Start `npm run dev` on localhost and inspect `/` and `/instructor` via the `browser` subagent (per `browser-testing` skill) to confirm WebGL `<canvas>` elements mount cleanly without console/WebGL errors, Hero and Practice Moments render 3D sculptures with zero flat `<img>` remnants, and switching postures updates the 3D stage.
