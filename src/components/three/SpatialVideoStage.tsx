import { Suspense, lazy, useEffect, useState } from 'react';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { WebGLErrorBoundary, detectWebGLSupport } from './webglUtils';

const SpatialVideoStageWebGL = lazy(() => import('./SpatialVideoStageWebGL'));

export function SpatialVideoStage({
  activeVideoId,
  videoElements,
  onSelectVideo,
}: {
  activeVideoId: string;
  videoElements: Record<string, HTMLVideoElement | null>;
  onSelectVideo: (videoId: string) => void;
}) {
  const { isMotionPaused } = useMotionPreferences();
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [hasWebGLError, setHasWebGLError] = useState(false);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const activeVideo =
    MEDIA_ASSETS.videos.find((item) => item.id === activeVideoId) ?? MEDIA_ASSETS.videos[0];

  const isCalmMode = isMotionPaused || !webglAvailable || hasWebGLError;

  if (isCalmMode) {
    return null;
  }

  return (
    <WebGLErrorBoundary fallback={null} onError={() => setHasWebGLError(true)}>
      <div className="rounded-3xl bg-gradient-to-br from-ivory via-white/90 to-sage-soft/20 border border-sage-soft/45 shadow-soft overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-sage-soft/25 bg-white/70">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-terracotta" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-deep">
              3D Practice Video Orbit · {activeVideo.title}
            </p>
          </div>
          <span className="rounded-full bg-sage-soft/20 px-3 py-1 text-[11px] font-medium text-indigo-deep">
            Drag to Orbit 3D · Click Screen to Play
          </span>
        </div>

        <div
          role="region"
          aria-label={`Interactive 3D video orbit: ${activeVideo.title}`}
          className="w-full h-[340px] sm:h-[400px]"
        >
          <Suspense fallback={null}>
            <SpatialVideoStageWebGL
              activeVideoId={activeVideo.id}
              videoElements={videoElements}
              onSelectVideo={onSelectVideo}
              onContextLost={() => setHasWebGLError(true)}
            />
          </Suspense>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}
