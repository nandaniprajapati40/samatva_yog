import type { ScrollChapter } from '../../types/scrollMedia';
import {
  formatFrameUrl,
  makeFrameKey,
  parseFrameKey,
  type FrameTarget,
} from './sequenceMath';

export type DecodedFrame = ImageBitmap | HTMLImageElement;

export interface FrameLoadStats {
  cachedCount: number;
  cacheLimit: number;
  blobCachedCount: number;
  blobCachedBytes: number;
  loadedUniqueCount: number;
  loadedByChapter: Record<string, number>;
  errorCount: number;
}

export interface ChapterFrameListener {
  onFrameLoaded?: (frameIndex: number) => void;
  onError?: (error: Error, frameIndex: number) => void;
  onStatsChange?: () => void;
}

interface CacheEntry {
  key: string;
  chapterId: string;
  frameIndex: number;
  asset: DecodedFrame;
  lastUsed: number;
}

interface BlobCacheEntry {
  url: string;
  blob: Blob;
  size: number;
  lastUsed: number;
}

interface PendingEntry {
  priority: number;
  controller: AbortController;
  chapterId: string;
  frameIndex: number;
  url: string;
}

export interface FrameCacheOptions {
  chapters: ScrollChapter[];
  isMobile: boolean;
  maxCachedFrames: number;
  /** Cap for compressed WebP Blob LRU cache in bytes (defaults: desktop 160 MB, mobile 80 MB). */
  maxBlobCacheBytes?: number;
  concurrency?: number;
  onFrameLoaded?: (chapterId: string, frameIndex: number) => void;
  onError?: (error: Error, context: { chapterId: string; frameIndex: number }) => void;
  onStatsChange?: (stats: FrameLoadStats) => void;
}

function isImageBitmap(asset: DecodedFrame): asset is ImageBitmap {
  return typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap;
}

function releaseDecodedFrame(asset: DecodedFrame): void {
  if (isImageBitmap(asset)) {
    try {
      asset.close();
    } catch {
      // Safe no-op if already closed.
    }
  }
}

export function isDecodedFrameUsable(
  asset: DecodedFrame | null | undefined
): asset is DecodedFrame {
  if (!asset) return false;
  const { width, height } = getDecodedFrameSize(asset);
  return width > 0 && height > 0;
}

export function getDecodedFrameSize(asset: DecodedFrame): { width: number; height: number } {
  if (isImageBitmap(asset)) {
    return { width: asset.width, height: asset.height };
  }
  return {
    width: asset.naturalWidth || asset.width,
    height: asset.naturalHeight || asset.height,
  };
}

function canUseCreateImageBitmap(): boolean {
  return typeof window !== 'undefined' && typeof window.createImageBitmap === 'function';
}

function loadViaHtmlImage(url: string, signal: AbortSignal): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }

    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous';

    const cleanup = () => {
      signal.removeEventListener('abort', onAbort);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
    };

    const onAbort = () => {
      img.src = '';
      cleanup();
      reject(new DOMException('Aborted', 'AbortError'));
    };

    const onLoad = () => {
      cleanup();
      if (typeof img.decode === 'function') {
        img.decode().then(
          () => resolve(img),
          () => resolve(img)
        );
      } else {
        resolve(img);
      }
    };

    const onError = () => {
      cleanup();
      reject(new Error(`Failed to load frame: ${url}`));
    };

    signal.addEventListener('abort', onAbort, { once: true });
    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', onError, { once: true });
    img.src = url;
  });
}

