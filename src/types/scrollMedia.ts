import type { ReactNode } from 'react';

/**
 * Normalized 0..1 focal point anchor inside a frame/poster.
 * `{ x: 0.5, y: 0.5 }` centers the crop; `{ x: 0.5, y: 0.2 }` favors the head/upper body.
 */
export interface FocalPoint {
  x: number;
  y: number;
}

export type StageObjectFit = 'cover' | 'contain';
export type ChapterTransition = 'dissolve' | 'cut';
export type MediaStrategy = 'sequence' | 'video' | 'hybrid';

/**
 * Light-theme palette extracted directly from `public/logo.jpeg`.
 */
export interface ScrollBrandPalette {
  /** Primary page/stage background (e.g. crisp ivory/white). */
  background: string;
  /** Secondary soft cream/warm beige surface. */
  surface: string;
  /** Optional subtle alternate surface tint. */
  surfaceMuted?: string;
  /** Primary dark editorial ink for >= 4.5:1 contrast. */
  ink: string;
  /** Secondary muted ink for captions/indices. */
  inkMuted?: string;
  /** Primary brand accent hex from logo. */
  accent: string;
  /** Secondary softer brand accent hex from logo. */
  accentSoft?: string;
  /** Fine hairline/border hex. */
  hairline?: string;
  /** Optional raw logo canvas background hex for seamless blending. */
  logoBackground?: string;
}

/**
 * Optional serene still photo metadata (e.g. ClosingQuiet portrait).
 */
export interface ScrollStillAsset {
  src: string;
  mobileSrc?: string;
  alt: string;
  width: number;
  height: number;
  aspectRatio?: number;
  focalPoint?: FocalPoint;
  objectFit?: StageObjectFit;
}

/**
 * Opening hero asset metadata for instant LCP paint before sequence frames load.
 */
export interface ScrollHeroAsset {
  poster: string;
  mobilePoster?: string;
  alt: string;
  width: number;
  height: number;
  aspectRatio: number;
  focalPoint?: FocalPoint;
  objectFit?: StageObjectFit;
  /** Optional curated portrait recommended for the quiet closing section. */
  closingPortrait?: ScrollStillAsset;
}

/**
 * One chronological yoga pose/movement chapter in `public/scroll-media/manifest.json`.
 */
export interface ScrollChapter {
  /** Stable unique slug used for anchors, React keys, and scroll-to-chapter navigation. */
  id: string;
  /** 0-based chronological index. UI may display `index + 1`. */
  index: number;
  /** Short English title (e.g. "Grounding Breath"). */
  title: string;
  /** Optional Sanskrit pose name (e.g. "Tadasana"). */
  sanskrit?: string;
  /** Optional brief editorial caption or alignment note. */
  caption?: string;
  /** Optional short breath cue (e.g. "Slow inhale"). */
  breathCue?: string;
  /** Accessible description of the real pose/movement shown in this chapter. */
  alt: string;
  /**
   * Number of sequence frames in this chapter.
   * Set to `0` if the chapter is video-only (`videoSrc` scrubbing fallback).
   */
  frameCount: number;
  /**
   * First frame index in `framesPattern` filenames.
   * Defaults to `1` (e.g. `frame_0001.webp` .. `frame_0048.webp`).
   */
  frameStartIndex?: number;
  /** Nominal playback FPS of the sampled sequence (informational & pacing hint). */
  fps: number;
  /** Natural pixel width of desktop frames (after rotation metadata is baked in). */
  width: number;
  /** Natural pixel height of desktop frames (after rotation metadata is baked in). */
  height: number;
  /** Exact `width / height` ratio of the desktop media. */
  aspectRatio: number;
  /** Optional mobile frame natural width. */
  mobileWidth?: number;
  /** Optional mobile frame natural height. */
  mobileHeight?: number;
  /**
   * Relative scroll duration weight for this chapter (`1.0` = default viewport span).
   * Larger values give a pose/movement more scroll travel for smoother pacing.
   */
  scrollWeight: number;
  /** Instant poster URL shown while frames load or as an error/fallback frame. */
  poster: string;
  /** Optional mobile-sized poster URL. */
  mobilePoster?: string;
  /** Optional curated still displayed in `prefers-reduced-motion: reduce` mode. */
  reducedMotionFrame?: string;
  /**
   * URL pattern for desktop frames.
   * Canonical token: `{index:04d}` (also accepts `{index}` and printf-style `%04d`).
   * Example: `"/scroll-media/seq-01-grounding/desktop/frame_{index:04d}.webp"`
   */
  framesPattern?: string;
  /** Optional lighter mobile WebP sequence URL pattern using the same token format. */
  mobileFramesPattern?: string;
  /** Optional explicit ordered frame URL list (overrides pattern if present). */
  frames?: string[];
  /** Optional explicit mobile frame URL list. */
  mobileFrames?: string[];
  /** Optional Approach A fallback MP4 URL (intra-keyframe encoded, no autoplay). */
  videoSrc?: string;
  /** Optional mobile MP4 URL. */
  mobileVideoSrc?: string;
  /** Preferred framing anchor so subject head/face/feet stay protected. */
  focalPoint?: FocalPoint;
  /** Per-chapter framing mode. Defaults to `'contain'` to preserve full-body pose visibility. */
  objectFit?: StageObjectFit;
  /** Optional per-chapter background tint (defaults to `manifest.brandPalette.background`). */
  backgroundColor?: string;
  /** Transition style into the next chapter. Defaults to `'dissolve'`. */
  transitionAfter?: ChapterTransition;
  /** Optional override for boundary dissolve overlap fraction (`0..0.3`). */
  transitionOverlap?: number;
  /** Traceability metadata for the original real source asset. */
  sourceFile?: string;
  /** Estimated desktop byte size for this chapter (bytes). */
  estimatedBytes?: number;
  /** Estimated mobile byte size for this chapter (bytes). */
  mobileEstimatedBytes?: number;
}

