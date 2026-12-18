import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MotionProvider } from '../../context/MotionContext';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { VideoBackdrop3D } from './VideoBackdrop3D';
import { computeAwakenedVideoOpacityTarget, stepVideoOpacityBlend } from './media3DPrimitives';

function mockMediaPlaybackState(initialPaused = true) {
  let isPaused = initialPaused;
  const origPlay = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'play');
  const origPause = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'pause');
  const origPaused = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'paused');

  const playMock = vi.fn().mockImplementation(async () => {
    isPaused = false;
  });
  const pauseMock = vi.fn().mockImplementation(() => {
    isPaused = true;
  });

  Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
  Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });
  Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
    configurable: true,
    get: () => isPaused,
  });

  const restore = () => {
    if (origPlay) Object.defineProperty(HTMLMediaElement.prototype, 'play', origPlay);
    if (origPause) Object.defineProperty(HTMLMediaElement.prototype, 'pause', origPause);
    if (origPaused) Object.defineProperty(HTMLMediaElement.prototype, 'paused', origPaused);
  };

  return { playMock, pauseMock, restore };
}

function mockWebGLAvailable() {
  const origWebGL = (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext;
  const origGetContext = HTMLCanvasElement.prototype.getContext;
  const loseContext = vi.fn();

  (window as unknown as { WebGLRenderingContext: unknown }).WebGLRenderingContext = function () {};
  HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => ({
    getExtension: () => ({ loseContext }),
  }));

  return () => {
    HTMLCanvasElement.prototype.getContext = origGetContext;
    (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext = origWebGL;
  };
}

describe('VideoBackdrop3D', () => {
  it('starts visible by default, sets playbackRate, plays video when motion is active, and renders zero img tags', async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container, rerender } = render(
      <MotionProvider initialPaused={false}>
        <VideoBackdrop3D videoSrc={MEDIA_ASSETS.videos[0].src} />
      </MotionProvider>
    );

    const backdrop = screen.getByTestId('video-backdrop-3d');
    expect(backdrop).toHaveAttribute('data-visible', 'true');
    expect(backdrop.className).toContain('pointer-events-none');
    expect(container.querySelectorAll('img')).toHaveLength(0);

    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video).toBeTruthy();
    expect(video).toHaveAttribute('src', MEDIA_ASSETS.videos[0].src);
    expect(video).toHaveAttribute('preload', 'metadata');
    expect(video).not.toHaveAttribute('poster');
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.playsInline).toBe(true);
    expect(video.defaultPlaybackRate).toBeCloseTo(0.65, 2);
    expect(video.playbackRate).toBeCloseTo(0.65, 2);

    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));

    rerender(
      <MotionProvider initialPaused={false}>
        <VideoBackdrop3D videoSrc={MEDIA_ASSETS.videos[0].src} playbackRate={0.8} />
      </MotionProvider>
    );
    const updatedVideo = container.querySelector('video') as HTMLVideoElement;
    expect(updatedVideo.defaultPlaybackRate).toBeCloseTo(0.8, 2);
    expect(updatedVideo.playbackRate).toBeCloseTo(0.8, 2);
  });

  it('gates video playback via IntersectionObserver visibility without mounting a WebGL canvas', async () => {
    const { playMock, pauseMock, restore } = mockMediaPlaybackState(true);

    const origIO = window.IntersectionObserver;
    const observeSpy = vi.fn();
    const disconnectSpy = vi.fn();
    let observerCallback: IntersectionObserverCallback | null = null;

    class CapturingIntersectionObserver {
      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb;
      }
      observe = observeSpy;
      unobserve = vi.fn();
      disconnect = disconnectSpy;
    }

    window.IntersectionObserver =
      CapturingIntersectionObserver as unknown as typeof IntersectionObserver;

    const restoreWebGL = mockWebGLAvailable();

    try {
      const { container, unmount } = render(
        <MotionProvider initialPaused={false}>
          <VideoBackdrop3D videoSrc={MEDIA_ASSETS.videos[0].src} />
        </MotionProvider>
      );

      expect(observeSpy).toHaveBeenCalledTimes(1);
      expect(container.querySelector('canvas')).toBeNull();
      expect(container.querySelector('video')?.className).toContain('opacity-100');
      await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));

      playMock.mockClear();
      pauseMock.mockClear();

      act(() => {
        observerCallback?.(
          [{ isIntersecting: false } as IntersectionObserverEntry],
          {} as IntersectionObserver
        );
      });

      expect(screen.getByTestId('video-backdrop-3d')).toHaveAttribute('data-visible', 'false');
      await waitFor(() => expect(pauseMock).toHaveBeenCalled());

      act(() => {
        observerCallback?.(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          {} as IntersectionObserver
        );
      });

      expect(screen.getByTestId('video-backdrop-3d')).toHaveAttribute('data-visible', 'true');
      await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));

      unmount();
      expect(disconnectSpy).toHaveBeenCalled();
    } finally {
      restoreWebGL();
      restore();
      window.IntersectionObserver = origIO;
    }
  });

  it('pauses video playback and renders full-opacity video with no WebGL canvas when MotionProvider is paused', () => {
    const { playMock, pauseMock, restore } = mockMediaPlaybackState(true);
    const restoreWebGL = mockWebGLAvailable();

    try {
      const { container } = render(
        <MotionProvider initialPaused>
          <VideoBackdrop3D videoSrc={MEDIA_ASSETS.videos[0].src} />
        </MotionProvider>
      );

      expect(playMock).not.toHaveBeenCalled();
      expect(pauseMock).not.toHaveBeenCalled();
      expect(container.querySelector('canvas')).toBeNull();
      expect(container.querySelector('video')?.className).toContain('opacity-100');
    } finally {
      restoreWebGL();
      restore();
    }
  });

  it('updates video src and retries play cleanly without unhandled rejections when play rejects', async () => {
    const playMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('NotAllowedError'))
      .mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container, rerender } = render(
      <MotionProvider initialPaused={false}>
        <VideoBackdrop3D videoSrc={MEDIA_ASSETS.videos[0].src} />
      </MotionProvider>
    );

    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));
    expect(container.querySelector('video')).toHaveAttribute('src', MEDIA_ASSETS.videos[0].src);

    rerender(
      <MotionProvider initialPaused={false}>
        <VideoBackdrop3D videoSrc={MEDIA_ASSETS.videos[1].src} />
      </MotionProvider>
    );

    const updatedVideo = container.querySelector('video') as HTMLVideoElement;
    expect(updatedVideo).toHaveAttribute('src', MEDIA_ASSETS.videos[1].src);
    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(2));
  });

  it('retries play on pointerdown gesture after initial autoplay rejection on static videoSrc', async () => {
    const playMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('NotAllowedError'))
      .mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    render(
      <MotionProvider initialPaused={false}>
        <VideoBackdrop3D videoSrc={MEDIA_ASSETS.videos[0].src} />
      </MotionProvider>
    );

    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));

    fireEvent.pointerDown(window);
    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(2));
  });

  it('toggles video playback cleanly at full opacity when MotionProvider pause is toggled at runtime', async () => {
    const { playMock, pauseMock, restore } = mockMediaPlaybackState(true);
    const { useMotionPreferences } = await import('../../context/MotionContext');

    try {
      function ToggleHarness() {
        const { isMotionPaused, toggleMotion } = useMotionPreferences();
        return (
          <div>
            <button type="button" data-testid="toggle-motion" onClick={toggleMotion}>
              {isMotionPaused ? 'Resume' : 'Pause'}
            </button>
            <VideoBackdrop3D videoSrc={MEDIA_ASSETS.videos[0].src} />
          </div>
        );
      }

      const { container } = render(
        <MotionProvider initialPaused={false}>
          <ToggleHarness />
        </MotionProvider>
      );

      await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));
      expect(container.querySelector('video')?.className).toContain('opacity-100');
      expect(container.querySelector('canvas')).toBeNull();

      playMock.mockClear();
      pauseMock.mockClear();

      fireEvent.click(screen.getByTestId('toggle-motion'));

      await waitFor(() => expect(pauseMock).toHaveBeenCalledTimes(1));
      expect(container.querySelector('video')?.className).toContain('opacity-100');

      fireEvent.click(screen.getByTestId('toggle-motion'));

      await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));
      expect(container.querySelector('video')?.className).toContain('opacity-100');
    } finally {
      restore();
    }
  });

  it('snaps VideoBackdrop3D opacity blend to 0 when unready or paused and lerps toward 1 once ready', () => {
    expect(
      stepVideoOpacityBlend(
        1,
        computeAwakenedVideoOpacityTarget(true, { paused: false, readyState: 1 }),
        3.5,
        0.016
      )
    ).toBe(0);
    expect(
      stepVideoOpacityBlend(
        1,
        computeAwakenedVideoOpacityTarget(true, { paused: true, readyState: 4 }),
        3.5,
        0.016
      )
    ).toBe(0);

    const nextBlend = stepVideoOpacityBlend(
      0,
      computeAwakenedVideoOpacityTarget(true, { paused: false, readyState: 2 }),
      3.5,
      0.016
    );
    expect(nextBlend).toBeCloseTo(0.016 * 3.5, 6);
    expect(nextBlend).toBeGreaterThan(0);
    expect(nextBlend).toBeLessThan(1);
  });
});