async function decodeFromBlob(blob: Blob, signal: AbortSignal): Promise<DecodedFrame> {
  if (canUseCreateImageBitmap()) {
    let bitmap: ImageBitmap;
    try {
      bitmap = await window.createImageBitmap(blob, { premultiplyAlpha: 'default' });
    } catch {
      // Fallback for runtimes/mocks that reject the options dictionary.
      bitmap = await window.createImageBitmap(blob);
    }
    if (signal.aborted) {
      bitmap.close();
      throw new DOMException('Aborted', 'AbortError');
    }
    return bitmap;
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    return await loadViaHtmlImage(objectUrl, signal);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Two-tier memory-bounded frame cache engineered for dense transparent-alpha asana libraries:
 * 1. Decoded GPU/RAM `ImageBitmap` LRU cache capped at `maxCachedFrames` (calls `.close()` on eviction).
 * 2. Compressed `Blob` LRU cache capped by byte budget (defaults: desktop 160 MB, mobile 80 MB),
 *    so hot scrub windows never trigger duplicate HTTP fetches while keeping unbounded libraries safe.
 */
export class FrameCache {
  private readonly chaptersById = new Map<string, ScrollChapter>();
  private readonly cache = new Map<string, CacheEntry>();
  private readonly blobCache = new Map<string, BlobCacheEntry>();
  private readonly blobFetchInFlight = new Map<string, Promise<Blob>>();
  private readonly loadedEver = new Set<string>();
  private readonly loadedCountByChapter = new Map<string, number>();
  private readonly errorCountByChapter = new Map<string, number>();
  private readonly failedKeys = new Map<string, number>();
  private readonly queued = new Map<string, PendingEntry>();
  private readonly inFlight = new Map<string, PendingEntry>();
  private readonly desiredKeys = new Set<string>();
  private readonly pinnedByScope = new Map<string, Set<string>>();
  private readonly chapterListeners = new Map<string, Set<ChapterFrameListener>>();
  private readonly maxCachedFrames: number;
  private readonly maxBlobCacheBytes: number;
  private readonly concurrency: number;
  private readonly isMobile: boolean;
  private readonly onFrameLoaded?: FrameCacheOptions['onFrameLoaded'];
  private readonly onError?: FrameCacheOptions['onError'];
  private readonly onStatsChange?: FrameCacheOptions['onStatsChange'];

  private blobCacheBytes = 0;
  private tick = 0;
  private errorCount = 0;
  private destroyed = false;
  private statsScheduled = false;

  constructor(options: FrameCacheOptions) {
    for (const chapter of options.chapters) {
      this.chaptersById.set(chapter.id, chapter);
    }
    this.isMobile = options.isMobile;
    this.maxCachedFrames = Math.max(8, options.maxCachedFrames);
    this.maxBlobCacheBytes = Math.max(
      4 * 1024 * 1024,
      options.maxBlobCacheBytes ?? (options.isMobile ? 80 * 1024 * 1024 : 160 * 1024 * 1024)
    );
    this.concurrency = Math.max(1, options.concurrency ?? (options.isMobile ? 4 : 6));
    this.onFrameLoaded = options.onFrameLoaded;
    this.onError = options.onError;
    this.onStatsChange = options.onStatsChange;
  }

  public upsertChapter(chapter: ScrollChapter): void {
    this.chaptersById.set(chapter.id, chapter);
  }

  public subscribeChapter(
    chapterId: string,
    listener: ChapterFrameListener
  ): () => void {
    let set = this.chapterListeners.get(chapterId);
    if (!set) {
      set = new Set();
      this.chapterListeners.set(chapterId, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
      if (set && set.size === 0) {
        this.chapterListeners.delete(chapterId);
      }
    };
  }

  public get(chapterId: string, frameIndex: number): DecodedFrame | null {
    const key = makeFrameKey(chapterId, frameIndex);
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (!isDecodedFrameUsable(entry.asset)) {
      this.cache.delete(key);
      return null;
    }
    this.tick += 1;
    entry.lastUsed = this.tick;
    return entry.asset;
  }

  public has(chapterId: string, frameIndex: number): boolean {
    const key = makeFrameKey(chapterId, frameIndex);
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (!isDecodedFrameUsable(entry.asset)) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  public getChapterLoadedCount(chapterId: string): number {
    return this.loadedCountByChapter.get(chapterId) ?? 0;
  }

  public getChapterErrorCount(chapterId: string): number {
    return this.errorCountByChapter.get(chapterId) ?? 0;
  }

  public getMaxCachedFrames(): number {
    return this.maxCachedFrames;
  }

  public getCachedCount(): number {
    return this.cache.size;
  }

  /**
   * Single-stage pin setter (compat with `SequenceStage`).
   */
  public setPinned(keys: string[]): void {
    this.setScopedPinned('__global__', keys);
  }

  /**
   * Scoped pin setter so multiple mounted `TransparentYogaPlayer`s never unpin each other's active frames.
   */
  public setScopedPinned(scope: string, keys: string[]): void {
    if (keys.length === 0) {
      this.pinnedByScope.delete(scope);
      return;
    }
    const next = new Set(keys);
    this.pinnedByScope.set(scope, next);
    for (const key of next) {
      const entry = this.cache.get(key);
      if (entry) {
        this.tick += 1;
        entry.lastUsed = this.tick;
      }
    }
  }

  private isPinned(key: string): boolean {
    for (const set of this.pinnedByScope.values()) {
      if (set.has(key)) return true;
    }
    return false;
  }

  /**
   * Replaces ALL pending prefetch targets (used by single-stage `SequenceStage`).
   */
  public requestTargets(targets: FrameTarget[], preserveInFlight = true): void {
    if (this.destroyed) return;

    this.desiredKeys.clear();
    this.enqueueTargets(targets, 0);

    // Drop stale queued items that fell out of the preload window.
    for (const [key] of this.queued) {
      if (!this.desiredKeys.has(key) && !this.isPinned(key)) {
        this.queued.delete(key);
      }
    }

    if (!preserveInFlight) {
      for (const [key, pending] of this.inFlight) {
        if (!this.desiredKeys.has(key) && !this.isPinned(key)) {
          pending.controller.abort();
          this.inFlight.delete(key);
        }
      }
    }

    this.pumpQueue();
  }

  /**
   * Updates the desired prefetch window strictly for one asana (`chapterId`) without
   * disturbing other active asanas sharing this cache!
   */
  public setChapterTargets(
    chapterId: string,
    targets: FrameTarget[],
    priorityBias = 0
  ): void {
    if (this.destroyed) return;

    // Remove previous desired keys & queued items belonging ONLY to this chapter.
    const prefix = `${chapterId}::`;
    for (const key of this.desiredKeys) {
      if (key.startsWith(prefix)) {
        this.desiredKeys.delete(key);
      }
    }

    const nextChapterKeys = this.enqueueTargets(targets, priorityBias);

    for (const [key] of this.queued) {
      if (key.startsWith(prefix) && !nextChapterKeys.has(key) && !this.isPinned(key)) {
        this.queued.delete(key);
      }
    }

    this.pumpQueue();
  }

  /**
   * Releases queued targets and scoped pins for an asana leaving viewport proximity.
   * Already-downloaded Blobs remain in the LRU until byte budget needs the space.
   */
  public clearChapterTargets(chapterId: string): void {
    const prefix = `${chapterId}::`;
    for (const key of this.desiredKeys) {
      if (key.startsWith(prefix)) {
        this.desiredKeys.delete(key);
      }
    }
    for (const [key] of this.queued) {
      if (key.startsWith(prefix)) {
        this.queued.delete(key);
      }
    }
    this.pinnedByScope.delete(chapterId);
  }

  private enqueueTargets(targets: FrameTarget[], priorityBias: number): Set<string> {
    const chapterKeys = new Set<string>();

    for (const target of targets) {
      const chapter = this.chaptersById.get(target.chapterId);
      if (!chapter || chapter.frameCount <= 0) continue;

      const key = makeFrameKey(target.chapterId, target.frameIndex);
      chapterKeys.add(key);
      this.desiredKeys.add(key);

      if (this.cache.has(key)) {
        const entry = this.cache.get(key);
        if (entry) {
          this.tick += 1;
          entry.lastUsed = this.tick;
        }
        continue;
      }

      const url = formatFrameUrl(chapter, target.frameIndex, this.isMobile);
      const hasBlob = this.blobCache.has(url);

      const failAttempts = this.failedKeys.get(key) ?? 0;
      if (!hasBlob && failAttempts >= 2) continue;

      const adjustedPriority =
        priorityBias + (hasBlob ? Math.max(0, target.priority - 0.25) : target.priority);

      const running = this.inFlight.get(key);
      if (running) {
        running.priority = Math.min(running.priority, adjustedPriority);
        continue;
      }

      const existing = this.queued.get(key);
      if (existing) {
        existing.priority = adjustedPriority;
        continue;
      }

      this.queued.set(key, {
        priority: adjustedPriority,
        controller: new AbortController(),
        chapterId: target.chapterId,
        frameIndex: target.frameIndex,
        url,
      });
    }

    return chapterKeys;
  }

  public getStats(): FrameLoadStats {
    const loadedByChapter: Record<string, number> = {};
    for (const key of this.loadedEver) {
      const parsed = parseFrameKey(key);
      if (!parsed) continue;
      loadedByChapter[parsed.chapterId] = (loadedByChapter[parsed.chapterId] ?? 0) + 1;
    }
    return {
      cachedCount: this.cache.size,
      cacheLimit: this.maxCachedFrames,
      blobCachedCount: this.blobCache.size,
      blobCachedBytes: this.blobCacheBytes,
      loadedUniqueCount: this.loadedEver.size,
      loadedByChapter,
      errorCount: this.errorCount,
    };
  }

  public destroy(): void {
    this.destroyed = true;
    for (const pending of this.inFlight.values()) {
      pending.controller.abort();
    }
    this.inFlight.clear();
    this.queued.clear();
    this.desiredKeys.clear();
    this.blobFetchInFlight.clear();
    this.chapterListeners.clear();
    for (const entry of this.cache.values()) {
      releaseDecodedFrame(entry.asset);
    }
    this.cache.clear();
    this.blobCache.clear();
    this.blobCacheBytes = 0;
    this.pinnedByScope.clear();
  }

  private pumpQueue(): void {
    if (this.destroyed) return;

    while (this.inFlight.size < this.concurrency && this.queued.size > 0) {
      let bestKey: string | null = null;
      let bestEntry: PendingEntry | null = null;

      for (const [key, entry] of this.queued) {
        if (!bestEntry || entry.priority < bestEntry.priority) {
          bestKey = key;
          bestEntry = entry;
        }
      }

      if (!bestKey || !bestEntry) break;
      this.queued.delete(bestKey);
      this.inFlight.set(bestKey, bestEntry);

      void this.executeLoad(bestKey, bestEntry);
    }
  }

  private async fetchBlobOnce(url: string, signal: AbortSignal): Promise<Blob> {
    const cached = this.blobCache.get(url);
    if (cached) {
      this.tick += 1;
      cached.lastUsed = this.tick;
      return cached.blob;
    }

    const existingPromise = this.blobFetchInFlight.get(url);
    if (existingPromise) {
      return existingPromise;
    }

    const promise = (async () => {
      const response = await fetch(url, {
        signal,
        credentials: 'same-origin',
        cache: 'force-cache',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} loading frame: ${url}`);
      }
      const blob = await response.blob();
      if (!this.destroyed) {
        this.storeBlob(url, blob);
      }
      return blob;
    })();

    this.blobFetchInFlight.set(url, promise);
    try {
      return await promise;
    } finally {
      if (this.blobFetchInFlight.get(url) === promise) {
        this.blobFetchInFlight.delete(url);
      }
    }
  }

  private storeBlob(url: string, blob: Blob): void {
    if (this.blobCache.has(url)) {
      const existing = this.blobCache.get(url)!;
      this.tick += 1;
      existing.lastUsed = this.tick;
      return;
    }

    const size = Math.max(0, blob.size || 0);
    if (size > this.maxBlobCacheBytes) return;

    this.tick += 1;
    this.blobCache.set(url, { url, blob, size, lastUsed: this.tick });
    this.blobCacheBytes += size;
    this.evictBlobsIfNeeded(url);
  }

  private evictBlobsIfNeeded(keepUrl: string): void {
    while (this.blobCacheBytes > this.maxBlobCacheBytes && this.blobCache.size > 1) {
      let oldestUrl: string | null = null;
      let oldestTick = Number.POSITIVE_INFINITY;

      for (const [url, entry] of this.blobCache) {
        if (url === keepUrl) continue;
        if (entry.lastUsed < oldestTick) {
          oldestTick = entry.lastUsed;
          oldestUrl = url;
        }
      }

      if (!oldestUrl) break;
      const victim = this.blobCache.get(oldestUrl);
      if (victim) {
        this.blobCacheBytes = Math.max(0, this.blobCacheBytes - victim.size);
      }
      this.blobCache.delete(oldestUrl);
    }
  }

  private markLoaded(key: string, chapterId: string): void {
    if (!this.loadedEver.has(key)) {
      this.loadedEver.add(key);
      this.loadedCountByChapter.set(
        chapterId,
        (this.loadedCountByChapter.get(chapterId) ?? 0) + 1
      );
    }
  }

  private async executeLoad(key: string, pending: PendingEntry): Promise<void> {
    try {
      let asset: DecodedFrame;

      if (
        typeof fetch === 'function' &&
        (canUseCreateImageBitmap() || typeof URL?.createObjectURL === 'function')
      ) {
        const blob = await this.fetchBlobOnce(pending.url, pending.controller.signal);
        if (this.destroyed || pending.controller.signal.aborted) {
          return;
        }

        // Keep compressed Blob warm and skip GPU decode if frame scrolled out while downloading.
        if (
          this.cache.size >= this.maxCachedFrames &&
          !this.desiredKeys.has(key) &&
          !this.isPinned(key)
        ) {
          this.inFlight.delete(key);
          this.markLoaded(key, pending.chapterId);
          this.scheduleStatsEmit();
          return;
        }

        asset = await decodeFromBlob(blob, pending.controller.signal);
      } else {
        asset = await loadViaHtmlImage(pending.url, pending.controller.signal);
      }

      if (this.destroyed || pending.controller.signal.aborted) {
        releaseDecodedFrame(asset);
        return;
      }

      this.inFlight.delete(key);
      this.tick += 1;
      this.cache.set(key, {
        key,
        chapterId: pending.chapterId,
        frameIndex: pending.frameIndex,
        asset,
        lastUsed: this.tick,
      });
      this.markLoaded(key, pending.chapterId);
      this.failedKeys.delete(key);

      this.evictDecodedIfNeeded();
      this.onFrameLoaded?.(pending.chapterId, pending.frameIndex);
      const listeners = this.chapterListeners.get(pending.chapterId);
      if (listeners) {
        for (const listener of listeners) {
          listener.onFrameLoaded?.(pending.frameIndex);
        }
      }
      this.scheduleStatsEmit();
    } catch (err) {
      this.inFlight.delete(key);
      if (this.destroyed || (err instanceof DOMException && err.name === 'AbortError')) {
        return;
      }
      const nextAttempts = (this.failedKeys.get(key) ?? 0) + 1;
      this.failedKeys.set(key, nextAttempts);
      this.errorCount += 1;
      this.errorCountByChapter.set(
        pending.chapterId,
        (this.errorCountByChapter.get(pending.chapterId) ?? 0) + 1
      );
      const error = err instanceof Error ? err : new Error(String(err));
      this.onError?.(error, {
        chapterId: pending.chapterId,
        frameIndex: pending.frameIndex,
      });
      const listeners = this.chapterListeners.get(pending.chapterId);
      if (listeners) {
        for (const listener of listeners) {
          listener.onError?.(error, pending.frameIndex);
        }
      }
      this.scheduleStatsEmit();
    } finally {
      this.pumpQueue();
    }
  }

  private evictDecodedIfNeeded(): void {
    while (this.cache.size > this.maxCachedFrames) {
      let oldestKey: string | null = null;
      let oldestTick = Number.POSITIVE_INFINITY;

      for (const [key, entry] of this.cache) {
        if (this.isPinned(key)) continue;
        if (entry.lastUsed < oldestTick) {
          oldestTick = entry.lastUsed;
          oldestKey = key;
        }
      }

      if (!oldestKey) break;
      const victim = this.cache.get(oldestKey);
      if (victim) {
        releaseDecodedFrame(victim.asset);
      }
      this.cache.delete(oldestKey);
    }
  }

  private scheduleStatsEmit(): void {
    if (this.statsScheduled || this.destroyed) return;
    this.statsScheduled = true;

    const emit = () => {
      this.statsScheduled = false;
      if (this.destroyed) return;
      this.onStatsChange?.(this.getStats());
      for (const listeners of this.chapterListeners.values()) {
        for (const listener of listeners) {
          listener.onStatsChange?.();
        }
      }
    };

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(emit);
    } else {
      setTimeout(emit, 16);
    }
  }
}