/**
 * Root contract for `public/scroll-media/manifest.json`.
 */
export interface ScrollMediaManifest {
  /** Schema version (e.g. "1.0.0"). */
  version: string;
  /** Dominant media approach used by the processed assets. */
  strategy: MediaStrategy;
  /** Palette sampled from `public/logo.jpeg`. */
  brandPalette: ScrollBrandPalette;
  /** Hero opening media metadata for instant LCP. */
  hero: ScrollHeroAsset;
  /** Total frame count summed across all chapters. */
  totalFrames: number;
  /** Chronological ordered list of pose/movement chapters. */
  chapters: ScrollChapter[];
  /** Optional total desktop payload estimate (bytes). */
  totalEstimatedBytes?: number;
  /** Optional total mobile payload estimate (bytes). */
  mobileTotalEstimatedBytes?: number;
  /** Optional generation timestamp (ISO 8601). */
  generatedAt?: string;
  /** Optional processing notes. */
  notes?: string;
}

/**
 * Computed scroll timeline range for a chapter along normalized `0..1` stage progress.
 */
export interface ChapterTimeline {
  chapter: ScrollChapter;
  index: number;
  start: number;
  end: number;
  weight: number;
  /** Normalized overlap fraction into the next chapter boundary. */
  transitionOverlap: number;
  transitionAfter: ChapterTransition;
}

/**
 * Live scroll state reported by `SequenceStage` to overlays, progress bars, and nav cues.
 */
export interface ScrollStageState {
  /** Overall normalized stage progress (`0..1`). */
  progress: number;
  /** Scroll direction (`1` down, `-1` up, `0` idle/initial). */
  direction: 1 | -1 | 0;
  /** Currently dominant chapter. */
  activeChapter: ScrollChapter;
  /** Index of the active chapter in `manifest.chapters`. */
  activeChapterIndex: number;
  /** Normalized progress within the active chapter (`0..1`). */
  chapterProgress: number;
  /** Current 0-based frame offset inside the active chapter. */
  activeFrameIndex: number;
  /** Actually rendered frame offset (may differ momentarily while nearest frame holds). */
  renderedFrameIndex: number;
  /** Secondary chapter during a boundary cross-dissolve, or `null`. */
  transitionChapter: ScrollChapter | null;
  /** Blend alpha (`0..1`) of the incoming transition chapter. */
  transitionAlpha: number;
  /** True when the stage is actively pinned/in view. */
  isActive: boolean;
  /** True when `prefers-reduced-motion: reduce` is active. */
  isReducedMotion: boolean;
  /** True when using `<video>` fallback rather than `<canvas>` image sequences. */
  isVideoFallback: boolean;
  /** True when the stage fell back to static posters due to media/canvas failure. */
  isPosterFallback: boolean;
  /** Computed chapter timelines for chapter jump/indicator alignment. */
  timelines: ChapterTimeline[];
}

/**
 * Live frame preloading & hero readiness state reported by `SequenceStage`.
 */
export interface ScrollLoadState {
  /** True once the hero poster OR initial frame of chapter 0 is painted cleanly. */
  heroReady: boolean;
  /** Progress (`0..1`) of the hero/initial chapter preload window. */
  heroProgress: number;
  /** Total decoded/loaded frames currently cached or completed. */
  loadedCount: number;
  /** Currently cached bitmap count held in memory. */
  cachedCount: number;
  /** Maximum frame cache capacity for the active device class. */
  cacheLimit: number;
  /** Total frames across all sequence chapters. */
  totalFrames: number;
  /** Fraction (`0..1`) of all frames loaded at least once (may be lower after eviction). */
  overallProgress: number;
  /** Per-chapter loaded-count lookup (chapter.id -> count loaded). */
  loadedByChapter: Record<string, number>;
  /** True when the active viewport is treated as mobile. */
  isMobile: boolean;
  /** Count of frame fetch/decode errors encountered. */
  errorCount: number;
}

export interface ScrollToOptions {
  offset?: number;
  immediate?: boolean;
  duration?: number;
}

