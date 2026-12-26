import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AsanaLoadProgress,
  ScrollFrameSequenceProps,
} from '../../types/asanaLibrary';
import type { ScrollChapter } from '../../types/scrollMedia';
import {
  computeAsanaPreloadTargets,
  resolveKeyframeMorphState,
  resolveTransitionMode,
} from './asanaMath';
import { useSharedFrameCache } from './AsanaFrameCacheProvider';
import {
  FrameCache,
  getDecodedFrameSize,
  isDecodedFrameUsable,
  type DecodedFrame,
} from './frameCache';
import {
  clamp,
  computeDrawRect,
  findNearestLoadedFrame,
  isMobileViewport,
  makeFrameKey,
} from './sequenceMath';

function toCacheChapter(asana: ScrollFrameSequenceProps['asana']): ScrollChapter {
  return {
    id: asana.id,
    index: asana.index,
    title: asana.englishName,
    sanskrit: asana.sanskritName,
    alt: `${asana.sanskritName} (${asana.englishName})`,
    frameCount: asana.media.frameCount,
    frameStartIndex: asana.media.frameStartIndex ?? 1,
    fps: asana.media.fps,
    width: asana.media.width,
    height: asana.media.height,
    mobileWidth: asana.media.mobileWidth,
    mobileHeight: asana.media.mobileHeight,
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
  };
}

function drawTransformedAlphaFrame(
  ctx: CanvasRenderingContext2D,
  asset: DecodedFrame,
  destW: number,
  destH: number,
  fit: 'cover' | 'contain',
  focal: { x: number; y: number },
  alpha: number,
  scale: number,
  translateY: number
): boolean {
  if (alpha <= 0.001 || !isDecodedFrameUsable(asset)) return false;
  const srcSize = getDecodedFrameSize(asset);
  const rect = computeDrawRect(srcSize.width, srcSize.height, destW, destH, fit, focal);
  const cx = rect.dx + rect.dw * 0.5;
  const cy = rect.dy + rect.dh * 0.5;

  ctx.save();
  try {
    ctx.globalAlpha = clamp(alpha, 0, 1);
    if (Math.abs(scale - 1) > 1e-4 || Math.abs(translateY) > 0.05) {
      ctx.translate(cx, cy + translateY);
      ctx.scale(scale, scale);
      ctx.drawImage(asset, -rect.dw * 0.5, -rect.dh * 0.5, rect.dw, rect.dh);
    } else {
      ctx.drawImage(asset, rect.dx, rect.dy, rect.dw, rect.dh);
    }
    return true;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'InvalidStateError') {
      return false;
    }
    throw err;
  } finally {
    ctx.restore();
  }
}

/**
 * Transparent-alpha HTML5 Canvas renderer supporting BOTH:
 * - `'sequence'` mode: direct frame-by-frame scrub for dense high-fps captures.
 * - `'crossfade-morph'` mode (auto-enabled for `<= 12` sparse studio keyframes):
 *   crisp pose holds (~58%) + silky smoothstep optical cross-dissolves (~42%) with
 *   subtle directional ±10px lift and organic breathing scale (`0.988..1.012`).
 * Always uses `getContext('2d', { alpha: true })` + `clearRect()` — zero opaque background box.
 */
