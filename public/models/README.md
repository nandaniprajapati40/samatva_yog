# Hero 3D Character Model (`yogini.glb`)

Place your rigged / animated 3D yoga character at:

```text
public/models/yogini.glb
```

The hero section (`src/components/home/HeroPoster.tsx` + `YoginiModelStage.tsx`) automatically detects `public/models/yogini.glb` and switches from the static `poster.webp` cutout to the live interactive 3D stage.

## How to Generate `yogini.glb` from the Hero Photo

1. **Image → 3D Mesh (`.glb`)**
   Upload `public/scroll-media/hero/poster.webp` (or the original high-res photo) to an AI 3D generator such as:
   - **Tripo3D** (`https://www.tripo3d.ai`)
   - **Meshy.ai** (`https://www.meshy.ai`)
   - **Hyper3D Rodin** (`https://hyper3d.ai`)
   Export as **`.glb`** with textures embedded (PBR).

2. **Add Rig & Real Motion (Optional but Recommended)**
   - If your `.glb` is a **static pose mesh**, the hero stage still plays a subtle breathing rise and gentle sway automatically.
   - For **full limb/pose animation**, rig the character in **Blender** (or auto-rig in **Mixamo** for T-pose/A-pose exports), add your looping yoga motion / breathing action, and export as **glTF 2.0 Binary (`.glb`)** with **Include → Animation** enabled.

3. **Drop It Here**
   Save the final file as:
   ```text
   public/models/yogini.glb
   ```
   Refresh the browser — no code changes needed!

## Manifest Configuration (`public/scroll-media/library.json`)

```json
"model3d": {
  "src": "/models/yogini.glb",
  "autoPlay": true,
  "enableOrbit": true,
  "exposure": 1.0,
  "alt": "Interactive 3D Samatva Yoga practitioner in seated King Pigeon variation."
}
```

Optional overrides:
- `"clipName"`: exact glTF animation clip name (defaults to the first clip in the `.glb`).
- `"scale"`: explicit scale multiplier (defaults to auto-normalizing the model height).
- `"enableOrbit"`: `true` enables horizontal drag-to-rotate (zoom stays disabled so page scrolling works normally).
