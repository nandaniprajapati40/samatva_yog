import type {
  AsanaEntry,
  AsanaInstructionStep,
  FrameTransitionMode,
} from '../../types/asanaLibrary';
import { clamp, formatFrameUrl, smoothstep } from './sequenceMath';

export interface ResolvedAsanaStep {
  step: AsanaInstructionStep | null;
  stepIndex: number;
  stepProgress: number;
}

export interface KeyframeMorphState {
  mode: FrameTransitionMode;
  /** Primary 0-based keyframe index. */
  fromFrameIndex: number;
  /** Incoming 0-based keyframe index (null when crisp hold). */
  toFrameIndex: number | null;
  /** Eased cross-dissolve alpha (`0..1`) of `toFrameIndex`. */
  blend: number;
  /** `'hold'` during crisp pose dwell, `'transition'` during eased blend. */
  phase: 'hold' | 'transition';
  /** Subtle vertical glide offset (px) for outgoing frame (`-10..+10`). */
  fromTranslateY: number;
  /** Subtle vertical glide offset (px) for incoming frame (`-10..+10`). */
  toTranslateY: number;
  /** Subtle scale breathe for outgoing frame (`~0.988..1.012`). */
  fromScale: number;
  /** Subtle scale breathe for incoming frame (`~0.988..1.012`). */
  toScale: number;
  /** Outgoing layer opacity (`0..1`, prevents opaque flash on alpha cutouts). */
  fromAlpha: number;
  /** Incoming layer opacity (`0..1`). */
  toAlpha: number;
}

export const SPARSE_MORPH_THRESHOLD = 12;

/**
 * Resolves whether an asana uses direct dense scrubbing (`'sequence'`) or smooth
 * eased sparse-keyframe transitions (`'crossfade-morph'`).
 */
export function resolveTransitionMode(
  asana: AsanaEntry,
  override?: FrameTransitionMode
): FrameTransitionMode {
  if (override) return override;
  if (asana.media.transitionMode) return asana.media.transitionMode;
  return asana.media.frameCount > 0 && asana.media.frameCount <= SPARSE_MORPH_THRESHOLD
    ? 'crossfade-morph'
    : 'sequence';
}

/**
 * Deterministically maps continuous progress (`0..1`) across sparse studio keyframes into:
 * - brief crisp pose dwells (~22% of each transition interval, subtle breathing scale),
 * - fluid smoothstep optical cross-dissolves (~78% of each transition interval) with gentle directional glide.
 * Strictly symmetric: scrolling UP reverses the exact same eased curve with zero hysteresis.
 * In `reducedMotion`, snaps crisply to the active keyframe with zero scale/lift/blend.
 *
 * NOTE: Divides `[0, 1]` across `N - 1` transitions between frames `0 .. N - 1`, so:
 * - `progress === 0` lands crisply on Frame 0,
 * - every single wheel notch visibly glides & blends toward the next pose,
 * - `progress === 1` lands crisply on the final pose Frame `N - 1` with zero dead zone!
 */
export function resolveKeyframeMorphState(
  rawProgress: number,
  frameCount: number,
  reducedMotion = false,
  holdFraction = 0.22
): KeyframeMorphState {
  const safeCount = Math.max(0, Math.floor(frameCount));
  if (safeCount <= 1) {
    return {
      mode: 'crossfade-morph',
      fromFrameIndex: 0,
      toFrameIndex: null,
      blend: 0,
      phase: 'hold',
      fromTranslateY: 0,
      toTranslateY: 0,
      fromScale: 1,
      toScale: 1,
      fromAlpha: 1,
      toAlpha: 0,
    };
  }

  const progress = clamp(rawProgress, 0, 1);

  if (reducedMotion) {
    const idx = Math.round(progress * (safeCount - 1));
    return {
      mode: 'crossfade-morph',
      fromFrameIndex: idx,
      toFrameIndex: null,
      blend: 0,
      phase: 'hold',
      fromTranslateY: 0,
      toTranslateY: 0,
      fromScale: 1,
      toScale: 1,
      fromAlpha: 1,
      toAlpha: 0,
    };
  }

  // N - 1 active transitions covering progress [0, 1]: zero trailing dead zone on final frame!
  const intervals = safeCount - 1;
  const scaled = progress * intervals;
  const segIndex = Math.min(intervals - 1, Math.floor(scaled));
  const localT = clamp(scaled - segIndex, 0, 1);
  const safeHold = clamp(holdFraction, 0.08, 0.55);

  if (progress >= 1 - 1e-4) {
    return {
      mode: 'crossfade-morph',
      fromFrameIndex: safeCount - 1,
      toFrameIndex: null,
      blend: 0,
      phase: 'hold',
      fromTranslateY: 0,
      toTranslateY: 0,
      fromScale: 1.006,
      toScale: 1,
      fromAlpha: 1,
      toAlpha: 0,
    };
  }

  // Brief crisp dwell centered at the start of each keyframe interval (`0 .. safeHold`).
  if (localT <= safeHold) {
    const holdT = localT / safeHold;
    const easedHold = smoothstep(holdT);
    const breath = 0.992 + easedHold * 0.014;
    const subtleSettleY = (1 - easedHold) * 4 - easedHold * 2;
    return {
      mode: 'crossfade-morph',
      fromFrameIndex: segIndex,
      toFrameIndex: null,
      blend: 0,
      phase: 'hold',
      fromTranslateY: subtleSettleY,
      toTranslateY: 0,
      fromScale: breath,
      toScale: 1,
      fromAlpha: 1,
      toAlpha: 0,
    };
  }

  // Long fluid optical crossfade (`~78%` of interval) — every wheel notch visibly moves the practitioner!
  const linearBlend = clamp((localT - safeHold) / (1 - safeHold), 0, 1);
  const eased = smoothstep(linearBlend);

  return {
    mode: 'crossfade-morph',
    fromFrameIndex: segIndex,
    toFrameIndex: segIndex + 1,
    blend: eased,
    phase: 'transition',
    // Outgoing glides gently upward & expands slightly; incoming rises softly into center.
    fromTranslateY: -2 - eased * 12,
    toTranslateY: (1 - eased) * 14,
    fromScale: 1.006 + eased * 0.008,
    toScale: 0.986 + eased * 0.014,
    fromAlpha: 1 - eased,
    toAlpha: eased,
  };
}