export function ScrollFrameSequence({
  asana,
  frameIndex,
  progress,
  transitionMode,
  direction = 0,
  active = true,
  eager = false,
  preloadAhead,
  preloadBehind,
  maxDpr = 2,
  objectFit,
  focalPoint,
  mobileBreakpointPx = 768,
  reducedMotion = false,
  alt,
  className = '',
  onFrameRendered,
  onReady,
  onLoadProgress,
  onError,
}: ScrollFrameSequenceProps) {
  const shared = useSharedFrameCache();
  const [localIsMobile, setLocalIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isMobileViewport(window.innerWidth, mobileBreakpointPx)
      : false
  );

  useEffect(() => {
    if (shared || typeof window === 'undefined') return;
    const onResize = () => {
      const next = isMobileViewport(window.innerWidth, mobileBreakpointPx);
      setLocalIsMobile((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [shared, mobileBreakpointPx]);

  const isMobile = shared ? shared.isMobile : localIsMobile;
  const frameCount = Math.max(0, asana.media.frameCount);
  const resolvedMode = resolveTransitionMode(asana, transitionMode);
  const effectiveAhead =
    preloadAhead ?? (resolvedMode === 'crossfade-morph' ? Math.max(frameCount, 6) : isMobile ? 10 : 18);
  const effectiveBehind =
    preloadBehind ?? (resolvedMode === 'crossfade-morph' ? Math.max(frameCount, 6) : isMobile ? 5 : 8);
  const effectiveFit = objectFit ?? asana.media.objectFit ?? 'contain';
  const effectiveFocal = focalPoint ?? asana.media.focalPoint ?? { x: 0.5, y: 0.45 };
  const safeTargetFrame =
    frameCount > 0 ? clamp(Math.round(frameIndex), 0, frameCount - 1) : 0;
  const safeProgress =
    typeof progress === 'number' && Number.isFinite(progress)
      ? clamp(progress, 0, 1)
      : frameCount > 1
      ? safeTargetFrame / (frameCount - 1)
      : 0;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const fallbackCacheRef = useRef<FrameCache | null>(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const lastDrawSigRef = useRef('');
  const lastDrawnAssetRef = useRef<DecodedFrame | null>(null);
  const paintedRef = useRef(false);
  const readyFiredRef = useRef(false);
  const frameRef = useRef(safeTargetFrame);
  const progressRef = useRef(safeProgress);
  const directionRef = useRef<1 | -1 | 0>(direction);
  const renderRafRef = useRef<number | null>(null);

  frameRef.current = safeTargetFrame;
  progressRef.current = safeProgress;
  directionRef.current = direction;

  const onFrameRenderedRef = useRef(onFrameRendered);
  const onReadyRef = useRef(onReady);
  const onLoadProgressRef = useRef(onLoadProgress);
  const onErrorRef = useRef(onError);
  onFrameRenderedRef.current = onFrameRendered;
  onReadyRef.current = onReady;
  onLoadProgressRef.current = onLoadProgress;
  onErrorRef.current = onError;

  const [canvasUnavailable, setCanvasUnavailable] = useState(false);
  const [posterLoaded, setPosterLoaded] = useState(false);
  const [hasPaintedFrame, setHasPaintedFrame] = useState(false);

  const cacheChapter = useMemo(() => toCacheChapter(asana), [asana]);

  useEffect(() => {
    paintedRef.current = false;
    lastDrawnAssetRef.current = null;
    lastDrawSigRef.current = '';
    setHasPaintedFrame(false);
    setPosterLoaded(false);
    readyFiredRef.current = false;
  }, [asana.id]);

  const [localCache, setLocalCache] = useState<FrameCache | null>(null);
  useEffect(() => {
    if (shared || reducedMotion || frameCount === 0) {
      fallbackCacheRef.current?.destroy();
      fallbackCacheRef.current = null;
      setLocalCache(null);
      return;
    }

    const created = new FrameCache({
      chapters: [cacheChapter],
      isMobile,
      maxCachedFrames: isMobile ? 36 : 64,
      maxBlobCacheBytes: isMobile ? 80 * 1024 * 1024 : 160 * 1024 * 1024,
      concurrency: isMobile ? 4 : 6,
    });
    fallbackCacheRef.current = created;
    setLocalCache(created);

    return () => {
      created.destroy();
      if (fallbackCacheRef.current === created) {
        fallbackCacheRef.current = null;
      }
    };
  }, [shared, reducedMotion, frameCount, cacheChapter, isMobile]);

  const activeCache = shared ? shared.cache : localCache;

  // Never keep a borrowed ImageBitmap reference across cache replacements or evictions.
  useEffect(() => {
    lastDrawnAssetRef.current = null;
    lastDrawSigRef.current = '';
  }, [activeCache]);

  const markReady = useCallback(() => {
    if (readyFiredRef.current) return;
    readyFiredRef.current = true;
    onReadyRef.current?.();
  }, []);

  const emitLoadProgress = useCallback(() => {
    if (!activeCache) return;
    const loadedCount = activeCache.getChapterLoadedCount(asana.id);
    const load: AsanaLoadProgress = {
      asanaId: asana.id,
      posterReady: posterLoaded || paintedRef.current,
      loadedCount,
      totalFrames: frameCount,
      progress: frameCount > 0 ? clamp(loadedCount / frameCount, 0, 1) : 1,
      cachedCount: activeCache.getCachedCount(),
      cacheLimit: activeCache.getMaxCachedFrames(),
      isMobile,
      isActiveWindow: active || eager,
      errorCount: activeCache.getChapterErrorCount(asana.id),
    };
    onLoadProgressRef.current?.(load);
  }, [activeCache, asana.id, posterLoaded, frameCount, isMobile, active, eager]);

  const paint = useCallback(
    (forceRedraw = false) => {
      if (reducedMotion || canvasUnavailable || frameCount === 0) return;
      const canvas = canvasRef.current;
      const ctx = ctxRef.current;
      const cache = activeCache;
      const { width, height, dpr } = sizeRef.current;
      if (!canvas || !ctx || !cache || width <= 0 || height <= 0) return;

      if (resolvedMode === 'crossfade-morph') {
        const morph = resolveKeyframeMorphState(progressRef.current, frameCount, false);
        let fromIdx = morph.fromFrameIndex;
        let fromAsset = cache.get(asana.id, fromIdx);
        if (!fromAsset) {
          const nearest = findNearestLoadedFrame(fromIdx, frameCount, (idx) =>
            cache.has(asana.id, idx)
          );
          if (nearest !== null) {
            fromIdx = nearest;
            fromAsset = cache.get(asana.id, nearest);
          }
        }

        let toAsset: DecodedFrame | null = null;
        if (morph.toFrameIndex !== null && morph.toAlpha > 0.001) {
          toAsset = cache.get(asana.id, morph.toFrameIndex);
        }

        if (!fromAsset && !toAsset) {
          if (forceRedraw && paintedRef.current) {
            const last = lastDrawnAssetRef.current;
            if (isDecodedFrameUsable(last)) {
              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              ctx.globalCompositeOperation = 'source-over';
              ctx.clearRect(0, 0, width, height);
              const drew = drawTransformedAlphaFrame(
                ctx,
                last,
                width,
                height,
                effectiveFit,
                effectiveFocal,
                1,
                1,
                0
              );
              if (!drew) {
                lastDrawnAssetRef.current = null;
                lastDrawSigRef.current = '';
                paintedRef.current = false;
                setHasPaintedFrame(false);
              }
            } else {
              lastDrawnAssetRef.current = null;
              lastDrawSigRef.current = '';
              paintedRef.current = false;
              setHasPaintedFrame(false);
            }
          }
          return;
        }

        const sig = `morph|${asana.id}|${fromIdx}:${morph.toFrameIndex ?? 'n'}|${morph.blend.toFixed(
          3
        )}|${morph.fromScale.toFixed(4)}|${morph.toScale.toFixed(4)}|${morph.fromTranslateY.toFixed(
          2
        )}|${morph.toTranslateY.toFixed(2)}|${width}x${height}@${dpr}|${effectiveFit}|${effectiveFocal.x.toFixed(
          2
        )},${effectiveFocal.y.toFixed(2)}`;

        if (!forceRedraw && sig === lastDrawSigRef.current) return;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.imageSmoothingEnabled = true;
        if ('imageSmoothingQuality' in ctx) {
          ctx.imageSmoothingQuality = 'high';
        }
        // Pure transparent clear — zero opaque rectangle or ghost accumulation.
        ctx.clearRect(0, 0, width, height);

        let drewAny = false;
        if (fromAsset && toAsset && morph.toFrameIndex !== null && morph.toAlpha > 0.001) {
          // Complementary eased crossfade across two distinct real studio poses.
          const drewFrom = drawTransformedAlphaFrame(
            ctx,
            fromAsset,
            width,
            height,
            effectiveFit,
            effectiveFocal,
            morph.fromAlpha,
            morph.fromScale,
            morph.fromTranslateY
          );
          const drewTo = drawTransformedAlphaFrame(
            ctx,
            toAsset,
            width,
            height,
            effectiveFit,
            effectiveFocal,
            morph.toAlpha,
            morph.toScale,
            morph.toTranslateY
          );
          drewAny = drewFrom || drewTo;
          if (drewFrom && drewTo) {
            lastDrawnAssetRef.current = morph.toAlpha >= 0.5 ? toAsset : fromAsset;
          } else if (drewTo) {
            lastDrawnAssetRef.current = toAsset;
          } else if (drewFrom) {
            lastDrawnAssetRef.current = fromAsset;
          }
        } else if (fromAsset) {
          // Hold crisp single pose (never flash blank if incoming frame is still fetching).
          drewAny = drawTransformedAlphaFrame(
            ctx,
            fromAsset,
            width,
            height,
            effectiveFit,
            effectiveFocal,
            1,
            morph.fromScale,
            morph.fromTranslateY
          );
          if (drewAny) lastDrawnAssetRef.current = fromAsset;
        } else if (toAsset) {
          drewAny = drawTransformedAlphaFrame(
            ctx,
            toAsset,
            width,
            height,
            effectiveFit,
            effectiveFocal,
            1,
            morph.toScale,
            morph.toTranslateY
          );
          if (drewAny) lastDrawnAssetRef.current = toAsset;
        }

        if (!drewAny) {
          lastDrawnAssetRef.current = null;
          lastDrawSigRef.current = '';
          if (paintedRef.current) {
            paintedRef.current = false;
            setHasPaintedFrame(false);
          }
          return;
        }

        lastDrawSigRef.current = sig;
        if (!paintedRef.current) {
          paintedRef.current = true;
          setHasPaintedFrame(true);
          markReady();
        }
        onFrameRenderedRef.current?.(
          morph.toFrameIndex !== null && morph.toAlpha >= 0.5 && toAsset
            ? morph.toFrameIndex
            : fromIdx
        );
        return;
      }

      // Dense 'sequence' mode: direct frame-by-frame scrub.
      const target = frameRef.current;
      let rendered = target;
      let asset: DecodedFrame | null = cache.get(asana.id, target);

      if (!asset) {
        const nearest = findNearestLoadedFrame(target, frameCount, (idx) =>
          cache.has(asana.id, idx)
        );
        if (nearest !== null) {
          rendered = nearest;
          asset = cache.get(asana.id, nearest);
        }
      }

      if (!asset) {
        if (forceRedraw && paintedRef.current) {
          const last = lastDrawnAssetRef.current;
          if (isDecodedFrameUsable(last)) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            ctx.clearRect(0, 0, width, height);
            const drew = drawTransformedAlphaFrame(
              ctx,
              last,
              width,
              height,
              effectiveFit,
              effectiveFocal,
              1,
              1,
              0
            );
            if (!drew) {
              lastDrawnAssetRef.current = null;
              lastDrawSigRef.current = '';
              paintedRef.current = false;
              setHasPaintedFrame(false);
            }
          } else {
            lastDrawnAssetRef.current = null;
            lastDrawSigRef.current = '';
            paintedRef.current = false;
            setHasPaintedFrame(false);
          }
        }
        return;
      }

      const sig = `${asana.id}:${rendered}|${width}x${height}@${dpr}|${effectiveFit}|${effectiveFocal.x.toFixed(
        2
      )},${effectiveFocal.y.toFixed(2)}`;
      if (!forceRedraw && sig === lastDrawSigRef.current) {
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in ctx) {
        ctx.imageSmoothingQuality = 'high';
      }
      ctx.clearRect(0, 0, width, height);

      const drew = drawTransformedAlphaFrame(
        ctx,
        asset,
        width,
        height,
        effectiveFit,
        effectiveFocal,
        1,
        1,
        0
      );
      if (!drew) {
        lastDrawnAssetRef.current = null;
        lastDrawSigRef.current = '';
        if (paintedRef.current) {
          paintedRef.current = false;
          setHasPaintedFrame(false);
        }
        return;
      }

      lastDrawnAssetRef.current = asset;
      lastDrawSigRef.current = sig;

      if (!paintedRef.current) {
        paintedRef.current = true;
        setHasPaintedFrame(true);
        markReady();
      }
      onFrameRenderedRef.current?.(rendered);
    },
    [
      reducedMotion,
      canvasUnavailable,
      frameCount,
      activeCache,
      resolvedMode,
      asana.id,
      effectiveFit,
      effectiveFocal,
      markReady,
    ]
  );

  const schedulePaint = useCallback(
    (forceRedraw = false) => {
      if (forceRedraw) {
        lastDrawSigRef.current = '';
      }
      if (renderRafRef.current !== null) return;
      if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
        paint(forceRedraw);
        return;
      }
      renderRafRef.current = window.requestAnimationFrame(() => {
        renderRafRef.current = null;
        paint(forceRedraw);
      });
    },
    [paint]
  );

  useEffect(() => {
    if (reducedMotion) return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      ctx = null;
    }
    if (!ctx) {
      setCanvasUnavailable(true);
      return;
    }
    ctxRef.current = ctx;
    setCanvasUnavailable(false);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = clamp(
        typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
        1,
        maxDpr
      );
      if (
        sizeRef.current.width === width &&
        sizeRef.current.height === height &&
        sizeRef.current.dpr === dpr
      ) {
        return;
      }
      sizeRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      schedulePaint(true);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(container);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      ctxRef.current = null;
      if (renderRafRef.current !== null) {
        window.cancelAnimationFrame(renderRafRef.current);
        renderRafRef.current = null;
      }
    };
  }, [reducedMotion, maxDpr, schedulePaint]);

  useEffect(() => {
    if (!activeCache || reducedMotion || frameCount === 0) return;

    activeCache.upsertChapter(cacheChapter);
    const unsubscribe = activeCache.subscribeChapter(asana.id, {
      onFrameLoaded: () => {
        schedulePaint(false);
      },
      onError: (error, idx) => {
        onErrorRef.current?.(error, { asanaId: asana.id, frameIndex: idx });
      },
      onStatsChange: () => {
        emitLoadProgress();
      },
    });

    return () => {
      unsubscribe();
      activeCache.clearChapterTargets(asana.id);
    };
  }, [activeCache, reducedMotion, frameCount, cacheChapter, asana.id, schedulePaint, emitLoadProgress]);

  useEffect(() => {
    if (!activeCache || reducedMotion || frameCount === 0) return;

    if (!active && !eager) {
      activeCache.clearChapterTargets(asana.id);
      return;
    }

    const pinned = [makeFrameKey(asana.id, safeTargetFrame)];
    if (eager) {
      pinned.push(makeFrameKey(asana.id, 0));
    }
    if (resolvedMode === 'crossfade-morph') {
      const morph = resolveKeyframeMorphState(safeProgress, frameCount, false);
      pinned.push(makeFrameKey(asana.id, morph.fromFrameIndex));
      if (morph.toFrameIndex !== null) {
        pinned.push(makeFrameKey(asana.id, morph.toFrameIndex));
      }
    }
    activeCache.setScopedPinned(asana.id, pinned);

    const targets = computeAsanaPreloadTargets(
      asana,
      safeTargetFrame,
      effectiveAhead,
      effectiveBehind,
      direction
    );
    activeCache.setChapterTargets(asana.id, targets, active ? 0 : 40);
    // Paint immediately when ANY frame (or morph pair) is already cached so entering an asana never lags 1 frame.
    if (
      !paintedRef.current &&
      (activeCache.has(asana.id, safeTargetFrame) ||
        findNearestLoadedFrame(safeTargetFrame, frameCount, (i) =>
          activeCache.has(asana.id, i)
        ) !== null)
    ) {
      paint(true);
    } else {
      schedulePaint(false);
    }
    emitLoadProgress();
  }, [
    activeCache,
    reducedMotion,
    frameCount,
    active,
    eager,
    asana,
    safeTargetFrame,
    safeProgress,
    resolvedMode,
    effectiveAhead,
    effectiveBehind,
    direction,
    paint,
    schedulePaint,
    emitLoadProgress,
  ]);

  const posterUrl = reducedMotion
    ? asana.media.reducedMotionFrame ??
      (isMobile && asana.media.mobilePoster ? asana.media.mobilePoster : asana.media.poster)
    : isMobile && asana.media.mobilePoster
    ? asana.media.mobilePoster
    : asana.media.poster;

  const accessibleAlt = alt ?? `${asana.sanskritName} (${asana.englishName})`;
  const objectPosition = `${Math.round(clamp(effectiveFocal.x, 0, 1) * 100)}% ${Math.round(
    clamp(effectiveFocal.y, 0, 1) * 100
  )}%`;
  const showPosterUnderlay =
    reducedMotion || canvasUnavailable || frameCount === 0 || !hasPaintedFrame;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden bg-transparent ${className}`}
    >
      <img
        src={posterUrl}
        alt={accessibleAlt}
        loading={eager || active ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => {
          setPosterLoaded(true);
          markReady();
          emitLoadProgress();
        }}
        onError={() => {
          setPosterLoaded(true);
          markReady();
          onErrorRef.current?.(new Error(`Failed to load poster: ${posterUrl}`), {
            asanaId: asana.id,
          });
        }}
        className="absolute inset-0 w-full h-full pointer-events-none select-none bg-transparent"
        style={{
          objectFit: effectiveFit,
          objectPosition,
          opacity: showPosterUnderlay ? 1 : 0,
          transition: reducedMotion ? 'none' : 'opacity 200ms ease',
        }}
      />

      {!reducedMotion &&
        frameCount > 0 &&
        !canvasUnavailable && (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={accessibleAlt}
            className="absolute inset-0 w-full h-full block pointer-events-none select-none bg-transparent"
            style={{
              opacity: hasPaintedFrame ? 1 : 0,
            }}
          />
        )}
    </div>
  );
}
