// Phase 2: Scalable transparent-alpha Asana Library engine
export { AsanaFrameCacheProvider, useSharedFrameCache } from './AsanaFrameCacheProvider';
export { ScrollFrameSequence } from './ScrollFrameSequence';
export { TransparentYogaPlayer } from './TransparentYogaPlayer';
export { useAsanaLibrary, isValidAsanaLibrary } from '../../hooks/useAsanaLibrary';
export {
  SPARSE_MORPH_THRESHOLD,
  computeAsanaPreloadTargets,
  computeAsanaScrollVh,
  formatAsanaFrameUrl,
  mapMorphProgressToStepFrame,
  mapProgressToFrameIndex,
  resolveActiveStep,
  resolveAsanaTargetProgress,
  resolveKeyframeMorphState,
  resolveTransitionMode,
} from './asanaMath';
export type { KeyframeMorphState } from './asanaMath';

// Shared smooth-scroll provider & video scrub companion
export { ScrollProvider, useScrollEngine } from './ScrollProvider';
export { VideoScrubStage } from './VideoScrubStage';
export { FrameCache, getDecodedFrameSize } from './frameCache';

// Phase 1 compatibility exports
export {
  buildChapterTimelines,
  clamp,
  computeDrawRect,
  computePreloadTargets,
  computeScrollTravelVh,
  findNearestLoadedFrame,
  formatFrameUrl,
  isMobileViewport,
  makeFrameKey,
  parseFrameKey,
  resolveChapterGlobalProgress,
  resolveScrollFrameState,
  smoothstep,
} from './sequenceMath';

export type {
  ActiveAsanaState,
  AsanaCategory,
  AsanaCategoryId,
  AsanaEntry,
  AsanaHeroMetadata,
  AsanaInstructionStep,
  AsanaLibraryManifest,
  AsanaLoadProgress,
  AsanaMedia,
  AsanaScrollConfig,
  AsanaStepPhase,
  FrameTransitionMode,
  ScrollFrameSequenceProps,
  ScrollToAsanaOptions,
  StandardAsanaCategoryId,
  TransparentYogaPlayerProps,
  VideoAlphaFormat,
} from '../../types/asanaLibrary';
export type {
  ChapterTimeline,
  ChapterTransition,
  FocalPoint,
  MediaStrategy,
  ScrollBrandPalette,
  ScrollChapter,
  ScrollEngineContextValue,
  ScrollHeroAsset,
  ScrollLoadState,
  ScrollMediaManifest,
  ScrollProviderProps,
  ScrollStageState,
  ScrollStillAsset,
  ScrollToOptions,
  SequenceStageProps,
  StageObjectFit,
  VideoScrubStageProps,
} from '../../types/scrollMedia';
