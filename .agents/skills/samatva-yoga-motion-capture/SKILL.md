---
name: samatva-yoga-motion-capture
description: >-
  Use this skill when processing yoga videos or reference photos into reusable 3D
  skeletal animations (JSON, BVH, FBX, Blender Action, Three.js AnimationClip) for
  Samatva Yoga, refining/validating motion quality, retargeting onto existing rigged
  characters in Blender, or troubleshooting the local RTX 3050 6 GB mocap pipeline.
---

# Samatva Yoga Motion Capture Skill

Local, commercial-safe, GLB-independent AI motion capture & 3D animation studio located at
`samatva-motion/` inside `/home/aman/web_world/samatva_yog`.

## Core Principles

- **Motion is character-independent.** Never generate a new 3D human model or GLB per video.
- **No paid/cloud APIs** unless the user explicitly opts in (Rokoko Vision is optional only).
- **Commercial-safe stack:** Apache-2.0 (`NVlabs/GEM-X` + `py-soma-x`, `rtmlib` `RTMW3D-x`, Google MediaPipe Tasks). No SMPL/SMPL-X non-commercial dependency.
- **Isolated Python environments** (never touch `base`, `3dcampus`, `seat`, or `sf3d`):
  - `samatva-mocap`: core pipeline, refinement, exporters, RTMW3D-x ONNX, MediaPipe, ffmpeg 9.x.
  - `samatva-gemx` (primary default `--engine auto`): `NVlabs/GEM-X` + `py-soma-x==0.3.3` + PyTorch 2.10+ (BF16, `batch_size=1`, **5.39 / 6.14 GB peak VRAM** on RTX 3050 6 GB).

## Quick Verification

```bash
/home/aman/miniconda3/envs/samatva-mocap/bin/python \
  /home/aman/web_world/samatva_yog/samatva-motion/process_video.py --doctor
```

## Standard Workflow (Full Automation)

1. **Inspect input** — Confirm file exists in `samatva-motion/input/videos/` (or `input/photos/`) and format is supported (MP4/MOV/AVI/MKV/WebM or JPG/PNG).
2. **Process video** (default `--engine auto` picks best available ready engine: `gemx` → `rtmw3d` → `mediapipe`):
   ```bash
   cd /home/aman/web_world/samatva_yog/samatva-motion
   /home/aman/miniconda3/envs/samatva-mocap/bin/python process_video.py \
     --input input/videos/<clip>.mp4 \
     --name <asana_name> \
     --engine auto \
     --quality high \
     --formats json,bvh,three,preview
   ```
   Add `fbx` to `--formats` (or pass `--character /path/to/yogini.fbx|.glb|.blend`) to run headless Blender 5.x import, retargeting, `.blend` project save, and FBX export automatically.
3. **Process reference photo** (static pose & proportions only — never claim 3D motion from a single image):
   ```bash
   /home/aman/miniconda3/envs/samatva-mocap/bin/python process_video.py \
     --input input/photos/<photo>.jpg --name <ref_name> --photo-mode --engine rtmw3d
   ```
4. **Inspect quality & preview** — Read `refined/<asana_name>/metadata.json` (`validationRefined`), review confidence/occlusion/jitter/contact warnings, and inspect `refined/<asana_name>/preview.mp4` (source + 2D overlay | 3D Front | 3D Side) before approving export.
5. **Web preview** — Open `samatva-motion/web/viewer.html` (via local HTTP server) and load `web/animations/<asana_name>.three.json`, or use `samatva-motion/web/motionLoader.ts` (`loadSamatvaClip`) inside the React Three Fiber app.

## Output Layout

Per processed clip `<name>`:
- `extracted/json/<name>/motion.json` & `extracted/bvh/<name>/motion.bvh` — raw unsmoothed capture.
- `refined/<name>/motion.json` — canonical right-handed Y-up meters skeleton (`xyzw` quaternions, contacts, occlusion flags, confidence).
- `refined/<name>/motion.bvh` — Blender/DCC-compatible BVH (100x cm scale, intrinsic ZXY Euler).
- `refined/<name>/three_clip.json` & `web/animations/<name>.three.json` — `THREE.AnimationClip.parse()` compatible JSON.
- `refined/<name>/preview.mp4` & `previews/mp4/<name>.mp4` — side-by-side H.264 QA preview.
- `refined/<name>/metadata.json` — full validation diagnostics and engine metadata.
- `extracted/fbx/<name>/motion.fbx` & `blender/projects/<name>.blend` — when `fbx` format or `--character` is used.

## Character Retargeting (Blender 5.x)

```bash
blender --background --factory-startup \
  --python samatva-motion/blender/import_and_retarget.py -- \
  --bvh samatva-motion/refined/<name>/motion.bvh \
  --character /path/to/rigged_yogini.fbx \
  --fbx-out samatva-motion/extracted/fbx/<name>/retargeted.fbx \
  --blend-out samatva-motion/blender/projects/<name>.blend \
  --action-name <AsanaName>
```

Supports Samatva Canonical, Mixamo (`mixamorig:*`), Rigify, Unreal (`pelvis`/`spine_01`), and SOMA bone aliases. Ask the user for manual mapping confirmation if fewer than 10 bones match.

## Troubleshooting & GPU Optimization (RTX 3050 6 GB)

- **GEM-X CUDA OOM:** Keep `batch_size: 1` and `dtype: bf16` in `samatva-motion/config.yaml`; fall back to `--engine rtmw3d` (<1.5 GB VRAM) if a sequence exceeds VRAM or system RAM.
- **4K portrait phone videos (`rot=90`):** `process_video.py` always normalizes with `ffmpeg` first (auto-applies display rotation metadata, CFR 30 fps, scales longest edge to 1280 px).
- **Inverted or prone poses (Sirsasana / Bhujangasana):** Always visually check `preview.mp4`! Monocular depth and self-occlusion can swap left/right limbs or float limbs off the mat. Report low-confidence joints explicitly from `metadata.json`.
- **Do NOT claim motion quality without inspecting `metadata.json` warnings and `preview.mp4`.**
- **Run unit tests after any pipeline edit:**
  ```bash
  /home/aman/miniconda3/envs/samatva-mocap/bin/pytest samatva-motion/tests -q
  ```

For full architecture, engine evaluation benchmarks, and licensing details, see [samatva-motion/README.md](../../../samatva-motion/README.md).
