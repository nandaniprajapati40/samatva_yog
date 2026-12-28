import type { ReactNode, RefObject } from 'react';
import type {
  ChapterTransition,
  FocalPoint,
  MediaStrategy,
  ScrollBrandPalette,
  ScrollHeroAsset,
  StageObjectFit,
} from './scrollMedia';

/**
 * Standard extensible yoga pose category identifiers.
 * New custom categories can be added in `library.json` without changing engine code.
 */
export type StandardAsanaCategoryId =
  | 'standing'
  | 'sitting'
  | 'balancing'
  | 'forward-bends'
  | 'backward-bends'
  | 'twisting'
  | 'prone'
  | 'supine'
  | 'relaxation'
  | 'advanced';

export type AsanaCategoryId = StandardAsanaCategoryId | (string & {});

export interface AsanaCategory {
  id: AsanaCategoryId;
  label: string;
  sanskritLabel?: string;
  description?: string;
  order?: number;
}

export type AsanaStepPhase = 'entry' | 'hold' | 'transition' | 'return';

export type VideoAlphaFormat = 'vp9-yuva' | 'hevc-alpha' | 'none' | (string & {});

export type FrameTransitionMode = 'sequence' | 'crossfade-morph';

/**
 * One frame-mapped movement stage inside an asana sequence.
 * `startFrame` / `endFrame` are 0-based inclusive offsets in `[0, media.frameCount - 1]`.
 */
export interface AsanaInstructionStep {
  id: string;
  /** 1-based display step number. */
  stepNumber: number;
  title: string;
  sanskritName?: string;
  englishName?: string;
  /** 0-based inclusive starting frame index. */
  startFrame: number;
  /** 0-based inclusive ending frame index. */
  endFrame: number;
  /** Normalized starting progress (`0..1`) within this asana. */
  startProgress: number;
  /** Normalized ending progress (`0..1`) within this asana. */
  endProgress: number;
  /** Short reason explaining why this step is performed. */
  why?: string;
  /** Clear, concise action guidance matching this exact movement stage. */
  whatToDo: string;
  /** Synchronized breath instruction for this stage. */
  breathing: string;
  /** Key body-alignment cues to keep the pose safe and grounded. */
  alignment: string;
  phase?: AsanaStepPhase;
}

export interface AsanaMedia {
  strategy: MediaStrategy;
  /** True when frames/video carry a true transparent alpha channel (background removed). */
  hasAlpha: boolean;
  /** Total dense frame count (0 if video-only). */
  frameCount: number;
  /** Starting file index substituted into `framesPattern` (defaults to `1`, i.e. `frame_0001.webp`). */
  frameStartIndex?: number;
  /** Effective sampled frame rate (fps). */
  fps: number;
  /** Source clip duration in seconds after trimming. */
  durationSec?: number;
  /** Natural desktop frame width in pixels (fixed canvas per asana, zero jitter). */
  width: number;
  /** Natural desktop frame height in pixels. */
  height: number;
  mobileWidth?: number;
  mobileHeight?: number;
  /** Exact `width / height` ratio. */
  aspectRatio: number;
  /** Instant transparent WebP poster for initial paint / fallback. */
  poster: string;
  mobilePoster?: string;
  /** Curated iconic peak-pose transparent still for `prefers-reduced-motion: reduce`. */
  reducedMotionFrame?: string;
  /**
   * Canonical URL pattern: `"/scroll-media/asanas/<id>/desktop/frame_{index:04d}.webp"`.
   * Also supports `{index}` and printf `%04d`/`%d`.
   */
  framesPattern?: string;
  mobileFramesPattern?: string;
  frames?: string[];
  mobileFrames?: string[];
  /** Optional alpha-channel MP4/WebM scrub fallback (no autoplay). */
  videoSrc?: string;
  mobileVideoSrc?: string;
  videoAlphaFormat?: VideoAlphaFormat;
  /**
   * Frame rendering strategy:
   * - `'sequence'`: direct frame-by-frame scrub (best for dense high-fps captures).
   * - `'crossfade-morph'`: silky eased pose holds + directional optical cross-dissolves
   *   and subtle breathing scale/lift (auto-enabled when `frameCount <= 12`).
   */
  transitionMode?: FrameTransitionMode;
  /** Framing hint inside the stage container (defaults to `'contain'` so head/hands/feet stay visible). */
  objectFit?: StageObjectFit;
  /** Normalized 0..1 anchor point. */
  focalPoint?: FocalPoint;
  estimatedBytes?: number;
  mobileEstimatedBytes?: number;
}

