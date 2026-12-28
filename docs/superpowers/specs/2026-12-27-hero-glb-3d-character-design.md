# Hero 3D `.glb` Character Stage — Design Doc

**Date:** 2026-12-27
**Status:** Awaiting user approval
**Size:** Small, focused feature

## Intent & Why

The user wants the Samatva Yoga hero figure (currently a static transparent cutout photo in `HeroPoster.tsx`, showing a seated King Pigeon variation) to be an interactive, moving **`.glb` 3D character model** inside the hero section.

This machine does not have Blender, a local GPU mocap environment (`samatva-motion`), or an existing `.glb` file. Therefore, this feature builds the complete, production-ready Three.js / React Three Fiber `.glb` hero stage and manifest support so that any rigged/animated `.glb` placed at `public/models/yogini.glb` immediately renders and animates live in the hero — while safely falling back to the existing `poster.webp` until the `.glb` file is added (or if WebGL is unavailable).

## Goals

- Render a real-time 3D `.glb` character in `HeroPoster.tsx` using already-installed `three`, `@react-three/fiber`, and `@react-three/drei`.
- Auto-play embedded glTF animation clips (`useAnimations`) smoothly in a loop when present.
- Provide gentle, realistic idle motion (subtle breathing rise/scale + soft sway) even if the uploaded `.glb` is a static mesh with zero embedded animation tracks.
- Allow smooth user interaction (horizontal drag to orbit 360° around the character, zoom locked so page scrolling is never hijacked).
- Match the warm ivory Samatva Yoga aesthetic with soft studio lighting, subtle warm rim light, and a soft grounded contact shadow directly on the transparent canvas (no boxy card/frame).
- Sync cleanly with the existing **Pause / Resume** button (`isMotionPaused`) and OS `prefers-reduced-motion`.
- Gracefully fall back to the existing `poster.webp` portrait if:
  - `yogini.glb` is missing / returns 404,
  - the file fails to parse (error boundary), or
  - WebGL is unavailable (including in jsdom unit tests).
- Keep all existing `App.test.tsx` tests passing.
- Provide clear step-by-step instructions for generating `public/models/yogini.glb` from `public/scroll-media/hero/poster.webp`.

## Non-Goals

- No procedural mannequin/avatar pretending to be the real girl (the user explicitly asked for `.glb`).
- No local Blender/Tripo/Meshy automation (not available on this machine).
- No new npm dependencies (uses existing `three`, `@react-three/fiber`, `@react-three/drei`, `framer-motion`).
- No changes to the asana scroll-sequence sections below the hero.

## Anti-Goals

- Breaking the hero page with a blank box or console error when `yogini.glb` isn't placed yet.
- Blocking normal page scrolling with overly aggressive `OrbitControls` zoom/wheel capture.
- Flashing loading errors on first paint before the poster is ready.

## Approaches Considered

1. **Hybrid (Procedural 3D Yogini + `.glb` slot):** Rejected by user — user explicitly wants `.glb` only.
2. **Procedural Stylized 3D Yogini only:** Rejected — doesn't meet the user's `.glb` requirement.
3. **Dedicated `.glb` R3F Hero Stage with Seamless Fallback (Selected):** Builds the exact `.glb` viewer, animation controller, lighting, orbit controls, manifest configuration, and poster fallback.

## Architecture & Changes

1. **Types (`src/types/scrollMedia.ts` / `src/types/asanaLibrary.ts`):**
   - Add optional `model3d?: Hero3DModelConfig` to `AsanaHeroMetadata`:
     - `src: string` (default `/models/yogini.glb`)
     - `autoPlay?: boolean` (default `true`)
     - `clipName?: string` (optional specific animation clip name)
     - `scale?: number` (auto-normalized height if omitted)
     - `enableOrbit?: boolean` (default `true`)
     - `exposure?: number` (default `1.0`)
2. **Manifest (`public/scroll-media/library.json`):**
   - Leave `hero.model3d` pointing to `/models/yogini.glb` (optional: only fetched/mounted once reachable via a quick `HEAD` check so missing file never triggers a React Three Fiber error flash or console noise; falls back immediately to `poster.webp`).
3. **3D Stage Component (`src/components/home/YoginiModelStage.tsx`):**
   - `Canvas` (transparent `alpha: true`, `dpr={[1, 2]}`, `camera={{ position: [0, 0.9, 3.2], fov: 35 }}`).
   - Soft studio lighting: `ambientLight`, warm key `directionalLight`, cool-ivory fill, gentle burgundy-tinted/warm rim light, plus `<ContactShadows />`.
   - `ModelContent`: loads the `.glb` via `useGLTF`, auto-centers & normalizes bounding box height to fit the hero viewport cleanly (no clipped head/feet), plays embedded animation clip via `useAnimations` (pausing smoothly when `isMotionPaused` is true), and applies gentle breathing motion if no animation clips exist.
   - `OrbitControls`: `enableZoom={false}`, `enablePan={false}`, smooth damping, gentle horizontal rotation limited slightly vertically so the camera stays editorial.
   - Internal React `ErrorBoundary` + WebGL support check calling `onFallback()` cleanly.
4. **Hero Integration (`src/components/home/HeroPoster.tsx`):**
   - Perform a lightweight `HEAD` check for `hero.model3d.src` when configured.
   - If available & WebGL supported: render `<YoginiModelStage />` in the exact same right-hand slot (keeping `poster.webp` visible until the `.glb` finishes loading so there's zero blank frame, then smoothly crossfading).
   - If not available / error / no WebGL: render the existing `poster.webp` untouched.
   - Call `onPosterReady` promptly so `LoadingVeil` never hangs.
5. **Guide (`public/models/README.md`):**
   - Clear concise guide (with exact filenames and recommended settings) explaining how to turn the hero photo into a rigged, animated `.glb` via Tripo3D / Meshy.ai + Mixamo or Blender, and place it at `public/models/yogini.glb`.

## Verification Plan

- TypeScript check (`npx tsc --noEmit`)
- Existing unit tests (`npm test`) — add focused test covering fallback behavior when `model3d` is absent or unavailable.
- Production build (`npm run build`).
