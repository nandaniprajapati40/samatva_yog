import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AsanaEntry, AsanaInstructionStep } from '../../types/asanaLibrary';
import type { ScrollChapter } from '../../types/scrollMedia';
import { isValidAsanaLibrary } from '../../hooks/useAsanaLibrary';
import {
  computeAsanaPreloadTargets,
  computeAsanaScrollVh,
  mapMorphProgressToStepFrame,
  mapProgressToFrameIndex,
  resolveActiveStep,
  resolveAsanaTargetProgress,
  resolveKeyframeMorphState,
  resolveTransitionMode,
} from './asanaMath';
import { FrameCache } from './frameCache';

const SAMPLE_STEPS: AsanaInstructionStep[] = [
  {
    id: 'step-1',
    stepNumber: 1,
    title: 'Root & Ground',
    startFrame: 0,
    endFrame: 29,
    startProgress: 0,
    endProgress: 0.3,
    whatToDo: 'Stand tall and ground through the sole of the standing foot.',
    breathing: 'Steady natural inhale.',
    alignment: 'Soft knee, level hips.',
    phase: 'entry',
  },
  {
    id: 'step-2',
    stepNumber: 2,
    title: 'Place Foot & Rise',
    startFrame: 30,
    endFrame: 69,
    startProgress: 0.3,
    endProgress: 0.7,
    whatToDo: 'Draw the sole gently to inner calf or thigh and lift arms overhead.',
    breathing: 'Inhale tall, soften shoulders on exhale.',
    alignment: 'Avoid pressing directly against the knee joint.',
    phase: 'hold',
  },
  {
    id: 'step-3',
    stepNumber: 3,
    title: 'Release with Control',
    startFrame: 70,
    endFrame: 99,
    startProgress: 0.7,
    endProgress: 1,
    whatToDo: 'Lower hands and return the lifted foot softly to the mat.',
    breathing: 'Slow steadying exhale.',
    alignment: 'Keep gaze steady on one soft point.',
    phase: 'return',
  },
];

function makeAsana(overrides: Partial<AsanaEntry> = {}): AsanaEntry {
  return {
    id: 'vrksasana',
    index: 0,
    category: 'balancing',
    sanskritName: 'Vrksasana',
    englishName: 'Tree Pose',
    summary: 'Calm standing balance cultivating steadiness and focus.',
    benefits: ['Supports ankle and leg stability'],
    precautions: ['Keep lifted foot clear of the knee joint'],
    media: {
      strategy: 'sequence',
      hasAlpha: true,
      frameCount: 100,
      frameStartIndex: 1,
      fps: 20,
      width: 540,
      height: 960,
      aspectRatio: 540 / 960,
      poster: '/scroll-media/asanas/vrksasana/poster.webp',
      framesPattern: '/scroll-media/asanas/vrksasana/desktop/frame_{index:04d}.webp',
    },
    scroll: {
      scrollWeight: 1.2,
    },
    steps: SAMPLE_STEPS,
    ...overrides,
  };
}

function makeCacheChapter(id: string, frameCount: number): ScrollChapter {
  return {
    id,
    index: 0,
    title: id,
    alt: id,
    frameCount,
    frameStartIndex: 1,
    fps: 24,
    width: 540,
    height: 960,
    aspectRatio: 9 / 16,
    scrollWeight: 1,
    poster: `/${id}/poster.webp`,
    framesPattern: `/${id}/frame_{index:04d}.webp`,
  };
}

