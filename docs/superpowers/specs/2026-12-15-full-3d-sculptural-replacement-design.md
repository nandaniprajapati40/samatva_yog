# Samatva Yoga — Full 3D Sculptural Replacement Design

**Date:** 2026-12-15
**Workspace:** `/home/hp-elitebook/webworld/Samtva/frontend`
**Base Architecture:** Existing Vite + React + TypeScript + Tailwind CSS + Three.js (`@react-three/fiber`, `@react-three/drei`) + Framer Motion application

---

## 1. Intent & Why

Replace the remaining static flat `<img>` showcases on the Samatva Yoga website with interactive, serene Three.js 3D sculptural elements, elevating the brand's visual presence while keeping authentic teaching videos and the founder's real portrait intact.

Specifically:
- **Hero (`HeroSection.tsx`):** Replace the flat `Natarajasana` hero photograph (`<img>`) with an interactive 3D WebGL sculptural centerpiece.
- **Practice Moments (`ProgrammesSection.tsx`):** Replace the 6-photo static `<img>` grid with an interactive 3D posture sculpture gallery.
- **Founder Portrait (`InstructorSection.tsx`, `InstructorPage.tsx`):** Frame Mahak Chaudhary's real portrait inside an interactive 3D floating medallion (`PortraitFrame3D`) so her identity remains personal and trustworthy.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Replace every static practice `<img>` in the Hero and Practice Moments gallery with interactive, breath-paced procedural Three.js 3D sculptures using Samatva's exact brand palette.
- Provide tactile interactivity: drag-to-orbit inspection (`OrbitControls` with zoom/pan disabled so page scrolling is never hijacked), pointer parallax, and selectable 3D posture studies.
- Guarantee graceful degradation: share a single `WebGLErrorBoundary` + `detectWebGLSupport()` utility and honor `MotionContext` (`isMotionPaused` and `prefersReducedMotion`) with crisp SVG fallbacks for every new WebGL component.
- Keep WebGL context count low (at most 3 `<Canvas>` instances on `HomePage`) so mobile and desktop browsers stay smooth without hitting WebGL context limits.

### Non-Goals
- Do **not** remove or replace the 4 authentic vertical practice videos (`SpatialVideoCard` + `MEDIA_ASSETS.videos`) in `ProgrammesSection.tsx`.
- Do **not** load external `.glb`/`.gltf` 3D assets from third-party CDNs; all 3D sculptures are procedural Three.js geometry bundled locally.
- Do **not** alter booking flows, timezone logic, legal pages, pricing drafts, or backend scope.

### Anti-Goals (Brand Guardrails)
- **Never** alter Samatva's palette (`#303653` Deep Indigo, `#F5F0E7` Ivory, `#C4775B` Terracotta, `#A9B4A0` Soft Sage, `#23273D` Ink).
- **Never** frame yoga as fitness-only aesthetics or promise medical cures.
- **Never** drop accessibility or reduced-motion fallbacks (`MotionContext` / `ThreeFallbacks.test.tsx`).

---

## 3. Approaches Considered & Chosen

1. **Interactive 3D Hero Sculpture + 3D Photo Gallery & Portrait Depth**
   - Replaces only the hero image with 3D while keeping real photos in the Practice Moments grid.
2. **3D Photo-Prism Showcase (Keep Hero Photo inside 3D)**
   - Keeps the flat hero image mapped onto a 3D prism/mesh.
3. **Full 3D Sculptural Replacement Across Hero & Gallery *(Chosen)***
   - Replaces both the Hero image and the Practice Moments photo grid with interactive Three.js 3D yoga/chakra/geometry scenes, keeping only the founder portrait (framed in 3D).
   - **Trade-off accepted:** Pure 3D sculptural aesthetic across the hero and gallery, trading off the outdoor practice photographs in those two sections while retaining authentic movement in the 4 `SpatialVideoCard` flows and the founder portrait.

---

## 4. Architecture & Component Design

### 4.1 Shared WebGL Guard & Detection (`frontend/src/components/three/webglUtils.ts`)
- Extract `WebGLErrorBoundary` and `detectWebGLSupport()` from `MandalaCanvas.tsx` into `webglUtils.ts`.
- Refactor `MandalaCanvas.tsx` to import from `webglUtils.ts`, and reuse the same boundary + WebGL check in all new 3D canvases (`HeroSculptureCanvas` and `PracticeGallery3D`).