export interface AsanaScrollConfig {
  /** Relative scroll duration multiplier (`1.0` = default viewport travel unit). */
  scrollWeight: number;
  /** Optional explicit scrub setting (`true` = direct 1:1, number = catch-up seconds). */
  scrub?: number | boolean;
  transitionAfter?: ChapterTransition;
  transitionOverlap?: number;
  /** Optional explicit scroll travel height (in `vh`) overriding `scrollWeight * defaultVhPerUnit`. */
  recommendedVh?: number;
}

export interface AsanaEntry {
  /** Unique slug (e.g. `"vrksasana"`, `"surya-namaskar"`). */
  id: string;
  /** 0-based chronological order inside the library. */
  index: number;
  category: AsanaCategoryId;
  sanskritName: string;
  englishName: string;
  summary: string;
  benefits: string[];
  precautions: string[];
  difficulty?: 'gentle' | 'beginner' | 'intermediate' | 'advanced' | (string & {});
  sourceVideo?: string;
  /** Optional outfit/restyle tracking metadata (e.g. `"restyled"` | `"original-clean"`). */
  outfitStatus?: 'restyled' | 'original-clean' | (string & {});
  tags?: string[];
  media: AsanaMedia;
  scroll: AsanaScrollConfig;
  steps: AsanaInstructionStep[];
}

export interface Hero3DModelConfig {
  /** Public URL to the rigged/animated `.glb` character model. */
  src: string;
  /** Auto-play the embedded glTF animation clip when present (default `true`). */
  autoPlay?: boolean;
  /** Optional specific animation clip name to play instead of the first clip. */
  clipName?: string;
  /** Optional scale override; when omitted the model height is normalized automatically. */
  scale?: number;
  /** Enable horizontal drag-to-orbit camera controls (zoom stays disabled). Default `true`. */
  enableOrbit?: boolean;
  /** Tone-mapping exposure multiplier (default `1.0`). */
  exposure?: number;
  /** Optional accessible label describing the interactive 3D pose. */
  alt?: string;
}

export interface AsanaHeroMetadata extends ScrollHeroAsset {
  hasAlpha?: boolean;
  model3d?: Hero3DModelConfig;
}

/**
 * Root contract for `public/scroll-media/library.json`.
 * Scales cleanly to any number of verified real-footage asanas & categories.
 */
export interface AsanaLibraryManifest {
  version: string;
  brandPalette: ScrollBrandPalette;
  categories: AsanaCategory[];
  hero: AsanaHeroMetadata;
  asanas: AsanaEntry[];
  totalFrames?: number;
  totalEstimatedBytes?: number;
  mobileTotalEstimatedBytes?: number;
  generatedAt?: string;
  notes?: string;
}

export interface AsanaLoadProgress {
  asanaId: string;
  posterReady: boolean;
  loadedCount: number;
  totalFrames: number;
  /** `0..1` fraction of this asana's frames loaded at least once. */
  progress: number;
  cachedCount: number;
  cacheLimit: number;
  isMobile: boolean;
  isActiveWindow: boolean;
  errorCount: number;
}

export interface ActiveAsanaState {
  asana: AsanaEntry;
  /** Normalized scroll progress within this asana (`0..1`). */
  progress: number;
  /** Scroll direction (`1` down/forward, `-1` up/reverse, `0` idle). */
  direction: 1 | -1 | 0;
  /** Target 0-based frame index mapped from `progress`. */
  frameIndex: number;
  /** Actually rendered 0-based frame index (holds nearest loaded frame while fetching). */
  renderedFrameIndex: number;
  /** Active synchronized instruction step derived from exact frame/progress. */
  activeStep: AsanaInstructionStep | null;
  /** 0-based index of `activeStep` inside `asana.steps` (or `-1` if none). */
  activeStepIndex: number;
  /** Normalized progress within the active step (`0..1`). */
  stepProgress: number;
  /** Whether the sparse keyframe morph engine is holding a crisp pose or cross-dissolving. */
  transitionPhase: 'hold' | 'transition';
  /** Alias for `direction` (`1` forward/down, `-1` reverse/up, `0` idle). */
  scrollDirection: 1 | -1 | 0;
  /** True while this asana is in/near the viewport and actively hydrating. */
  isInViewport: boolean;
  isReducedMotion: boolean;
  isVideoFallback: boolean;
  isPosterFallback: boolean;
}