export interface ScrollEngineContextValue {
  /** True when Lenis smooth scroll is active. */
  isSmoothActive: boolean;
  /** True when reduced-motion mode is active (Lenis bypassed). */
  isReducedMotion: boolean;
  /** Programmatically scroll to a Y offset, selector, or DOM element. */
  scrollTo: (target: number | string | HTMLElement, options?: ScrollToOptions) => void;
  /** Programmatically scroll to the start or normalized offset of a chapter by `chapter.id`. */
  scrollToChapter: (
    chapterId: string,
    options?: { progressWithinChapter?: number; offset?: number; immediate?: boolean }
  ) => void;
  /** Called internally by `SequenceStage` to expose chapter scroll coordinates. */
  registerChapterResolver: (
    resolver: (chapterId: string, progressWithinChapter?: number) => number | null
  ) => () => void;
  /** Refresh GSAP ScrollTrigger positions after dynamic layout changes. */
  refresh: () => void;
}

export interface ScrollProviderProps {
  children: ReactNode;
  /** Enable Lenis smooth scroll synced with GSAP ScrollTrigger (default `true`). */
  enabled?: boolean;
  /** Lenis damping lerp (`0..1`, default `0.09`). */
  lerp?: number;
  /** Optional explicit Lenis duration in seconds (overrides lerp when set). */
  duration?: number;
  /** Mouse wheel multiplier (default `1`). */
  wheelMultiplier?: number;
  /** Touch multiplier (default `1.2`). */
  touchMultiplier?: number;
  /** Automatically bypass Lenis when `prefers-reduced-motion: reduce` is active (default `true`). */
  respectReducedMotion?: boolean;
}

export interface SequenceStageProps {
  /** Loaded manifest from `public/scroll-media/manifest.json`. */
  manifest: ScrollMediaManifest;
  /** DOM id for the outer scroll runway section. */
  id?: string;
  /** Viewport heights scrolled per `scrollWeight: 1.0` chapter (default `115`). */
  scrollVhPerUnit?: number;
  /** Default cross-dissolve fraction across chapter boundaries (`0..0.3`, default `0.12`). */
  transitionOverlap?: number;
  /** Default canvas object fit if a chapter does not specify `objectFit` (default `'contain'`). */
  defaultObjectFit?: StageObjectFit;
  /** GSAP ScrollTrigger scrub value (`true` for instant 1:1, or seconds like `0.2` for silkiness). */
  scrub?: number | boolean;
  /** Maximum canvas backing-store DPR (default `2`). */
  maxDpr?: number;
  /** Frames to preload ahead of current scroll direction (defaults: desktop 14, mobile 8). */
  preloadAhead?: number;
  /** Frames to keep/preload behind current scroll position (defaults: desktop 6, mobile 4). */
  preloadBehind?: number;
  /** Max decoded bitmaps/images kept in memory (defaults: desktop 64, mobile 42). */
  maxCachedFrames?: number;
  /** Viewport width breakpoint for selecting mobile assets & tighter memory caps (default `768`). */
  mobileBreakpointPx?: number;
  /** Override stage background color (defaults to `manifest.brandPalette.background`). */
  backgroundColor?: string;
  /** Optional class name for the outer scroll runway section. */
  className?: string;
  /** Optional class name for the sticky/pinned visual viewport container. */
  stageClassName?: string;
  /** Optional aria-label for the sequence stage region. */
  ariaLabel?: string;
  /** Callback fired when scroll progress, active chapter, or frame index updates. */
  onProgress?: (state: ScrollStageState) => void;
  /** Callback fired as frames preload and cache state updates. */
  onLoadProgress?: (state: ScrollLoadState) => void;
  /** Callback fired once hero poster/first frame is painted and ready. */
  onHeroReady?: () => void;
  /** Callback fired on recoverable manifest/frame/video errors. */
  onError?: (error: Error, context?: { chapterId?: string; frameIndex?: number }) => void;
  /** Overlay content rendered above the stage canvas (unobstructive editorial HUD/hero text). */
  children?: ReactNode | ((state: ScrollStageState, load: ScrollLoadState) => ReactNode);
  /** Optional explicit reduced-motion override (defaults to `MotionContext` / media query). */
  reducedMotion?: boolean;
}

export interface VideoScrubStageProps {
  /** Desktop intra-keyframe MP4 source URL (no autoplay). */
  src: string;
  /** Optional mobile MP4 source URL. */
  mobileSrc?: string;
  /** Instant poster image shown before video metadata is ready. */
  poster?: string;
  /** Accessible label describing the real footage. */
  alt?: string;
  /** Normalized scrub progress (`0..1`). */
  progress: number;
  /** Framing mode (default `'contain'`). */
  objectFit?: StageObjectFit;
  /** Anchor focal point for `'cover'` framing (default `{ x: 0.5, y: 0.5 }`). */
  focalPoint?: FocalPoint;
  /** Optional container background color. */
  backgroundColor?: string;
  /** Blend opacity (`0..1`, default `1`). */
  opacity?: number;
  /** Toggle visibility/active seeking (default `true`). */
  active?: boolean;
  /** Class name for the wrapper element. */
  className?: string;
  /** Viewport width breakpoint for `mobileSrc` (default `768`). */
  mobileBreakpointPx?: number;
  /** Fired once metadata loads and frame 0 is seekable. */
  onReady?: () => void;
  /** Fired if video fails to load or decode. */
  onError?: (error: Error) => void;
}