/**
 * Maps sparse-keyframe continuous progress (`0..1`) onto the dominant 0-based keyframe index
 * synchronized with `resolveKeyframeMorphState`'s `N - 1` active intervals.
 */
export function mapMorphProgressToStepFrame(
  rawProgress: number,
  frameCount: number
): number {
  const safeCount = Math.max(0, Math.floor(frameCount));
  if (safeCount <= 1) return 0;
  return clamp(Math.round(clamp(rawProgress, 0, 1) * (safeCount - 1)), 0, safeCount - 1);
}

/**
 * Formats a public URL for a 0-based `frameOffset` inside an `AsanaEntry`.
 */
export function formatAsanaFrameUrl(
  asana: AsanaEntry,
  frameOffset: number,
  isMobile: boolean
): string {
  return formatFrameUrl(
    {
      id: asana.id,
      index: asana.index,
      title: asana.englishName,
      alt: asana.englishName,
      frameCount: asana.media.frameCount,
      frameStartIndex: asana.media.frameStartIndex ?? 1,
      fps: asana.media.fps,
      width: asana.media.width,
      height: asana.media.height,
      aspectRatio: asana.media.aspectRatio,
      scrollWeight: asana.scroll.scrollWeight,
      poster: asana.media.poster,
      mobilePoster: asana.media.mobilePoster,
      reducedMotionFrame: asana.media.reducedMotionFrame,
      framesPattern: asana.media.framesPattern,
      mobileFramesPattern: asana.media.mobileFramesPattern,
      frames: asana.media.frames,
      mobileFrames: asana.media.mobileFrames,
      videoSrc: asana.media.videoSrc,
      mobileVideoSrc: asana.media.mobileVideoSrc,
      focalPoint: asana.media.focalPoint,
      objectFit: asana.media.objectFit,
    },
    frameOffset,
    isMobile
  );
}

/**
 * Computes the scroll travel distance (in `vh`, excluding the sticky `100svh` stage)
 * for one asana section. Respects explicit `asana.scroll.recommendedVh` if present;
 * caps sparse `crossfade-morph` runways to a brisk ~58vh per transition (`120..210vh`)
 * so every scroll notch moves cleanly with zero dead zones!
 */
export function computeAsanaScrollVh(
  asana: AsanaEntry,
  defaultVhPerUnit = 180
): number {
  const isSparse = resolveTransitionMode(asana) === 'crossfade-morph';
  if (
    typeof asana.scroll.recommendedVh === 'number' &&
    Number.isFinite(asana.scroll.recommendedVh) &&
    asana.scroll.recommendedVh > 0
  ) {
    if (isSparse && asana.media.frameCount > 1) {
      const targetMax = Math.max(115, (asana.media.frameCount - 1) * 60);
      return Math.max(90, Math.min(asana.scroll.recommendedVh, targetMax));
    }
    return Math.max(60, asana.scroll.recommendedVh);
  }
  if (isSparse && asana.media.frameCount > 1) {
    return Math.max(105, Math.min(220, (asana.media.frameCount - 1) * 58));
  }
  const weight =
    Number.isFinite(asana.scroll.scrollWeight) && asana.scroll.scrollWeight > 0
      ? asana.scroll.scrollWeight
      : 1;
  return Math.max(60, weight * Math.max(60, defaultVhPerUnit));
}

/**
 * Maps normalized progress (`0..1`) deterministically to a 0-based frame index.
 * Strictly symmetric so scrolling down advances and scrolling up reverses identically.
 */
export function mapProgressToFrameIndex(
  progress: number,
  frameCount: number
): number {
  if (frameCount <= 1) return 0;
  return Math.round(clamp(progress, 0, 1) * (frameCount - 1));
}

/**
 * Deterministically resolves the active instruction step for a given exact frame
 * index and normalized progress (`0..1`). Works identically forward and backward!
 */