### 4.2 Hero 3D Replacement (`HeroSculptureCanvas.tsx` & `HeroSculptureWebGL.tsx`)
- **Replaces:** `<img src={MEDIA_ASSETS.hero.src} ... />` inside `HeroSection.tsx` (preserving the outer glassmorphic pedestal card, gradient aura, and bottom posture caption bar).
- **3D Scene (`HeroSculptureWebGL`):**
  - **Procedural Sculptural Form:** A serene, stylized 3D *Natarajasana* (Dancer's Pose) sculptural silhouette composed of smooth Three.js primitives (curved torus/tube limbs, sculpted torso/head, subtle lotus mudra accents) finished in warm matte Terracotta (`#C4775B`), satin Ivory (`#F5F0E7`), and brushed Deep Indigo (`#303653`) highlights.
  - **Sacred Pedestal & Breath Rings:** Stepped mandala disc plinth with radial Soft Sage (`#A9B4A0`) lotus petals, encircled by gently tilted orbital prana rings and `Sparkles` (`@react-three/drei`) pulsing on an 8-second *Sama Vritti* breathing rhythm (`4s` inhale / `4s` exhale).
  - **Controls & Interaction:** `OrbitControls` (`enableZoom={false}`, `enablePan={false}`, `autoRotate` when motion is active) plus subtle pointer tilt; caption overlay includes an interactive hint (`Drag to orbit · Breath-paced 3D study`) alongside `Natarajasana`.
- **Fallback (`HeroSculptureSVG`):** Shown when `!webglAvailable`, WebGL throws, or `isMotionPaused` is true. Renders a calm geometric SVG *Natarajasana* & lotus mandala composition in the same aspect ratio (`aspect-[4/5]`).
- **Hero Backdrop Integration:** Keep the existing subtle top-right ambient `MandalaCanvas` at reduced opacity so the foreground `HeroSculptureCanvas` remains the clear focal point (2 WebGL contexts in Hero).

### 4.3 Practice Moments 3D Gallery (`PracticeGallery3D.tsx` & `PracticeGalleryWebGL.tsx`)
- **Replaces:** The 6-photo `MEDIA_ASSETS.gallery` `<img>` grid in `ProgrammesSection.tsx` (rendered when `showFullGallery` is true).
- **Layout (Single Shared WebGL Stage + 6 Interactive 3D Selector Cards):**
  - Using one WebGL `<Canvas>` for the active showcase stage avoids mounting 6 simultaneous WebGL contexts and keeps total page WebGL contexts to 3.
  - **Interactive 3D Stage:** Displays the selected posture sculpture on a dark-indigo/ivory sanctuary plinth with `OrbitControls` (`enableZoom={false}`, `enablePan={false}`), dynamic lighting, and posture-specific orbital geometry + alignment guide arc. Displays the active posture name, Sanskrit title, and mindful focus caption.
  - **6 Posture Sculptures** (matching Samatva's 6 existing gallery themes):
    1. `Natarajasana` — Dancer's balance & open chest arc
    2. `Virabhadrasana / Anjaneyasana` — Grounded lunge & upward reach
    3. `Bakasana` — Compact arm-balance & centered core sphere
    4. `Seated Heart Opener` — Lotus-seated twist & expansive chest ring
    5. `Anjaneyasana Backbend` — Crescent spine curve & gentle breath halo
    6. `Salamba Sirsasana` — Vertical inversion axis & stacked balance rings
  - **6 Selector Cards:** Arranged in a responsive 2/3/6-column grid below the stage, each wrapped in `TiltCard3D` with a layered `translateZ` geometric posture emblem SVG, posture label, and active-state terracotta highlight. Clicking any card switches the 3D stage to that sculpture.
- **Fallback:** When WebGL is unavailable or `isMotionPaused` is true, the stage renders a matching posture-specific SVG sculpture (`aria-label` identifying the active sculpture) while keeping all 6 selector cards interactive.

### 4.4 Founder Portrait 3D Medallion (`PortraitFrame3D.tsx`)
- **Used in:** `InstructorSection.tsx` and `InstructorPage.tsx`.
- Wraps `MEDIA_ASSETS.founderPortrait` (`<img>` kept intact for human trust) inside `TiltCard3D` with:
  - Depth-offset (`translateZ`) outer dashed terracotta orbital ring and soft sage halo arc.
  - Subtle radial specular sheen on hover and clean static alignment when `isMotionPaused` is true.

### 4.5 Data Updates (`frontend/src/data/samatvaData.ts`)
- Keep `MEDIA_ASSETS.founderPortrait` and `MEDIA_ASSETS.videos` unchanged.
- Add structured posture-sculpture metadata (`PRACTICE_SCULPTURES` or enriched `gallery` items with `id`, `posture`, `title`, `caption`, `poseKey`) so `PracticeGallery3D` and `HeroSculptureCanvas` pull copy from `samatvaData.ts` consistently.

---

## 5. Testing & Verification Plan

- **Unit / Component Tests (`frontend/src/components/three/ThreeFallbacks.test.tsx`):**
  - Verify `HeroSculptureCanvas` renders its SVG fallback safely when `isMotionPaused` is true and when WebGL throws/is stubbed.
  - Verify `PracticeGallery3D` renders the 6 posture selector buttons, switches the active 3D posture caption/state on click, and renders its SVG fallback safely when paused or without WebGL.
  - Verify `PortraitFrame3D` renders the founder portrait `<img>` with alt text inside the 3D frame without errors.
- **Existing Suite & Typecheck / Build:**
  - Run `npm test` (`vitest run`) across all specs (`App.test.tsx`, `ThreeFallbacks.test.tsx`, `LayoutChrome.test.tsx`, `BookingFlows.test.tsx`, `bookingRules.test.ts`, `timezone.test.ts`).
  - Run `npm run build` (`tsc && vite build`) to confirm clean TypeScript compilation and bundle output.

---

## 6. Decisions Left to the Builder

- Exact Three.js primitive coordinates, curve control points, lighting intensities, and material roughness values for each of the 6 procedural posture sculptures (guided by the brand palette and serene aesthetic).
- Whether `PracticeGalleryWebGL` animates posture transitions via spring interpolation or smooth group crossfade.
