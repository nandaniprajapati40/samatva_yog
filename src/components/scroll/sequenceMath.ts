import type {
  ChapterTimeline,
  FocalPoint,
  ScrollChapter,
  StageObjectFit,
} from '../../types/scrollMedia';

export const FRAME_KEY_SEP = '::';

export interface FrameTarget {
  chapterId: string;
  frameIndex: number;
  priority: number;
}

export interface ResolvedScrollFrame {
  progress: number;
  activeTimeline: ChapterTimeline;
  activeChapterIndex: number;
  chapterProgress: number;
  activeFrameIndex: number;
  transitionTimeline: ChapterTimeline | null;
  transitionFrameIndex: number;
  transitionAlpha: number;
}

export interface DrawRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function isMobileViewport(width: number, breakpointPx = 768): boolean {
  return width < breakpointPx;
}

export function makeFrameKey(chapterId: string, frameIndex: number): string {
  return `${chapterId}${FRAME_KEY_SEP}${frameIndex}`;
}

export function parseFrameKey(key: string): { chapterId: string; frameIndex: number } | null {
  const idx = key.lastIndexOf(FRAME_KEY_SEP);
  if (idx <= 0) return null;
  const chapterId = key.slice(0, idx);
  const frameIndex = Number.parseInt(key.slice(idx + FRAME_KEY_SEP.length), 10);
  if (!Number.isInteger(frameIndex) || frameIndex < 0) return null;
  return { chapterId, frameIndex };
}

/**
 * Formats a public URL for a 0-based `frameOffset` inside `chapter`.
 * Supports explicit frame lists, `{index:04d}`, `{index}`, and printf `%04d`/`%d`.
 */
export function formatFrameUrl(
  chapter: ScrollChapter,
  frameOffset: number,
  isMobile: boolean
): string {
  const maxOffset = Math.max(0, chapter.frameCount - 1);
  const safeOffset = clamp(Math.round(frameOffset), 0, maxOffset);

  if (isMobile && chapter.mobileFrames && chapter.mobileFrames.length > 0) {
    return chapter.mobileFrames[Math.min(safeOffset, chapter.mobileFrames.length - 1)];
  }
  if (chapter.frames && chapter.frames.length > 0) {
    return chapter.frames[Math.min(safeOffset, chapter.frames.length - 1)];
  }

  const pattern =
    (isMobile && chapter.mobileFramesPattern) || chapter.framesPattern || '';
  if (!pattern) {
    return isMobile && chapter.mobilePoster ? chapter.mobilePoster : chapter.poster;
  }

  const startIndex = chapter.frameStartIndex ?? 1;
  const fileIndex = startIndex + safeOffset;

  return pattern
    .replace(/\{index:0(\d+)d\}/g, (_match, widthStr: string) =>
      String(fileIndex).padStart(Number.parseInt(widthStr, 10), '0')
    )
    .replace(/\{index\}/g, String(fileIndex))
    .replace(/%0(\d+)d/g, (_match, widthStr: string) =>
      String(fileIndex).padStart(Number.parseInt(widthStr, 10), '0')
    )
    .replace(/%d/g, String(fileIndex));
}

/**
 * Computes contiguous normalized `[start, end]` scroll timelines for all chapters.
 */
export function buildChapterTimelines(
  chapters: ScrollChapter[],
  defaultOverlap = 0.12
): ChapterTimeline[] {
  if (chapters.length === 0) return [];

  const safeDefaultOverlap = clamp(defaultOverlap, 0, 0.3);
  const weights = chapters.map((chapter) =>
    Number.isFinite(chapter.scrollWeight) && chapter.scrollWeight > 0
      ? chapter.scrollWeight
      : 1
  );
  const totalWeight = weights.reduce((acc, w) => acc + w, 0) || 1;

  let cursor = 0;
  return chapters.map((chapter, index) => {
    const weight = weights[index];
    const span = weight / totalWeight;
    const start = cursor;
    const end = index === chapters.length - 1 ? 1 : start + span;
    cursor = end;

    const overlapRaw =
      typeof chapter.transitionOverlap === 'number'
        ? chapter.transitionOverlap
        : safeDefaultOverlap;

    return {
      chapter,
      index,
      start,
      end,
      weight,
      transitionOverlap: clamp(overlapRaw, 0, 0.3),
      transitionAfter: chapter.transitionAfter ?? 'dissolve',
    };
  });
}

/**
 * Deterministically maps global stage scroll progress (`0..1`) onto active chapter,
 * exact frame index, and optional cross-dissolve transition into the next chapter.
 * Scrolling up reverses smoothly with zero state hysteresis or discontinuities.
 */