describe('asanaMath', () => {
  it('maps scroll progress symmetrically forward and backward to exact frame indices', () => {
    expect(mapProgressToFrameIndex(0, 100)).toBe(0);
    expect(mapProgressToFrameIndex(0.5, 101)).toBe(50);
    expect(mapProgressToFrameIndex(1, 100)).toBe(99);
    expect(mapProgressToFrameIndex(0.25, 1)).toBe(0);
  });

  it('resolves active step cleanly across forward and reverse frame boundaries', () => {
    // Forward
    expect(resolveActiveStep(SAMPLE_STEPS, 0, 0).step?.stepNumber).toBe(1);
    expect(resolveActiveStep(SAMPLE_STEPS, 29, 0.29).step?.stepNumber).toBe(1);
    expect(resolveActiveStep(SAMPLE_STEPS, 30, 0.3).step?.stepNumber).toBe(2);
    expect(resolveActiveStep(SAMPLE_STEPS, 70, 0.7).step?.stepNumber).toBe(3);
    expect(resolveActiveStep(SAMPLE_STEPS, 99, 1).stepProgress).toBeCloseTo(1);

    // Reverse exact match
    expect(resolveActiveStep(SAMPLE_STEPS, 69, 0.69).step?.stepNumber).toBe(2);
    expect(resolveActiveStep(SAMPLE_STEPS, 29, 0.29).step?.stepNumber).toBe(1);
    expect(resolveActiveStep(SAMPLE_STEPS, 0, 0).stepProgress).toBeCloseTo(0);

    // Empty steps
    expect(resolveActiveStep([], 10, 0.5)).toEqual({
      step: null,
      stepIndex: -1,
      stepProgress: 0,
    });
  });

  it('computes scroll height honoring explicit recommendedVh and resolves step jump progress', () => {
    const asana = makeAsana();
    expect(computeAsanaScrollVh(asana, 200)).toBeCloseTo(240);
    expect(
      computeAsanaScrollVh(makeAsana({ scroll: { scrollWeight: 1, recommendedVh: 340 } }), 200)
    ).toBe(340);

    expect(resolveAsanaTargetProgress(asana, { stepNumber: 2 })).toBeCloseTo(0.3);
    expect(resolveAsanaTargetProgress(asana, { frameIndex: 99 })).toBeCloseTo(1);
    expect(resolveAsanaTargetProgress(asana, { progress: 0.42 })).toBeCloseTo(0.42);
  });

  it('biases preload targets forward or backward matching scroll direction', () => {
    const asana = makeAsana();
    const down = computeAsanaPreloadTargets(asana, 40, 5, 2, 1);
    expect(down[0]).toEqual({ chapterId: 'vrksasana', frameIndex: 40, priority: 0 });
    expect(down[1]).toEqual({ chapterId: 'vrksasana', frameIndex: 41, priority: 1 });
    expect(down.some((t) => t.frameIndex === 45)).toBe(true);

    const up = computeAsanaPreloadTargets(asana, 40, 5, 2, -1);
    expect(up[0]).toEqual({ chapterId: 'vrksasana', frameIndex: 40, priority: 0 });
    expect(up[1]).toEqual({ chapterId: 'vrksasana', frameIndex: 39, priority: 1 });
    expect(up.some((t) => t.frameIndex === 35)).toBe(true);
  });

  it('validates expandable multi-category AsanaLibraryManifest objects', () => {
    const valid = {
      version: '2.0.0',
      brandPalette: { background: '#FCF9F4', surface: '#F5EFE4', ink: '#2E1418', accent: '#4B0F17' },
      categories: [
        { id: 'balancing', label: 'Balancing' },
        { id: 'custom-vinyasa', label: 'Vinyasa Flow' },
      ],
      hero: {
        poster: '/scroll-media/hero/poster.webp',
        hasAlpha: true,
        alt: 'Yoga practitioner',
        width: 540,
        height: 960,
        aspectRatio: 9 / 16,
      },
      asanas: [makeAsana({ category: 'custom-vinyasa' })],
    };
    expect(isValidAsanaLibrary(valid)).toBe(true);
    expect(isValidAsanaLibrary({ ...valid, asanas: [] })).toBe(false);
    expect(isValidAsanaLibrary({ version: '2.0.0' })).toBe(false);
  });

  it('auto-enables crossfade-morph for sparse keyframes and reverses eased curves symmetrically', () => {
    const sparse = makeAsana({
      media: {
        ...makeAsana().media,
        frameCount: 4,
      },
      steps: [
        { ...SAMPLE_STEPS[0], startFrame: 0, endFrame: 0, startProgress: 0, endProgress: 0.25 },
        { ...SAMPLE_STEPS[1], startFrame: 1, endFrame: 1, startProgress: 0.25, endProgress: 0.5 },
        { ...SAMPLE_STEPS[2], startFrame: 2, endFrame: 2, startProgress: 0.5, endProgress: 0.75 },
        { ...SAMPLE_STEPS[2], id: 'step-4', stepNumber: 4, startFrame: 3, endFrame: 3, startProgress: 0.75, endProgress: 1 },
      ],
    });
    expect(resolveTransitionMode(sparse)).toBe('crossfade-morph');
    expect(resolveTransitionMode(makeAsana())).toBe('sequence');
    expect(resolveTransitionMode(makeAsana(), 'crossfade-morph')).toBe('crossfade-morph');

    // N - 1 = 3 intervals across [0, 1]; segment 0 spans [0, 0.333], holdFraction=0.22 => hold [0, 0.073]
    const hold = resolveKeyframeMorphState(0.03, 4, false);
    expect(hold.phase).toBe('hold');
    expect(hold.fromFrameIndex).toBe(0);
    expect(hold.toFrameIndex).toBeNull();
    expect(hold.fromAlpha).toBe(1);
    expect(hold.fromScale).toBeGreaterThanOrEqual(0.99);
    expect(hold.fromScale).toBeLessThanOrEqual(1.015);

    // Fluid optical transition inside segment 0 (`~78%` of interval: active on nearly every wheel notch!)
    const transA = resolveKeyframeMorphState(0.2, 4, false);
    const transB = resolveKeyframeMorphState(0.2, 4, false);
    expect(transA.phase).toBe('transition');
    expect(transA.fromFrameIndex).toBe(0);
    expect(transA.toFrameIndex).toBe(1);
    expect(transA.blend).toBeGreaterThan(0);
    expect(transA.blend).toBeLessThan(1);
    expect(transA.fromAlpha + transA.toAlpha).toBeCloseTo(1, 5);
    expect(transA).toEqual(transB); // Exact symmetric reversal with zero hysteresis

    // Final keyframe holds cleanly at progress === 1 without blending past frameCount - 1
    const end = resolveKeyframeMorphState(1, 4, false);
    expect(end.phase).toBe('hold');
    expect(end.fromFrameIndex).toBe(3);
    expect(end.toFrameIndex).toBeNull();

    // Reduced motion disables drift/scale/blend
    const rm = resolveKeyframeMorphState(0.2, 4, true);
    expect(rm.phase).toBe('hold');
    expect(rm.fromScale).toBe(1);
    expect(rm.fromTranslateY).toBe(0);
    expect(rm.blend).toBe(0);

    expect(mapMorphProgressToStepFrame(0, 4)).toBe(0);
    expect(mapMorphProgressToStepFrame(0.33, 4)).toBe(1);
    expect(mapMorphProgressToStepFrame(0.67, 4)).toBe(2);
    expect(mapMorphProgressToStepFrame(1, 4)).toBe(3);
    expect(resolveAsanaTargetProgress(sparse, { stepNumber: 3 })).toBeCloseTo(2 / 3, 2);

    // Caps sparse runway cleanly so every wheel notch moves without sluggish dead zones
    expect(
      computeAsanaScrollVh(
        makeAsana({ media: { ...makeAsana().media, frameCount: 4 }, scroll: { scrollWeight: 1.65, recommendedVh: 220 } }),
        150
      )
    ).toBe(180);
  });
});

