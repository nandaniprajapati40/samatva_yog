import { Suspense, lazy, useEffect, useState } from 'react';
import {
  MEDIA_ASSETS,
  PRACTICE_SCULPTURES,
  type PostureSculptureKey,
} from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { WebGLErrorBoundary, detectWebGLSupport } from './webglUtils';

const PracticeGalleryWebGL = lazy(() => import('./PracticeGalleryWebGL'));

export function PracticeGallery3D({
  initialPose = 'natarajasana',
}: {
  initialPose?: PostureSculptureKey;
}) {
  const { isMotionPaused } = useMotionPreferences();
  const [selectedPose, setSelectedPose] = useState<PostureSculptureKey>(initialPose);
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [hasWebGLError, setHasWebGLError] = useState(false);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const rawIndex = PRACTICE_SCULPTURES.findIndex((item) => item.poseKey === selectedPose);
  const activeIndex = rawIndex >= 0 ? rawIndex : 0;
  const activeItem = PRACTICE_SCULPTURES[activeIndex];
  const activePhoto = MEDIA_ASSETS.gallery[activeIndex] ?? MEDIA_ASSETS.hero;
  const show3DGallery = webglAvailable && !isMotionPaused && !hasWebGLError;

  return (
    <div className="space-y-6">
      <div className="relative rounded-3xl bg-white/85 border border-sage-soft/40 shadow-soft overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="relative lg:col-span-7 overflow-hidden bg-[#EFE8DA]/45 p-4 sm:p-6">
            <div
              role="region"
              aria-label={`Posture study: ${activeItem.posture}`}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-sage-soft/40 bg-ivory shadow-soft"
            >
              {show3DGallery ? (
                <WebGLErrorBoundary
                  fallback={<img src={activePhoto.src} alt={activePhoto.alt} className="h-full w-full object-cover" />}
                  onError={() => setHasWebGLError(true)}
                >
                  <Suspense fallback={<img src={activePhoto.src} alt={activePhoto.alt} className="h-full w-full object-cover" />}>
                    <PracticeGalleryWebGL
                      activePose={activeItem.poseKey}
                      onSelectPose={setSelectedPose}
                      onContextLost={() => setHasWebGLError(true)}
                    />
                  </Suspense>
                </WebGLErrorBoundary>
              ) : (
                <img src={activePhoto.src} alt={activePhoto.alt} className="h-full w-full object-cover" />
              )}
            </div>
          </div>

          <div
            aria-live="polite"
            className="lg:col-span-5 p-6 sm:p-8 space-y-4 border-t lg:border-t-0 lg:border-l border-sage-soft/30"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-terracotta/15 text-terracotta px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
                {activeItem.sanskritFocus}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.18em] text-ink/60 font-medium">
                {activeItem.posture}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-indigo-deep">
                {activeItem.title}
              </h3>
            </div>

            <p className="text-sm sm:text-base text-ink/80 leading-relaxed">
              {activeItem.caption}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {PRACTICE_SCULPTURES.map((item, idx) => {
          const isActive = item.poseKey === activeItem.poseKey;
          const photo = MEDIA_ASSETS.gallery[idx] ?? MEDIA_ASSETS.hero;

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedPose(item.poseKey)}
              className={`w-full h-full text-left rounded-2xl border p-3 transition-all flex flex-col justify-between gap-2.5 ${
                isActive
                  ? 'border-terracotta bg-terracotta/10 shadow-soft ring-1 ring-terracotta/40'
                  : 'border-sage-soft/40 bg-white/85 hover:border-terracotta/60 hover:bg-white'
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-sage-soft/30">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover"
                />
                {isActive && (
                  <span
                    className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-terracotta ring-2 ring-ivory"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="space-y-0.5">
                <p
                  className={`text-xs font-semibold leading-snug ${
                    isActive ? 'text-terracotta' : 'text-indigo-deep'
                  }`}
                >
                  {item.posture}
                </p>
                <p className="text-[11px] text-ink/65 leading-snug">{item.title}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