export function resolveScrollFrameState(
  rawProgress: number,
  timelines: ChapterTimeline[]
): ResolvedScrollFrame | null {
  if (timelines.length === 0) return null;

  const progress = clamp(rawProgress, 0, 1);

  let activeIdx = timelines.length - 1;
  for (let i = 0; i < timelines.length; i += 1) {
    const tl = timelines[i];
    if (progress < tl.end || i === timelines.length - 1) {
      activeIdx = i;
      break;
    }
  }

  const activeTimeline = timelines[activeIdx];
  const span = Math.max(activeTimeline.end - activeTimeline.start, 1e-6);
  const chapterProgress = clamp((progress - activeTimeline.start) / span, 0, 1);

  const frameCount = Math.max(0, activeTimeline.chapter.frameCount);
  const activeFrameIndex =
    frameCount > 1 ? Math.round(chapterProgress * (frameCount - 1)) : 0;

  let transitionTimeline: ChapterTimeline | null = null;
  let transitionFrameIndex = 0;
  let transitionAlpha = 0;

  const nextTimeline = timelines[activeIdx + 1];
  if (
    nextTimeline &&
    activeTimeline.transitionAfter === 'dissolve' &&
    activeTimeline.transitionOverlap > 0
  ) {
    const overlapStart = 1 - activeTimeline.transitionOverlap;
    if (chapterProgress > overlapStart) {
      const linearAlpha =
        (chapterProgress - overlapStart) / activeTimeline.transitionOverlap;
      transitionTimeline = nextTimeline;
      transitionFrameIndex = 0;
      transitionAlpha = smoothstep(linearAlpha);
    }
  }

  return {
    progress,
    activeTimeline,
    activeChapterIndex: activeIdx,
    chapterProgress,
    activeFrameIndex,
    transitionTimeline,
    transitionFrameIndex,
    transitionAlpha,
  };
}

/**
 * Generates a prioritized bidirectional preload queue centered around the current
 * resolved frame. Current and transition frames come first, followed by frames
 * ahead in the active scroll direction, then behind, then adjacent chapter anchors.
 */
export function computePreloadTargets(
  resolved: ResolvedScrollFrame,
  timelines: ChapterTimeline[],
  ahead: number,
  behind: number,
  direction: 1 | -1 | 0
): FrameTarget[] {
  const seen = new Set<string>();
  const targets: FrameTarget[] = [];

  const pushTarget = (chapterId: string, frameIndex: number, frameCount: number, priority: number) => {
    if (frameCount <= 0) return;
    if (frameIndex < 0 || frameIndex >= frameCount) return;
    const key = makeFrameKey(chapterId, frameIndex);
    if (seen.has(key)) return;
    seen.add(key);
    targets.push({ chapterId, frameIndex, priority });
  };

  const activeChapter = resolved.activeTimeline.chapter;
  const activeCount = activeChapter.frameCount;

  // 1. Exact target frames currently visible on canvas.
  pushTarget(activeChapter.id, resolved.activeFrameIndex, activeCount, 0);

  if (resolved.transitionTimeline) {
    pushTarget(
      resolved.transitionTimeline.chapter.id,
      resolved.transitionFrameIndex,
      resolved.transitionTimeline.chapter.frameCount,
      0
    );
  }

  const forwardFirst = direction >= 0;
  const aheadCount = Math.max(0, Math.floor(ahead));
  const behindCount = Math.max(0, Math.floor(behind));
  const maxDistance = Math.max(aheadCount, behindCount);

  // 2. Interleaved bidirectional window biased toward scroll direction.
  for (let d = 1; d <= maxDistance; d += 1) {
    const primaryStep = forwardFirst ? d : -d;
    const secondaryStep = -primaryStep;

    if (d <= aheadCount) {
      pushTarget(activeChapter.id, resolved.activeFrameIndex + primaryStep, activeCount, d);
    }
    if (d <= behindCount) {
      pushTarget(
        activeChapter.id,
        resolved.activeFrameIndex + secondaryStep,
        activeCount,
        d + 0.5
      );
    }
  }

  // 3. Adjacent chapter boundary warmup (lazy per-chapter loading).
  const activeIdx = resolved.activeChapterIndex;
  const nextTimeline = timelines[activeIdx + 1];
  if (nextTimeline && nextTimeline.chapter.frameCount > 0) {
    const remaining = Math.max(0, activeCount - 1 - resolved.activeFrameIndex);
    const shouldPrefetchNext =
      resolved.chapterProgress >= 0.45 || remaining <= Math.max(aheadCount, 6);
    if (shouldPrefetchNext) {
      const nextWarmCount = Math.min(
        nextTimeline.chapter.frameCount,
        Math.max(2, Math.ceil(aheadCount * 0.5))
      );
      for (let i = 0; i < nextWarmCount; i += 1) {
        pushTarget(
          nextTimeline.chapter.id,
          i,
          nextTimeline.chapter.frameCount,
          aheadCount + 2 + i
        );
      }
    } else {
      // Always warm frame 0 of the next chapter softly so transition never flashes.
      pushTarget(nextTimeline.chapter.id, 0, nextTimeline.chapter.frameCount, aheadCount + 10);
    }
  }

  const prevTimeline = timelines[activeIdx - 1];
  if (prevTimeline && prevTimeline.chapter.frameCount > 0) {
    const shouldPrefetchPrev =
      direction < 0 || resolved.chapterProgress <= 0.35 || resolved.activeFrameIndex <= behindCount;
    if (shouldPrefetchPrev) {
      const prevCount = prevTimeline.chapter.frameCount;
      const prevWarmCount = Math.min(prevCount, Math.max(2, Math.ceil(behindCount * 0.6)));
      for (let i = 0; i < prevWarmCount; i += 1) {
        pushTarget(
          prevTimeline.chapter.id,
          prevCount - 1 - i,
          prevCount,
          aheadCount + 3 + i
        );
      }
    }
  }

  return targets;
}

