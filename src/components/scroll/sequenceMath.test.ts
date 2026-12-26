import { describe, expect, it } from 'vitest';
import type { ScrollChapter } from '../../types/scrollMedia';
import {
  buildChapterTimelines,
  computeDrawRect,
  computePreloadTargets,
  computeScrollTravelVh,
  findNearestLoadedFrame,
  formatFrameUrl,
  makeFrameKey,
  parseFrameKey,
  resolveChapterGlobalProgress,
  resolveScrollFrameState,
} from './sequenceMath';

function makeChapter(overrides: Partial<ScrollChapter> = {}): ScrollChapter {
  return {
    id: 'ch-01',
    index: 0,
    title: 'Grounding',
    alt: 'Real practitioner grounding pose',
    frameCount: 40,
    frameStartIndex: 1,
    fps: 12,
    width: 1280,
    height: 720,
    aspectRatio: 16 / 9,
    scrollWeight: 1,
    poster: '/scroll-media/ch-01/poster.webp',
    framesPattern: '/scroll-media/ch-01/desktop/frame_{index:04d}.webp',
    mobileFramesPattern: '/scroll-media/ch-01/mobile/frame_{index:04d}.webp',
    ...overrides,
  };
}

describe('sequenceMath', () => {
  it('formats frame URLs for desktop, mobile, explicit lists, and printf tokens', () => {
    const ch = makeChapter();
    expect(formatFrameUrl(ch, 0, false)).toBe('/scroll-media/ch-01/desktop/frame_0001.webp');
    expect(formatFrameUrl(ch, 9, false)).toBe('/scroll-media/ch-01/desktop/frame_0010.webp');
    expect(formatFrameUrl(ch, 39, true)).toBe('/scroll-media/ch-01/mobile/frame_0040.webp');
    expect(formatFrameUrl(ch, 99, false)).toBe('/scroll-media/ch-01/desktop/frame_0040.webp');

    const zeroBased = makeChapter({
      frameStartIndex: 0,
      framesPattern: '/seq/f-%03d.webp',
      mobileFramesPattern: undefined,
    });
    expect(formatFrameUrl(zeroBased, 0, false)).toBe('/seq/f-000.webp');
    expect(formatFrameUrl(zeroBased, 5, true)).toBe('/seq/f-005.webp');

    const explicit = makeChapter({
      frames: ['/a.webp', '/b.webp'],
      mobileFrames: ['/ma.webp', '/mb.webp'],
      frameCount: 2,
    });
    expect(formatFrameUrl(explicit, 1, false)).toBe('/b.webp');
    expect(formatFrameUrl(explicit, 1, true)).toBe('/mb.webp');
  });

  it('builds contiguous weighted chapter timelines summing to [0, 1]', () => {
    const chapters = [
      makeChapter({ id: 'a', index: 0, scrollWeight: 1 }),
      makeChapter({ id: 'b', index: 1, scrollWeight: 2 }),
      makeChapter({ id: 'c', index: 2, scrollWeight: 1 }),
    ];
    const timelines = buildChapterTimelines(chapters, 0.12);
    expect(timelines).toHaveLength(3);
    expect(timelines[0].start).toBeCloseTo(0);
    expect(timelines[0].end).toBeCloseTo(0.25);
    expect(timelines[1].start).toBeCloseTo(0.25);
    expect(timelines[1].end).toBeCloseTo(0.75);
    expect(timelines[2].start).toBeCloseTo(0.75);
    expect(timelines[2].end).toBe(1);
    expect(computeScrollTravelVh(timelines, 100)).toBeCloseTo(400);
  });

  it('maps scroll progress bidirectionally and dissolves smoothly across chapter boundary', () => {
    const timelines = buildChapterTimelines(
      [
        makeChapter({ id: 'a', index: 0, frameCount: 21, transitionOverlap: 0.2 }),
        makeChapter({ id: 'b', index: 1, frameCount: 11, transitionOverlap: 0.2 }),
      ],
      0.12
    );

    const start = resolveScrollFrameState(0, timelines)!;
    expect(start.activeChapterIndex).toBe(0);
    expect(start.activeFrameIndex).toBe(0);
    expect(start.transitionAlpha).toBe(0);

    // Mid-dissolve in chapter A (chapter A spans [0, 0.5], overlap starts at 0.8 * 0.5 = 0.4)
    const dissolve = resolveScrollFrameState(0.45, timelines)!;
    expect(dissolve.activeChapterIndex).toBe(0);
    expect(dissolve.transitionTimeline?.chapter.id).toBe('b');
    expect(dissolve.transitionFrameIndex).toBe(0);
    expect(dissolve.transitionAlpha).toBeCloseTo(0.5);

    // Reversing back below overlap clears dissolve symmetrically
    const reversed = resolveScrollFrameState(0.25, timelines)!;
    expect(reversed.activeChapterIndex).toBe(0);
    expect(reversed.activeFrameIndex).toBe(10);
    expect(reversed.transitionTimeline).toBeNull();
    expect(reversed.transitionAlpha).toBe(0);

    // End of runway hits exact last frame of final chapter
    const end = resolveScrollFrameState(1, timelines)!;
    expect(end.activeChapterIndex).toBe(1);
    expect(end.activeFrameIndex).toBe(10);
    expect(end.transitionTimeline).toBeNull();
  });

  it('biases bidirectional preload targets toward scroll direction and warms next chapter', () => {
    const timelines = buildChapterTimelines([
      makeChapter({ id: 'a', index: 0, frameCount: 30 }),
      makeChapter({ id: 'b', index: 1, frameCount: 20 }),
    ]);

    const resolvedDown = resolveScrollFrameState(0.35, timelines)!;
    const downTargets = computePreloadTargets(resolvedDown, timelines, 4, 2, 1);
    expect(downTargets[0]).toMatchObject({
      chapterId: 'a',
      frameIndex: resolvedDown.activeFrameIndex,
      priority: 0,
    });
    expect(downTargets.some((t) => t.chapterId === 'a' && t.frameIndex === resolvedDown.activeFrameIndex + 4)).toBe(true);
    expect(downTargets.some((t) => t.chapterId === 'b' && t.frameIndex === 0)).toBe(true);

    const upTargets = computePreloadTargets(resolvedDown, timelines, 4, 2, -1);
    expect(upTargets[1]).toMatchObject({
      chapterId: 'a',
      frameIndex: resolvedDown.activeFrameIndex - 1,
    });
  });

  it('finds nearest loaded frame without blank flashes and breaks ties backward', () => {
    const loaded = new Set([2, 8]);
    expect(findNearestLoadedFrame(5, 10, (i) => loaded.has(i))).toBe(2);
    expect(findNearestLoadedFrame(6, 10, (i) => loaded.has(i))).toBe(8);
    expect(findNearestLoadedFrame(8, 10, (i) => loaded.has(i))).toBe(8);
    expect(findNearestLoadedFrame(4, 10, () => false)).toBeNull();
  });

  it('computes contain and cover draw rects preserving exact aspect ratio and focal bounds', () => {
    const contain = computeDrawRect(1600, 900, 800, 800, 'contain');
    expect(contain.dw).toBeCloseTo(800);
    expect(contain.dh).toBeCloseTo(450);
    expect(contain.dx).toBeCloseTo(0);
    expect(contain.dy).toBeCloseTo(175);

    const coverTop = computeDrawRect(900, 1600, 1000, 500, 'cover', { x: 0.5, y: 0.2 });
    expect(coverTop.dw).toBeCloseTo(1000);
    expect(coverTop.dh).toBeCloseTo((1000 * 1600) / 900);
    expect(coverTop.dy).toBeLessThanOrEqual(0);
    expect(coverTop.dy + coverTop.dh).toBeGreaterThanOrEqual(500);
  });

  it('round-trips frame keys and resolves chapter global scroll offsets', () => {
    const key = makeFrameKey('seq-01-opening', 14);
    expect(parseFrameKey(key)).toEqual({ chapterId: 'seq-01-opening', frameIndex: 14 });
    expect(parseFrameKey('invalid')).toBeNull();

    const timelines = buildChapterTimelines([
      makeChapter({ id: 'first', index: 0, scrollWeight: 1 }),
      makeChapter({ id: 'second', index: 1, scrollWeight: 1 }),
    ]);
    expect(resolveChapterGlobalProgress(timelines, 'second', 0.5)).toBeCloseTo(0.75);
    expect(resolveChapterGlobalProgress(timelines, 'missing', 0)).toBeNull();
  });
});