export function resolveActiveStep(
  steps: AsanaInstructionStep[],
  frameIndex: number,
  progress: number
): ResolvedAsanaStep {
  if (!steps || steps.length === 0) {
    return { step: null, stepIndex: -1, stepProgress: 0 };
  }

  const ordered = steps
    .map((step, originalIndex) => ({ step, originalIndex }))
    .sort((a, b) => a.step.startFrame - b.step.startFrame || a.step.stepNumber - b.step.stepNumber);

  const safeProgress = clamp(progress, 0, 1);

  // 1. Exact inclusive frame range match (authoritative).
  let matchIdx = ordered.findIndex(
    ({ step }) => frameIndex >= step.startFrame && frameIndex <= step.endFrame
  );

  // 2. Fallback to normalized progress range if frames have a 1-frame gap or video-only mode.
  if (matchIdx === -1) {
    matchIdx = ordered.findIndex(
      ({ step }) => safeProgress >= step.startProgress && safeProgress <= step.endProgress
    );
  }

  // 3. Clamp to closest boundary step.
  if (matchIdx === -1) {
    if (frameIndex < ordered[0].step.startFrame) {
      matchIdx = 0;
    } else if (frameIndex > ordered[ordered.length - 1].step.endFrame) {
      matchIdx = ordered.length - 1;
    } else {
      // Pick the latest step whose startFrame <= frameIndex (gap falls cleanly to preceding stage).
      matchIdx = 0;
      for (let i = 0; i < ordered.length; i += 1) {
        if (ordered[i].step.startFrame <= frameIndex) {
          matchIdx = i;
        }
      }
    }
  }

  const matched = ordered[matchIdx];
  const { step } = matched;
  const frameSpan = step.endFrame - step.startFrame;
  let stepProgress = 0;

  if (frameSpan > 0) {
    stepProgress = clamp((frameIndex - step.startFrame) / frameSpan, 0, 1);
  } else {
    const progressSpan = step.endProgress - step.startProgress;
    stepProgress =
      progressSpan > 1e-6
        ? clamp((safeProgress - step.startProgress) / progressSpan, 0, 1)
        : 1;
  }

  return {
    step,
    stepIndex: matched.originalIndex,
    stepProgress,
  };
}

/**
 * Resolves a normalized progress (`0..1`) within an asana from an optional
 * step number, frame index, or explicit progress value.
 */
export function resolveAsanaTargetProgress(
  asana: AsanaEntry,
  options: { stepNumber?: number; frameIndex?: number; progress?: number } = {}
): number {
  if (typeof options.progress === 'number' && Number.isFinite(options.progress)) {
    return clamp(options.progress, 0, 1);
  }
  const mode = resolveTransitionMode(asana);
  const frameCount = asana.media.frameCount;

  if (typeof options.frameIndex === 'number' && Number.isFinite(options.frameIndex)) {
    if (frameCount <= 1) return 0;
    if (mode === 'crossfade-morph') {
      return clamp(options.frameIndex / (frameCount - 1), 0, 1);
    }
    return clamp(options.frameIndex / (frameCount - 1), 0, 1);
  }
  if (typeof options.stepNumber === 'number') {
    const step = asana.steps.find((s) => s.stepNumber === options.stepNumber);
    if (step) {
      if (mode === 'crossfade-morph' && frameCount > 1) {
        return clamp(step.startFrame / (frameCount - 1), 0, 1);
      }
      if (Number.isFinite(step.startProgress)) {
        return clamp(step.startProgress, 0, 1);
      }
      if (frameCount > 1) {
        return clamp(step.startFrame / (frameCount - 1), 0, 1);
      }
    }
  }
  return 0;
}

/**
 * Builds a direction-biased preload queue within a single asana (`chapterId === asana.id`).
 */
export function computeAsanaPreloadTargets(
  asana: AsanaEntry,
  frameIndex: number,
  ahead: number,
  behind: number,
  direction: 1 | -1 | 0
): Array<{ chapterId: string; frameIndex: number; priority: number }> {
  const frameCount = asana.media.frameCount;
  if (frameCount <= 0) return [];

  const safeIdx = clamp(Math.round(frameIndex), 0, frameCount - 1);
  const seen = new Set<number>();
  const targets: Array<{ chapterId: string; frameIndex: number; priority: number }> = [];

  const push = (idx: number, priority: number) => {
    if (idx < 0 || idx >= frameCount || seen.has(idx)) return;
    seen.add(idx);
    targets.push({ chapterId: asana.id, frameIndex: idx, priority });
  };

  push(safeIdx, 0);

  const forwardFirst = direction >= 0;
  const aheadCount = Math.max(0, Math.floor(ahead));
  const behindCount = Math.max(0, Math.floor(behind));
  const maxDist = Math.max(aheadCount, behindCount);

  for (let d = 1; d <= maxDist; d += 1) {
    const primary = forwardFirst ? d : -d;
    const secondary = -primary;
    if (d <= aheadCount) {
      push(safeIdx + primary, d);
    }
    if (d <= behindCount) {
      push(safeIdx + secondary, d + 0.5);
    }
  }

  return targets;
}