/**
 * Finds the closest already-loaded frame index in a chapter so canvas NEVER flashes blank.
 * Breaks ties toward the earlier frame (`target - distance`) to prevent premature forward jumps.
 */
export function findNearestLoadedFrame(
  targetFrame: number,
  frameCount: number,
  isLoaded: (frameIndex: number) => boolean
): number | null {
  if (frameCount <= 0) return null;
  const clampedTarget = clamp(Math.round(targetFrame), 0, frameCount - 1);
  if (isLoaded(clampedTarget)) return clampedTarget;

  const maxDist = Math.max(clampedTarget, frameCount - 1 - clampedTarget);
  for (let d = 1; d <= maxDist; d += 1) {
    const prev = clampedTarget - d;
    if (prev >= 0 && isLoaded(prev)) return prev;
    const next = clampedTarget + d;
    if (next < frameCount && isLoaded(next)) return next;
  }

  return null;
}

/**
 * Computes destination drawing rectangle preserving exact source aspect ratio (zero stretch).
 * For `'cover'`, shifts framing toward `focalPoint` without ever exposing blank borders.
 */
export function computeDrawRect(
  srcWidth: number,
  srcHeight: number,
  destWidth: number,
  destHeight: number,
  objectFit: StageObjectFit = 'contain',
  focalPoint?: FocalPoint
): DrawRect {
  if (srcWidth <= 0 || srcHeight <= 0 || destWidth <= 0 || destHeight <= 0) {
    return { dx: 0, dy: 0, dw: 0, dh: 0 };
  }

  const srcAspect = srcWidth / srcHeight;
  const destAspect = destWidth / destHeight;

  const fx = clamp(focalPoint?.x ?? 0.5, 0, 1);
  const fy = clamp(focalPoint?.y ?? 0.5, 0, 1);

  let dw: number;
  let dh: number;

  if (objectFit === 'cover') {
    if (srcAspect > destAspect) {
      dh = destHeight;
      dw = dh * srcAspect;
    } else {
      dw = destWidth;
      dh = dw / srcAspect;
    }
    const dx = (destWidth - dw) * fx;
    const dy = (destHeight - dh) * fy;
    return { dx, dy, dw, dh };
  }

  // 'contain': full subject stays visible with zero clipping or stretching.
  if (srcAspect > destAspect) {
    dw = destWidth;
    dh = dw / srcAspect;
  } else {
    dh = destHeight;
    dw = dh * srcAspect;
  }
  return {
    dx: (destWidth - dw) * 0.5,
    dy: (destHeight - dh) * 0.5,
    dw,
    dh,
  };
}

/**
 * Maps a chapter's internal normalized offset onto the global scroll stage progress (`0..1`).
 */
export function resolveChapterGlobalProgress(
  timelines: ChapterTimeline[],
  chapterId: string,
  progressWithinChapter = 0
): number | null {
  const tl = timelines.find((item) => item.chapter.id === chapterId);
  if (!tl) return null;
  const span = tl.end - tl.start;
  return clamp(tl.start + span * clamp(progressWithinChapter, 0, 1), 0, 1);
}

/**
 * Total scroll distance (in viewport-height units) excluding the sticky 100svh viewport itself.
 */
export function computeScrollTravelVh(
  timelines: ChapterTimeline[],
  scrollVhPerUnit = 115
): number {
  const totalWeight = timelines.reduce((sum, tl) => sum + tl.weight, 0);
  const safePerUnit = Math.max(40, scrollVhPerUnit);
  return Math.max(0, totalWeight * safePerUnit);
}