export interface ScrollFrameSequenceProps {
  /** Asana entry whose transparent frames will be rendered. */
  asana: AsanaEntry;
  /** Controlled 0-based target frame index (`0 .. frameCount - 1`). */
  frameIndex: number;
  /** Optional continuous normalized progress (`0..1`) enabling smooth `crossfade-morph` transitions. */
  progress?: number;
  /** Override automatic `crossfade-morph` detection (`frameCount <= 12` or `media.transitionMode`). */
  transitionMode?: FrameTransitionMode;
  /** Scroll direction hint (`1` forward, `-1` reverse, `0` idle) for biased prefetch. */
  direction?: 1 | -1 | 0;
  /** Optional lazy activation gate (when `false`, renders poster only and stops network requests). */
  active?: boolean;
  /** Prioritize frame 0 and preload window immediately (use for the hero/opening asana). */
  eager?: boolean;
  /** Preload window ahead in active scroll direction (defaults: desktop 18, mobile 10). */
  preloadAhead?: number;
  /** Preload window behind current frame (defaults: desktop 8, mobile 5). */
  preloadBehind?: number;
  /** Maximum canvas DPR (default `2`). */
  maxDpr?: number;
  /** Override `asana.media.objectFit` (default `'contain'`). */
  objectFit?: StageObjectFit;
  /** Override `asana.media.focalPoint`. */
  focalPoint?: FocalPoint;
  /** Optional viewport width breakpoint for selecting mobile frames (default `768`). */
  mobileBreakpointPx?: number;
  /** Explicit reduced-motion flag (shows crisp `reducedMotionFrame ?? poster`). */
  reducedMotion?: boolean;
  /** Accessible description override. */
  alt?: string;
  className?: string;
  /** Optional callback fired when painted frame index changes. */
  onFrameRendered?: (renderedFrameIndex: number) => void;
  /** Optional callback fired when poster or frame 0 is ready on screen. */
  onReady?: () => void;
  /** Optional callback reporting lazy load progress for this asana. */
  onLoadProgress?: (load: AsanaLoadProgress) => void;
  /** Optional callback on recoverable frame load errors. */
  onError?: (error: Error, context?: { asanaId: string; frameIndex?: number }) => void;
}

export interface TransparentYogaPlayerProps {
  asana: AsanaEntry;
  /**
   * Controlled normalized progress (`0..1`).
   * If omitted, ScrollTrigger drives progress from `triggerRef` (or standalone runway wrapper).
   */
  progress?: number;
  /**
   * Optional parent scroll-runway element ref (e.g. `AsanaSection` outer wrapper).
   * Lets UI place instruction panels side-by-side in the same sticky viewport!
   */
  triggerRef?: RefObject<HTMLElement | null>;
  /** Viewport height per `scrollWeight: 1.0` when running in standalone runway mode (default `180`). */
  scrollVhPerUnit?: number;
  /** Override `asana.scroll.scrub` (`true` = direct 1:1, or catch-up seconds). */
  scrub?: number | boolean;
  /** Prioritize loading immediately on mount (use `true` for the first/hero asana). */
  eager?: boolean;
  /** `IntersectionObserver` rootMargin for lazy per-asana hydration (default `'100% 0px'`). */
  lazyRootMargin?: string;
  preloadAhead?: number;
  preloadBehind?: number;
  maxDpr?: number;
  objectFit?: StageObjectFit;
  focalPoint?: FocalPoint;
  mobileBreakpointPx?: number;
  /** Optional explicit reduced-motion override flag. */
  reducedMotion?: boolean;
  /** Override automatic `crossfade-morph` detection (`frameCount <= 12` or `media.transitionMode`). */
  transitionMode?: FrameTransitionMode;
  className?: string;
  stageClassName?: string;
  onStateChange?: (state: ActiveAsanaState) => void;
  onLoadProgress?: (load: AsanaLoadProgress) => void;
  onReady?: () => void;
  onError?: (error: Error, context?: { asanaId: string; frameIndex?: number }) => void;
  /** Optional render slot inside the stage. */
  children?: ReactNode | ((state: ActiveAsanaState, load: AsanaLoadProgress) => ReactNode);
}

export interface ScrollToAsanaOptions {
  /** Jump to the start of a 1-based step number within this asana. */
  stepNumber?: number;
  /** Jump to a specific 0-based frame index within this asana. */
  frameIndex?: number;
  /** Jump to a normalized `0..1` progress within this asana (overrides step/frame if set). */
  progress?: number;
  offset?: number;
  immediate?: boolean;
}