describe('Shared FrameCache multi-asana behavior', () => {
  const closedIds: number[] = [];
  const origFetch = globalThis.fetch;
  const origCreateImageBitmap = window.createImageBitmap;
  const origImageBitmap = globalThis.ImageBitmap;

  class FakeImageBitmap {
    public readonly id: number;
    public readonly width = 540;
    public readonly height = 960;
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
    globalThis.fetch = vi.fn(async (url: string | URL | Request) => ({
      ok: true,
      status: 200,
      // 1 MB fake blob so 4 MB cap exercises Blob LRU eviction deterministically!
      blob: async () => ({ url: String(url), size: 1024 * 1024 }) as unknown as Blob,
    } as Response));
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

  it('isolates per-asana queues/pins and enforces bounded Blob LRU eviction for unlimited library scale', async () => {
    const cache = new FrameCache({
      chapters: [makeCacheChapter('a', 10), makeCacheChapter('b', 10)],
      isMobile: false,
      maxCachedFrames: 8,
      maxBlobCacheBytes: 4 * 1024 * 1024, // 4 MB cap (constructor floor is 4 MB)
      concurrency: 2,
    });

    cache.setScopedPinned('a', ['a::0']);
    cache.setScopedPinned('b', ['b::0']);

    cache.setChapterTargets('a', [
      { chapterId: 'a', frameIndex: 0, priority: 0 },
      { chapterId: 'a', frameIndex: 1, priority: 1 },
      { chapterId: 'a', frameIndex: 2, priority: 2 },
    ]);
    cache.setChapterTargets('b', [
      { chapterId: 'b', frameIndex: 0, priority: 0 },
      { chapterId: 'b', frameIndex: 1, priority: 1 },
      { chapterId: 'b', frameIndex: 2, priority: 2 },
    ]);

    await vi.waitFor(() => {
      expect(cache.getChapterLoadedCount('a')).toBe(3);
      expect(cache.getChapterLoadedCount('b')).toBe(3);
    });

    expect(cache.has('a', 0)).toBe(true);
    expect(cache.has('b', 0)).toBe(true);
    // Bounded Blob LRU must stay <= 4 MB even after loading 6 x 1 MB frames.
    expect(cache.getStats().blobCachedBytes).toBeLessThanOrEqual(4 * 1024 * 1024);

    // Clearing chapter 'a' removes only 'a' targets/pins without affecting 'b'.
    cache.clearChapterTargets('a');
    expect(cache.has('b', 0)).toBe(true);

    cache.destroy();
    expect(closedIds.length).toBe(6);
  });
});
