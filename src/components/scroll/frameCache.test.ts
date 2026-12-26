import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ScrollChapter } from '../../types/scrollMedia';
import { FrameCache } from './frameCache';

function makeChapter(id: string, frameCount: number): ScrollChapter {
  return {
    id,
    index: 0,
    title: id,
    alt: id,
    frameCount,
    frameStartIndex: 1,
    fps: 12,
    width: 640,
    height: 360,
    aspectRatio: 16 / 9,
    scrollWeight: 1,
    poster: `/${id}/poster.webp`,
    framesPattern: `/${id}/frame_{index:04d}.webp`,
  };
}

describe('FrameCache', () => {
  const closedIds: number[] = [];
  const origFetch = globalThis.fetch;
  const origCreateImageBitmap = window.createImageBitmap;
  const origImageBitmap = globalThis.ImageBitmap;

  class FakeImageBitmap {
    public readonly id: number;
    public readonly width = 640;
    public readonly height = 360;
    constructor(id: number) {
      this.id = id;
    }
    close() {
      closedIds.push(this.id);
    }
  }

  beforeEach(() => {
    closedIds.length = 0;
    let nextId = 1;
    // @ts-expect-error test mock
    globalThis.ImageBitmap = FakeImageBitmap;
    globalThis.fetch = vi.fn(async (url: string | URL | Request) => {
      return {
        ok: true,
        status: 200,
        blob: async () => ({ url: String(url), size: 50_000 }) as unknown as Blob,
      } as Response;
    });
    window.createImageBitmap = vi.fn(async () => {
      const bm = new FakeImageBitmap(nextId);
      nextId += 1;
      return bm as unknown as ImageBitmap;
    });
  });

  afterEach(() => {
    globalThis.fetch = origFetch;
    window.createImageBitmap = origCreateImageBitmap;
    globalThis.ImageBitmap = origImageBitmap;
  });

  it('evicts oldest unpinned frames and calls ImageBitmap.close() without evicting pinned frames', async () => {
    const loaded: string[] = [];
    const cache = new FrameCache({
      chapters: [makeChapter('ch', 20)],
      isMobile: true,
      maxCachedFrames: 8,
      concurrency: 4,
      onFrameLoaded: (chapterId, frameIndex) => {
        loaded.push(`${chapterId}:${frameIndex}`);
      },
    });

    cache.setPinned(['ch::0']);
    cache.requestTargets(
      Array.from({ length: 12 }, (_, i) => ({
        chapterId: 'ch',
        frameIndex: i,
        priority: i,
      }))
    );

    await vi.waitFor(() => {
      expect(loaded.length).toBe(12);
    });

    const stats = cache.getStats();
    expect(stats.cachedCount).toBe(8);
    expect(stats.blobCachedCount).toBe(12);
    expect(stats.loadedUniqueCount).toBe(12);
    expect(cache.has('ch', 0)).toBe(true);
    expect(cache.has('ch', 11)).toBe(true);
    expect(closedIds.length).toBe(4);
    expect(closedIds).not.toContain(1);

    cache.destroy();
    expect(closedIds.length).toBe(12);
  });

  it('re-decodes evicted frames from compressed Blob cache with zero duplicate HTTP fetches', async () => {
    const cache = new FrameCache({
      chapters: [makeChapter('ch', 15)],
      isMobile: false,
      maxCachedFrames: 8,
      concurrency: 4,
    });

    // Load 12 frames -> frames 0..3 evicted from ImageBitmap cache, retained as compressed Blobs.
    cache.requestTargets(
      Array.from({ length: 12 }, (_, i) => ({
        chapterId: 'ch',
        frameIndex: i,
        priority: i,
      }))
    );
    await vi.waitFor(() => {
      expect(cache.getStats().loadedUniqueCount).toBe(12);
    });
    expect(cache.has('ch', 1)).toBe(false);
    expect(globalThis.fetch).toHaveBeenCalledTimes(12);
    expect(window.createImageBitmap).toHaveBeenCalledTimes(12);

    // Reverse scroll back to evicted frames 1 & 2 -> must re-decode locally with 0 extra fetches.
    cache.requestTargets([
      { chapterId: 'ch', frameIndex: 1, priority: 0 },
      { chapterId: 'ch', frameIndex: 2, priority: 1 },
    ]);
    await vi.waitFor(() => {
      expect(cache.has('ch', 1)).toBe(true);
      expect(cache.has('ch', 2)).toBe(true);
    });

    expect(globalThis.fetch).toHaveBeenCalledTimes(12);
    expect(window.createImageBitmap).toHaveBeenCalledTimes(14);
    cache.destroy();
  });

  it('cancels stale queued entries when scroll window shifts', async () => {
    let loadedCount = 0;
    const cache = new FrameCache({
      chapters: [makeChapter('ch', 20)],
      isMobile: false,
      maxCachedFrames: 12,
      concurrency: 1,
      onFrameLoaded: () => {
        loadedCount += 1;
      },
    });

    // Queue frames 0..5, then immediately shift to 15..16.
    cache.requestTargets([
      { chapterId: 'ch', frameIndex: 0, priority: 0 },
      { chapterId: 'ch', frameIndex: 1, priority: 1 },
      { chapterId: 'ch', frameIndex: 2, priority: 2 },
      { chapterId: 'ch', frameIndex: 3, priority: 3 },
      { chapterId: 'ch', frameIndex: 4, priority: 4 },
      { chapterId: 'ch', frameIndex: 5, priority: 5 },
    ]);
    cache.requestTargets([
      { chapterId: 'ch', frameIndex: 15, priority: 0 },
      { chapterId: 'ch', frameIndex: 16, priority: 1 },
    ]);

    await vi.waitFor(() => {
      expect(cache.has('ch', 15)).toBe(true);
      expect(cache.has('ch', 16)).toBe(true);
    });

    // Only frame 0 (already in-flight) + 15 + 16 should have loaded.
    expect(loadedCount).toBeLessThanOrEqual(3);
    expect(cache.has('ch', 5)).toBe(false);
    cache.destroy();
  });

  it('drops detached (0x0) ImageBitmap entries from get() and has()', async () => {
    const cache = new FrameCache({
      chapters: [makeChapter('ch', 4)],
      isMobile: false,
      maxCachedFrames: 4,
      concurrency: 2,
    });

    cache.requestTargets([{ chapterId: 'ch', frameIndex: 0, priority: 0 }]);
    await vi.waitFor(() => {
      expect(cache.has('ch', 0)).toBe(true);
    });

    const bm = cache.get('ch', 0) as unknown as { width: number; height: number };
    expect(bm).not.toBeNull();
    // Simulate a closed/detached ImageBitmap reporting 0x0 dimensions.
    bm.width = 0;
    bm.height = 0;

    expect(cache.has('ch', 0)).toBe(false);
    expect(cache.get('ch', 0)).toBeNull();
    cache.destroy();
  });
});
