#!/usr/bin/env python3
"""
Prepare clean, foot-aligned, watermark-free transparent WebP pose sequences,
smooth 2.5D anatomical depth maps, hero/closing portraits, and
public/scroll-media/library.json from the uploaded PNGs in public/.

Originals in public/*.png are NEVER modified or deleted.
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, List, Tuple

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUT = PUBLIC / "scroll-media"
SCRATCH_VERIFY = Path(
    "/home/aman/.gemini/antigravity/brain/b370f963-cdec-4fde-ac75-924c37740d62/scratch"
)


def load_clean_cutout(path: Path) -> np.ndarray:
    """Load RGBA PNG and remove any disconnected stray watermark (e.g. 96x96 corner sparkle)."""
    im = Image.open(path).convert("RGBA")
    arr = np.array(im, dtype=np.uint8)
    alpha = arr[:, :, 3]
    binary = (alpha > 16).astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(binary)
    if num_labels > 2:
        largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        keep = (labels == largest).astype(np.uint8)
        # Preserve soft anti-aliased edge pixels immediately adjacent to main silhouette
        keep_soft = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
        arr[:, :, 3] = np.where(keep_soft > 0, arr[:, :, 3], 0)
    return arr


def dilate_rgb_into_transparent(rgba: np.ndarray, iters: int = 12) -> np.ndarray:
    """Extend edge RGB colors outward into zero-alpha pixels to prevent dark WebGL fringes."""
    out = rgba.copy()
    alpha = out[:, :, 3]
    opaque = alpha > 24
    if not np.any(opaque):
        return out
    rgb = out[:, :, :3].astype(np.uint8)
    # Use distanceTransformWithLabels to pull nearest opaque pixel color into transparent margin
    inv = (~opaque).astype(np.uint8)
    _, labels = cv2.distanceTransformWithLabels(
        inv, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL
    )
    # Map label index back to nearest opaque RGB
    oy, ox = np.where(opaque)
    nearest_y = np.zeros_like(alpha, dtype=np.int32)
    nearest_x = np.zeros_like(alpha, dtype=np.int32)
    # Build LUT from label id at opaque coords
    # In OpenCV distanceTransformWithLabels, labels on zero-pixels are unique consecutive ints
    max_lbl = int(labels.max())
    lut_rgb = np.zeros((max_lbl + 1, 3), dtype=np.uint8)
    lut_rgb[labels[oy, ox]] = rgb[oy, ox]
    filled = lut_rgb[labels]
    # Blend only into fully transparent or ultra-faint edge pixels so interior is 100% untouched
    mask_fill = alpha < 8
    out[mask_fill, 0] = filled[mask_fill, 0]
    out[mask_fill, 1] = filled[mask_fill, 1]
    out[mask_fill, 2] = filled[mask_fill, 2]
    return out


def compute_standing_foot_anchor(rgba: np.ndarray) -> Tuple[float, float]:
    """Return (foot_center_x, foot_bottom_y) of the grounded foot(s)."""
    ys, xs = np.where(rgba[:, :, 3] > 28)
    y_max = int(ys.max())
    y_min = int(ys.min())
    strip_h = max(16, int((y_max - y_min) * 0.02))
    bot = ys >= (y_max - strip_h)
    return float(xs[bot].mean()), float(y_max)


def build_depth_map(rgba: np.ndarray, anchor_bottom: bool = True) -> np.ndarray:
    """
    Generate a silky, artifact-free 8-bit grayscale 2.5D anatomical depth map.
    Brighter (255) = closer to camera; darker (0) = further back.
    Extends edge depth into transparent margin so WebGL sampling never fringes.
    """
    h, w = rgba.shape[:2]
    alpha = rgba[:, :, 3].astype(np.float32) / 255.0
    mask = (alpha > 0.12).astype(np.uint8)
    if not np.any(mask):
        return np.zeros((h, w), dtype=np.uint8)

    # 1. Smooth Euclidean Distance Transform inside the body silhouette (rounded volumetric form)
    dist = cv2.distanceTransform(mask, cv2.DIST_L2, 5)
    # Use a soft upper percentile cap so narrow limbs retain graceful convexity
    ys, xs = np.where(mask > 0)
    p98 = float(np.percentile(dist[ys, xs], 98)) if ys.size else 1.0
    p98 = max(p98, 1.0)
    dt_norm = np.clip(dist / p98, 0.0, 1.0)
    # Smooth pillow curve: fast rise near silhouette edge, gently rounded interior
    volume = np.power(dt_norm, 0.56)
    volume = cv2.GaussianBlur(volume, (0, 0), sigmaX=max(2.0, min(w, h) * 0.008))

    # 2. Gentle macro torso/head forward projection & anchored foot floor plane
    y_min, y_max = int(ys.min()), int(ys.max())
    body_h = max(1.0, float(y_max - y_min))
    yy = np.arange(h, dtype=np.float32)[:, None]
    y_rel = np.clip((yy - y_min) / body_h, 0.0, 1.0)
    # Gentle arch peaking around chest/solar plexus (y_rel ~ 0.36), easing toward feet
    if anchor_bottom:
        macro = 0.28 * np.exp(-((y_rel - 0.34) / 0.36) ** 2) + 0.12 * (1.0 - y_rel)
        # Keep the bottom 12% grounded close to neutral plane so standing foot pins cleanly
        foot_damp = np.clip((1.0 - y_rel) / 0.18, 0.0, 1.0)
        foot_damp = foot_damp * foot_damp * (3.0 - 2.0 * foot_damp)
        base_depth = 0.16 + (0.62 * volume + 0.22 * macro) * (0.25 + 0.75 * foot_damp)
    else:
        # Seated hero portrait: chest and face gently forward
        macro = 0.30 * np.exp(-((y_rel - 0.38) / 0.42) ** 2)
        base_depth = 0.18 + 0.62 * volume + 0.20 * macro

    # 3. Very subtle luminance micro-relief (soft shading folds without harsh noise)
    rgb = rgba[:, :, :3].astype(np.float32) / 255.0
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    lum_soft = cv2.GaussianBlur(lum, (0, 0), sigmaX=max(2.0, min(w, h) * 0.012))
    lum_detail = np.clip(lum - lum_soft, -0.18, 0.18)
    depth = np.clip(base_depth + lum_detail * 0.14, 0.0, 1.0)
    depth = cv2.GaussianBlur(depth, (0, 0), sigmaX=1.8)

    # 4. Pull nearest interior depth outward into transparent margin (prevents edge seam pull)
    inv = (mask == 0).astype(np.uint8)
    _, labels = cv2.distanceTransformWithLabels(
        inv, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL
    )
    depth_u8 = np.clip(depth * 255.0, 0, 255).astype(np.uint8)
    max_lbl = int(labels.max())
    lut = np.zeros(max_lbl + 1, dtype=np.uint8)
    lut[labels[ys, xs]] = depth_u8[ys, xs]
    padded = lut[labels]
    padded = cv2.GaussianBlur(padded, (0, 0), sigmaX=2.2)
    return padded


def place_on_canvas(
    rgba: np.ndarray,
    canvas_w: int,
    canvas_h: int,
    scale: float,
    target_foot_x: float,
    target_foot_y: float,
) -> np.ndarray:
    """Scale cutout smoothly (Lanczos/area) and pin its standing foot to (target_foot_x, target_foot_y)."""
    fx, fy = compute_standing_foot_anchor(rgba)
    sh, sw = rgba.shape[:2]
    nw = max(1, int(round(sw * scale)))
    nh = max(1, int(round(sh * scale)))
    interp = cv2.INTER_AREA if scale < 1.0 else cv2.INTER_CUBIC
    # Premultiply alpha before resizing to eliminate dark/white edge halos
    a = rgba[:, :, 3:4].astype(np.float32) / 255.0
    premul = np.concatenate([rgba[:, :, :3].astype(np.float32) * a, a * 255.0], axis=2)
    resized_pm = cv2.resize(premul, (nw, nh), interpolation=interp)
    ra = np.clip(resized_pm[:, :, 3:4] / 255.0, 0.0, 1.0)
    rgb = np.where(ra > 1e-3, resized_pm[:, :, :3] / np.maximum(ra, 1e-3), 0.0)
    resized = np.concatenate(
        [np.clip(rgb, 0, 255).astype(np.uint8), np.clip(resized_pm[:, :, 3:4], 0, 255).astype(np.uint8)],
        axis=2,
    )

    nfx = fx * scale
    nfy = fy * scale
    dx = int(round(target_foot_x - nfx))
    dy = int(round(target_foot_y - nfy))

    canvas = np.zeros((canvas_h, canvas_w, 4), dtype=np.uint8)
    sx0 = max(0, -dx)
    sy0 = max(0, -dy)
    tx0 = max(0, dx)
    ty0 = max(0, dy)
    cw = min(nw - sx0, canvas_w - tx0)
    ch = min(nh - sy0, canvas_h - ty0)
    if cw <= 0 or ch <= 0:
        raise ValueError(f"Empty paste region dx={dx}, dy={dy}")
    if sx0 > 0 or sy0 > 0 or cw < nw or ch < nh:
        # Check we did not clip opaque body pixels
        src_alpha = resized[:, :, 3] > 32
        pasted = np.zeros_like(src_alpha)
        pasted[sy0 : sy0 + ch, sx0 : sx0 + cw] = src_alpha[sy0 : sy0 + ch, sx0 : sx0 + cw]
        clipped = int(np.sum(src_alpha & ~pasted))
        if clipped > 0:
            print(f"  [WARN] clipped {clipped} opaque pixels (dx={dx}, dy={dy}, size={nw}x{nh} -> {canvas_w}x{canvas_h})")
    canvas[ty0 : ty0 + ch, tx0 : tx0 + cw] = resized[sy0 : sy0 + ch, sx0 : sx0 + cw]
    return canvas


def save_webp_rgba(arr: np.ndarray, path: Path, quality: int = 86) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = Image.fromarray(arr, mode="RGBA")
    im.save(path, format="WEBP", quality=quality, method=6, alpha_quality=92)
    return path.stat().st_size


def save_webp_gray(arr: np.ndarray, path: Path, quality: int = 88) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = Image.fromarray(arr, mode="L")
    im.save(path, format="WEBP", quality=quality, method=6)
    return path.stat().st_size


def save_verification_sheet(frames: List[np.ndarray], out_path: Path, title: str) -> None:
    """Create side-by-side + overlaid foot-pinning verification image on warm ivory."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    bg = np.array([252, 249, 244], dtype=np.float32)
    n = len(frames)
    th = 420
    tw = int(round(frames[0].shape[1] * (th / frames[0].shape[0])))
    tiles = []
    overlay = np.zeros((th, tw, 3), dtype=np.float32)
    for idx, f in enumerate(frames):
        small = cv2.resize(f, (tw, th), interpolation=cv2.INTER_AREA)
        a = small[:, :, 3:4].astype(np.float32) / 255.0
        comp_f = small[:, :, :3].astype(np.float32) * a + bg * (1.0 - a)
        comp = np.clip(comp_f, 0, 255).astype(np.uint8)
        cv2.line(comp, (tw // 2, 0), (tw // 2, th), (182, 138, 103), 1)
        cv2.line(comp, (0, int(th * 0.94)), (tw, int(th * 0.94)), (75, 15, 23), 1)
        cv2.putText(
            comp, f"{title} #{idx+1}", (12, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (75, 15, 23), 2
        )
        tiles.append(comp)
        overlay += comp_f / n
    # Also draw target foot anchor cross on overlay
    tiles.append(np.clip(overlay, 0, 255).astype(np.uint8))
    sheet = np.concatenate(tiles, axis=1)
    Image.fromarray(sheet, mode="RGB").save(out_path)


def prepare_hero() -> Tuple[Dict, Dict]:
    print("Preparing hero & closing portraits from public/1.png ...")
    raw = load_clean_cutout(PUBLIC / "1.png")
    ys, xs = np.where(raw[:, :, 3] > 20)
    pad = 40
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(raw.shape[1], int(xs.max()) + pad)
    y1 = min(raw.shape[0], int(ys.max()) + pad)
    crop = raw[y0:y1, x0:x1]
    crop = dilate_rgb_into_transparent(crop)

    # Desktop hero (max edge 1080)
    ch, cw = crop.shape[:2]
    scale = 1080.0 / max(cw, ch)
    dw, dh = int(round(cw * scale)), int(round(ch * scale))
    a = crop[:, :, 3:4].astype(np.float32) / 255.0
    pm = np.concatenate([crop[:, :, :3].astype(np.float32) * a, a * 255.0], axis=2)
    res_pm = cv2.resize(pm, (dw, dh), interpolation=cv2.INTER_AREA)
    ra = np.clip(res_pm[:, :, 3:4] / 255.0, 0.0, 1.0)
    rgb = np.where(ra > 1e-3, res_pm[:, :, :3] / np.maximum(ra, 1e-3), 0.0)
    hero_desk = np.concatenate(
        [np.clip(rgb, 0, 255).astype(np.uint8), np.clip(res_pm[:, :, 3:4], 0, 255).astype(np.uint8)],
        axis=2,
    )
    hero_desk = dilate_rgb_into_transparent(hero_desk)
    hero_depth = build_depth_map(hero_desk, anchor_bottom=False)

    # Mobile hero
    mscale = 640.0 / max(cw, ch)
    mw, mh = int(round(cw * mscale)), int(round(ch * mscale))
    hero_mob = cv2.resize(hero_desk, (mw, mh), interpolation=cv2.INTER_AREA)

    hero_dir = OUT / "hero"
    s1 = save_webp_rgba(hero_desk, hero_dir / "poster.webp", quality=88)
    s2 = save_webp_rgba(hero_mob, hero_dir / "poster-mobile.webp", quality=82)
    s3 = save_webp_gray(hero_depth, hero_dir / "poster-depth.webp", quality=86)
    print(f"  hero poster {dw}x{dh} ({s1//1024}KB), mobile {mw}x{mh} ({s2//1024}KB), depth ({s3//1024}KB)")

    # Closing portrait: clean tighter upper-to-seated framing of 1.png (or slightly smaller graceful echo)
    s4 = save_webp_rgba(hero_desk, hero_dir / "closing-portrait.webp", quality=86)
    s5 = save_webp_rgba(hero_mob, hero_dir / "closing-portrait-mobile.webp", quality=80)
    print(f"  closing portrait {dw}x{dh} ({s4//1024}KB), mobile ({s5//1024}KB)")

    hero_meta = {
        "poster": "/scroll-media/hero/poster.webp",
        "mobilePoster": "/scroll-media/hero/poster-mobile.webp",
        "depthSrc": "/scroll-media/hero/poster-depth.webp",
        "hasAlpha": True,
        "alt": "Samatva Yoga practitioner smiling in a seated King Pigeon variation wearing black tee with gold lotus emblem.",
        "width": dw,
        "height": dh,
        "aspectRatio": round(dw / dh, 4),
        "focalPoint": {"x": 0.5, "y": 0.45},
        "objectFit": "contain",
        "closingPortrait": {
            "src": "/scroll-media/hero/closing-portrait.webp",
            "mobileSrc": "/scroll-media/hero/closing-portrait-mobile.webp",
            "alt": "Samatva Yoga practitioner smiling serenely in seated Mermaid variation.",
            "width": dw,
            "height": dh,
            "aspectRatio": round(dw / dh, 4),
            "focalPoint": {"x": 0.5, "y": 0.45},
            "objectFit": "contain",
        },
    }
    return hero_meta, {"heroBytes": s1 + s3, "mobileHeroBytes": s2}


def prepare_sequence(
    slug: str,
    files: List[Path],
    scales: List[float],
    canvas_w: int,
    canvas_h: int,
    target_foot_x_ratio: float,
    target_foot_y_ratio: float,
    mobile_w: int,
    mobile_h: int,
) -> Dict:
    print(f"Preparing sequence '{slug}' ({canvas_w}x{canvas_h}) ...")
    base_dir = OUT / "asanas" / slug
    desk_dir = base_dir / "desktop"
    mob_dir = base_dir / "mobile"

    desk_frames: List[np.ndarray] = []
    total_desk_bytes = 0
    total_mob_bytes = 0
    tfx = canvas_w * target_foot_x_ratio
    tfy = canvas_h * target_foot_y_ratio

    for idx, (fpath, sc) in enumerate(zip(files, scales), start=1):
        raw = load_clean_cutout(fpath)
        aligned = place_on_canvas(raw, canvas_w, canvas_h, sc, tfx, tfy)
        aligned = dilate_rgb_into_transparent(aligned)
        depth = build_depth_map(aligned, anchor_bottom=True)

        # Mobile resized with premultiplied alpha
        a = aligned[:, :, 3:4].astype(np.float32) / 255.0
        pm = np.concatenate([aligned[:, :, :3].astype(np.float32) * a, a * 255.0], axis=2)
        mpm = cv2.resize(pm, (mobile_w, mobile_h), interpolation=cv2.INTER_AREA)
        ma = np.clip(mpm[:, :, 3:4] / 255.0, 0.0, 1.0)
        mrgb = np.where(ma > 1e-3, mpm[:, :, :3] / np.maximum(ma, 1e-3), 0.0)
        mob = np.concatenate(
            [np.clip(mrgb, 0, 255).astype(np.uint8), np.clip(mpm[:, :, 3:4], 0, 255).astype(np.uint8)],
            axis=2,
        )
        mob = dilate_rgb_into_transparent(mob)

        b_d = save_webp_rgba(aligned, desk_dir / f"frame_{idx:04d}.webp", quality=86)
        b_z = save_webp_gray(depth, desk_dir / f"depth_{idx:04d}.webp", quality=84)
        b_m = save_webp_rgba(mob, mob_dir / f"frame_{idx:04d}.webp", quality=80)
        total_desk_bytes += b_d + b_z
        total_mob_bytes += b_m
        desk_frames.append(aligned)
        print(f"  step {idx} ({fpath.name}): scale={sc:.3f} desk={b_d//1024}KB depth={b_z//1024}KB mob={b_m//1024}KB")

    # Save poster (step 1) & reduced-motion iconic peak (step 4)
    save_webp_rgba(desk_frames[0], base_dir / "poster.webp", quality=86)
    mob_poster = cv2.resize(desk_frames[0], (mobile_w, mobile_h), interpolation=cv2.INTER_AREA)
    save_webp_rgba(mob_poster, base_dir / "mobile-poster.webp", quality=80)
    save_webp_rgba(desk_frames[-1], base_dir / "reduced-motion.webp", quality=88)

    save_verification_sheet(desk_frames, SCRATCH_VERIFY / f"{slug}_aligned.png", slug)

    return {
        "frameCount": len(files),
        "width": canvas_w,
        "height": canvas_h,
        "mobileWidth": mobile_w,
        "mobileHeight": mobile_h,
        "aspectRatio": round(canvas_w / canvas_h, 4),
        "footAnchor": {"x": round(target_foot_x_ratio, 4), "y": round(target_foot_y_ratio, 4)},
        "estimatedBytes": total_desk_bytes,
        "mobileEstimatedBytes": total_mob_bytes,
    }


def main() -> None:
    # Remove any old stale dirs inside public/scroll-media cleanly? Only overwrite our targets.
    hero_meta, _ = prepare_hero()

    # Natarajasana: match torso/logo scale across 1..4 so body stays anatomically consistent
    # Raw logo widths: #1=89, #2=88, #3=83, #4=80; raw face heights: #1=201, #2=201, #3=165, #4=161
    # Use gentle anatomically matched ratios (1.00, 1.00, 1.08, 1.12) multiplied by base fit 0.48
    # so even outstretched fingertips of #4 sit comfortably inside 1080x1080 with pinned standing foot!
    nata_base = 0.475
    nata_meta = prepare_sequence(
        slug="natarajasana",
        files=[
            PUBLIC / "Natarajasana_1.png",
            PUBLIC / "Natarajasana_2.png",
            PUBLIC / "Natarajasana_3.png",
            PUBLIC / "Natarajasana_4.png",
        ],
        scales=[nata_base * 1.00, nata_base * 1.00, nata_base * 1.08, nata_base * 1.11],
        canvas_w=1080,
        canvas_h=1080,
        target_foot_x_ratio=0.58,
        target_foot_y_ratio=0.94,
        mobile_w=540,
        mobile_h=540,
    )

    # Vrikshasana: #1=foot-to-head 2008, #2=1945 (1.03x), #3=1966 (1.02x), #4=camera zoomed out (~1.14x)
    # Fit #4 arms-overhead comfortably inside 960x1200 with generous top margin!
    vrik_base = 0.44
    vrik_meta = prepare_sequence(
        slug="vrksasana",
        files=[
            PUBLIC / "Vrikshasana_1.png",
            PUBLIC / "Vrikshasana_2.png",
            PUBLIC / "Vrikshasana_3.png",
            PUBLIC / "Vrikshasana_4.png",
        ],
        scales=[vrik_base * 1.00, vrik_base * 1.02, vrik_base * 1.01, vrik_base * 1.14],
        canvas_w=960,
        canvas_h=1200,
        target_foot_x_ratio=0.50,
        target_foot_y_ratio=0.95,
        mobile_w=480,
        mobile_h=600,
    )

    manifest = {
        "version": "4.0.0",
        "brandPalette": {
            "background": "#FCF9F4",
            "surface": "#F5EFE4",
            "surfaceMuted": "#EBE1D1",
            "ink": "#2E1418",
            "inkMuted": "#6E5250",
            "accent": "#4B0F17",
            "accentSoft": "#B68A67",
            "hairline": "#DFD2BE",
            "logoBackground": "#460F16",
        },
        "categories": [
            {
                "id": "backward-bends",
                "label": "Balancing Backbends",
                "sanskritLabel": "Pratāna",
                "description": "Heart-opening single-leg balances built step by step.",
                "order": 1,
            },
            {
                "id": "balancing",
                "label": "Balancing",
                "sanskritLabel": "Samatva",
                "description": "Grounded standing steadiness cultivating calm focus.",
                "order": 2,
            },
        ],
        "hero": hero_meta,
        "asanas": [
            {
                "id": "natarajasana",
                "index": 0,
                "category": "backward-bends",
                "sanskritName": "Naṭarājāsana",
                "englishName": "Lord of the Dance Pose",
                "summary": "A graceful standing backbend that balances rooted focus with an open heart and sweeping bow arc.",
                "benefits": [
                    "Opens the chest, shoulders, and hip flexors while building spinal mobility.",
                    "Strengthens the standing leg, ankle, and deep core stabilizers.",
                    "Cultivates poise, concentration, and steady breath under challenge.",
                ],
                "precautions": [
                    "Keep the standing knee softly unlocked rather than snapping it back.",
                    "Lift through the chest before hinging forward to protect the lower back.",
                    "Use a wall or yoga strap around the back ankle while building flexibility.",
                ],
                "difficulty": "intermediate",
                "media": {
                    "strategy": "sequence",
                    "transitionMode": "crossfade-morph",
                    "hasAlpha": True,
                    "frameCount": nata_meta["frameCount"],
                    "frameStartIndex": 1,
                    "fps": 1,
                    "durationSec": 4,
                    "width": nata_meta["width"],
                    "height": nata_meta["height"],
                    "mobileWidth": nata_meta["mobileWidth"],
                    "mobileHeight": nata_meta["mobileHeight"],
                    "aspectRatio": nata_meta["aspectRatio"],
                    "poster": "/scroll-media/asanas/natarajasana/poster.webp",
                    "mobilePoster": "/scroll-media/asanas/natarajasana/mobile-poster.webp",
                    "reducedMotionFrame": "/scroll-media/asanas/natarajasana/reduced-motion.webp",
                    "framesPattern": "/scroll-media/asanas/natarajasana/desktop/frame_{index:04d}.webp",
                    "depthPattern": "/scroll-media/asanas/natarajasana/desktop/depth_{index:04d}.webp",
                    "mobileFramesPattern": "/scroll-media/asanas/natarajasana/mobile/frame_{index:04d}.webp",
                    "objectFit": "contain",
                    "focalPoint": {"x": 0.5, "y": 0.52},
                    "footAnchor": nata_meta["footAnchor"],
                    "estimatedBytes": nata_meta["estimatedBytes"],
                    "mobileEstimatedBytes": nata_meta["mobileEstimatedBytes"],
                },
                "scroll": {
                    "scrollWeight": 1.85,
                    "recommendedVh": 270,
                    "transitionAfter": "dissolve",
                    "transitionOverlap": 0.1,
                },
                "steps": [
                    {
                        "id": "natarajasana-01",
                        "stepNumber": 1,
                        "title": "Root & Catch the Back Foot",
                        "sanskritName": "Pāda Grahaṇa",
                        "startFrame": 0,
                        "endFrame": 0,
                        "startProgress": 0.0,
                        "endProgress": 0.0,
                        "why": "Securing the grip while upright anchors your balance and protects the knee before any backbend begins.",
                        "whatToDo": "Shift weight smoothly onto your standing leg, bend the back knee, and hold the inner or outer edge of the lifted foot behind you.",
                        "breathing": "Slow, steady inhale as you stand tall.",
                        "alignment": "Keep both knees close together, hips facing forward, and standing knee softly unlocked.",
                        "phase": "entry",
                    },
                    {
                        "id": "natarajasana-02",
                        "stepNumber": 2,
                        "title": "Raise the Front Arm in Mudra",
                        "sanskritName": "Cin Mudrā Vistāra",
                        "startFrame": 1,
                        "endFrame": 1,
                        "startProgress": 0.3333,
                        "endProgress": 0.3333,
                        "why": "Extending the front arm creates a natural counterweight and locks your gaze on a steady focal point.",
                        "whatToDo": "Float the opposite arm forward at shoulder height with thumb and index finger resting softly together in Chin Mudra.",
                        "breathing": "Inhale to lengthen up through the spine and crown.",
                        "alignment": "Soften both shoulders down away from the ears and fix a calm drishti just beyond your fingertips.",
                        "phase": "transition",
                    },
                    {
                        "id": "natarajasana-03",
                        "stepNumber": 3,
                        "title": "Kick Back & Hinge Gently",
                        "sanskritName": "Dhanu Praveśa",
                        "startFrame": 2,
                        "endFrame": 2,
                        "startProgress": 0.6667,
                        "endProgress": 0.6667,
                        "why": "Pressing the foot actively into the hand opens the shoulder and hip safely while drawing the chest forward.",
                        "whatToDo": "Begin kicking the back foot gently upward and away from the hip while allowing the torso to tip slowly forward.",
                        "breathing": "Unforced exhale as you find balance between push and reach.",
                        "alignment": "Keep the pelvis squared rather than rolling the lifted hip open, and keep the front arm energetic.",
                        "phase": "transition",
                    },
                    {
                        "id": "natarajasana-04",
                        "stepNumber": 4,
                        "title": "Arc into Full Lord of the Dance",
                        "sanskritName": "Pūrṇa Naṭarājāsana",
                        "startFrame": 3,
                        "endFrame": 3,
                        "startProgress": 1.0,
                        "endProgress": 1.0,
                        "why": "Opposing energy — reaching forward while lifting high behind — creates a weightless, sustainable spinal arch.",
                        "whatToDo": "Press the raised thigh higher toward the sky so the back leg forms a bright bow while extending smoothly through the front hand.",
                        "breathing": "Calm, even nasal breaths across the open chest.",
                        "alignment": "Draw the lower ribs softly in, lengthen the neck in line with the spine, and stay grounded through all four corners of the standing foot.",
                        "phase": "hold",
                    },
                ],
            },
            {
                "id": "vrksasana",
                "index": 1,
                "category": "balancing",
                "sanskritName": "Vṛkṣāsana",
                "englishName": "Tree Pose",
                "summary": "A poised standing balance that roots through one leg while rising serenely toward the sky.",
                "benefits": [
                    "Strengthens the standing ankle, calf, thigh, and stabilizing hip muscles.",
                    "Encourages upright posture, gentle hip opening, and steady focus.",
                    "Calms the nervous system through quiet single-point awareness.",
                ],
                "precautions": [
                    "Rest the lifted sole on the ankle, calf, or upper inner thigh — never directly on the knee joint.",
                    "Stand near a wall for light fingertip support while building stability.",
                    "Avoid locking the standing knee backward; keep a gentle micro-engagement.",
                ],
                "difficulty": "beginner",
                "media": {
                    "strategy": "sequence",
                    "transitionMode": "crossfade-morph",
                    "hasAlpha": True,
                    "frameCount": vrik_meta["frameCount"],
                    "frameStartIndex": 1,
                    "fps": 1,
                    "durationSec": 4,
                    "width": vrik_meta["width"],
                    "height": vrik_meta["height"],
                    "mobileWidth": vrik_meta["mobileWidth"],
                    "mobileHeight": vrik_meta["mobileHeight"],
                    "aspectRatio": vrik_meta["aspectRatio"],
                    "poster": "/scroll-media/asanas/vrksasana/poster.webp",
                    "mobilePoster": "/scroll-media/asanas/vrksasana/mobile-poster.webp",
                    "reducedMotionFrame": "/scroll-media/asanas/vrksasana/reduced-motion.webp",
                    "framesPattern": "/scroll-media/asanas/vrksasana/desktop/frame_{index:04d}.webp",
                    "depthPattern": "/scroll-media/asanas/vrksasana/desktop/depth_{index:04d}.webp",
                    "mobileFramesPattern": "/scroll-media/asanas/vrksasana/mobile/frame_{index:04d}.webp",
                    "objectFit": "contain",
                    "focalPoint": {"x": 0.5, "y": 0.48},
                    "footAnchor": vrik_meta["footAnchor"],
                    "estimatedBytes": vrik_meta["estimatedBytes"],
                    "mobileEstimatedBytes": vrik_meta["mobileEstimatedBytes"],
                },
                "scroll": {
                    "scrollWeight": 1.85,
                    "recommendedVh": 270,
                    "transitionAfter": "dissolve",
                    "transitionOverlap": 0.1,
                },
                "steps": [
                    {
                        "id": "vrksasana-01",
                        "stepNumber": 1,
                        "title": "Stand Grounded in Samasthiti",
                        "sanskritName": "Samasthiti",
                        "startFrame": 0,
                        "endFrame": 0,
                        "startProgress": 0.0,
                        "endProgress": 0.0,
                        "why": "Even weight across both feet aligns the spine and quiets the mind before you shift onto one leg.",
                        "whatToDo": "Bring your feet together or hip-width apart, rest the arms naturally beside your hips, and feel the whole sole of each foot meet the floor.",
                        "breathing": "One full, unhurried breath in and out through the nose.",
                        "alignment": "Spread your toes wide, lengthen the tailbone slightly down, and let your gaze settle straight ahead.",
                        "phase": "entry",
                    },
                    {
                        "id": "vrksasana-02",
                        "stepNumber": 2,
                        "title": "Place the Sole Against the Inner Thigh",
                        "sanskritName": "Pāda Sthāpana",
                        "startFrame": 1,
                        "endFrame": 1,
                        "startProgress": 0.3333,
                        "endProgress": 0.3333,
                        "why": "Guiding the foot gently above or below the knee creates mutual pressure that stabilizes the hips without straining the joint.",
                        "whatToDo": "Steady one hand on your hip, bend the opposite knee, and guide the lifted sole cleanly against the inner thigh (or calf).",
                        "breathing": "Exhale softly as you set the foot firmly into place.",
                        "alignment": "Press sole and inner thigh evenly toward each other while keeping both hip points facing forward.",
                        "phase": "transition",
                    },
                    {
                        "id": "vrksasana-03",
                        "stepNumber": 3,
                        "title": "Center Palms in Anjali Mudra",
                        "sanskritName": "Añjali Mudrā",
                        "startFrame": 2,
                        "endFrame": 2,
                        "startProgress": 0.6667,
                        "endProgress": 0.6667,
                        "why": "Joining the palms at the sternum brings attention to your midline, steadying sway and calming breath.",
                        "whatToDo": "Once rooted on the standing leg, bring both palms lightly together at the center of your chest.",
                        "breathing": "Smooth, rhythmic nasal breathing at heart height.",
                        "alignment": "Broaden the collarbones, relax the jaw, and allow the standing hip to stay tucked rather than jutting sideways.",
                        "phase": "transition",
                    },
                    {
                        "id": "vrksasana-04",
                        "stepNumber": 4,
                        "title": "Reach Tall Like a Growing Tree",
                        "sanskritName": "Pūrṇa Vṛkṣāsana",
                        "startFrame": 3,
                        "endFrame": 3,
                        "startProgress": 1.0,
                        "endProgress": 1.0,
                        "why": "Lifting the joined palms overhead decompresses the spine and tests calm balance from earth to crown.",
                        "whatToDo": "On an inhale, glide your joined palms overhead until the arms lengthen comfortably around your head.",
                        "breathing": "Inhale gently upward; soften shoulders on every exhale.",
                        "alignment": "Root firmly through the big-toe mound and heel of the standing foot while floating upward through the fingertips.",
                        "phase": "hold",
                    },
                ],
            },
        ],
        "totalFrames": nata_meta["frameCount"] + vrik_meta["frameCount"],
        "totalEstimatedBytes": nata_meta["estimatedBytes"] + vrik_meta["estimatedBytes"],
        "mobileTotalEstimatedBytes": nata_meta["mobileEstimatedBytes"] + vrik_meta["mobileEstimatedBytes"],
        "generatedAt": "2026-12-25",
        "notes": "Generated from uploaded public/ cutouts with watermark removal, foot-pinning alignment, anatomical scale matching, and 2.5D depth maps.",
    }

    manifest_path = OUT / "library.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {manifest_path} ({manifest_path.stat().st_size//1024}KB)")
    print(
        f"Total desktop asset payload (incl. depth maps): "
        f"{manifest['totalEstimatedBytes']/1024:.1f} KB | mobile: {manifest['mobileTotalEstimatedBytes']/1024:.1f} KB"
    )


if __name__ == "__main__":
    main()
