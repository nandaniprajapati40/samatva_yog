import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as THREE from 'three';
import { MotionProvider, useMotionPreferences } from '../../context/MotionContext';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { HeroBackground3D } from './HeroBackground3D';
import {
  HERO_BACKDROP_GROUP_Z,
  HERO_PANEL_LEFT,
  HERO_PANEL_RIGHT,
  HERO_VIDEO_SURFACE_Z,
  computeAwakenedVideoOpacityTarget,
  computeBackdropVertexZ,
  computeHeroPanelTransforms,
  computeHeroStageMotion,
} from './HeroBackground3DWebGL';
import { applyCoverTextureFit, stepVideoOpacityBlend } from './media3DPrimitives';
import { HeroSection } from '../sections/HeroSection';

function Harness({
  isAwakened,
  isSlowMo = true,
}: {
  isAwakened: boolean;
  isSlowMo?: boolean;
}) {
  const pointerRef = useRef({ x: 0, y: 0 });
  return (
    <HeroBackground3D
      imageSrc={MEDIA_ASSETS.hero.src}
      imageAlt={MEDIA_ASSETS.hero.alt}
      videoSrc={MEDIA_ASSETS.videos[0].src}
      isAwakened={isAwakened}
      isSlowMo={isSlowMo}
      pointerRef={pointerRef}
    />
  );
}

describe('HeroBackground3D', () => {
  it('renders rest photo and keeps video paused when not awakened or motion is paused', () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container, unmount } = render(
      <MotionProvider initialPaused={false}>
        <Harness isAwakened={false} />
      </MotionProvider>
    );

    const stage = screen.getByTestId('hero-background-3d');
    expect(stage).toHaveAttribute('data-awakened', 'false');
    expect(container.querySelector('img')).toHaveAttribute('src', MEDIA_ASSETS.hero.src);
    expect(container.querySelector('video')).toHaveAttribute('src', MEDIA_ASSETS.videos[0].src);
    expect(playMock).not.toHaveBeenCalled();

    unmount();

    render(
      <MotionProvider initialPaused>
        <Harness isAwakened />
      </MotionProvider>
    );
    expect(screen.getByTestId('hero-background-3d')).toHaveAttribute('data-awakened', 'false');
    expect(playMock).not.toHaveBeenCalled();
  });

  it('plays full-bleed slow-mo background video when awakened with motion active', async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container } = render(
      <MotionProvider initialPaused={false}>
        <Harness isAwakened isSlowMo />
      </MotionProvider>
    );

    expect(screen.getByTestId('hero-background-3d')).toHaveAttribute('data-awakened', 'true');
    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video.defaultPlaybackRate).toBeCloseTo(0.65, 2);
    expect(video.playbackRate).toBeCloseTo(0.65, 2);
    await waitFor(() => expect(playMock).toHaveBeenCalled());
  });

  it('unmounts WebGL canvas and activates HTML video fallback on WebGL context loss and render error', async () => {
    const origWebGL = (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const loseContext = vi.fn();

    try {
      (window as unknown as { WebGLRenderingContext: unknown }).WebGLRenderingContext = function () {};
      HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => ({
        getExtension: () => ({ loseContext }),
      }));

      vi.resetModules();
      vi.doMock('./HeroBackground3DWebGL', () => ({
        computeAwakenedVideoOpacityTarget: () => 1,
        default: ({ onContextLost }: { onContextLost?: () => void }) => (
          <div>
            <canvas data-testid="mock-hero-bg-canvas" />
            <button type="button" onClick={() => onContextLost?.()}>
              Lose bg context
            </button>
          </div>
        ),
      }));

      const { MotionProvider: FreshMotionProvider } = await import('../../context/MotionContext');
      const { HeroBackground3D: FreshHeroBackground3D } = await import('./HeroBackground3D');

      function MockedHarness() {
        const pointerRef = useRef({ x: 0, y: 0 });
        return (
          <FreshHeroBackground3D
            imageSrc={MEDIA_ASSETS.hero.src}
            imageAlt={MEDIA_ASSETS.hero.alt}
            videoSrc={MEDIA_ASSETS.videos[0].src}
            isAwakened
            pointerRef={pointerRef}
          />
        );
      }

      const { container } = render(
        <FreshMotionProvider initialPaused={false}>
          <MockedHarness />
        </FreshMotionProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('mock-hero-bg-canvas')).toBeInTheDocument();
      });

      const bgVideo = container.querySelector('video') as HTMLVideoElement;
      expect(bgVideo.className).toContain('opacity-0');

      fireEvent.click(screen.getByRole('button', { name: /lose bg context/i, hidden: true }));

      await waitFor(() => {
        expect(screen.queryByTestId('mock-hero-bg-canvas')).not.toBeInTheDocument();
      });
      expect(bgVideo.className).toContain('opacity-80');

      // Also verify WebGLErrorBoundary catches render errors cleanly
      vi.resetModules();
      vi.doMock('./HeroBackground3DWebGL', () => ({
        computeAwakenedVideoOpacityTarget: () => 1,
        default: () => {
          throw new Error('WebGL shader compile failed');
        },
      }));

      const { MotionProvider: ErrMotionProvider } = await import('../../context/MotionContext');
      const { HeroBackground3D: ErrHeroBackground3D } = await import('./HeroBackground3D');
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      function ErrorHarness() {
        const pointerRef = useRef({ x: 0, y: 0 });
        return (
          <ErrHeroBackground3D
            imageSrc={MEDIA_ASSETS.hero.src}
            imageAlt={MEDIA_ASSETS.hero.alt}
            videoSrc={MEDIA_ASSETS.videos[0].src}
            isAwakened
            pointerRef={pointerRef}
          />
        );
      }

      const errRender = render(
        <ErrMotionProvider initialPaused={false}>
          <ErrorHarness />
        </ErrMotionProvider>
      );

      await waitFor(() => {
        expect(errRender.container.querySelector('video')?.className).toContain('opacity-80');
      });
      errorSpy.mockRestore();
    } finally {
      vi.doUnmock('./HeroBackground3DWebGL');
      vi.resetModules();
      HTMLCanvasElement.prototype.getContext = origGetContext;
      (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext = origWebGL;
    }
  });

  it('gates WebGL video crossfade on non-paused readyState >= 2 so unready video never shows black', () => {
    expect(computeAwakenedVideoOpacityTarget(false, { paused: false, readyState: 4 })).toBe(0);
    expect(computeAwakenedVideoOpacityTarget(true, null)).toBe(0);
    expect(computeAwakenedVideoOpacityTarget(true, { paused: true, readyState: 4 })).toBe(0);
    expect(computeAwakenedVideoOpacityTarget(true, { paused: false, readyState: 1 })).toBe(0);
    expect(computeAwakenedVideoOpacityTarget(true, { paused: false, readyState: 2 })).toBe(1);
  });

  it('resets blend immediately to 0 when videoEl is unready or paused and lerps smoothly once ready', () => {
    expect(
      stepVideoOpacityBlend(
        1,
        computeAwakenedVideoOpacityTarget(true, { paused: false, readyState: 1 }),
        3.2,
        0.016
      )
    ).toBe(0);
    expect(
      stepVideoOpacityBlend(
        0.85,
        computeAwakenedVideoOpacityTarget(true, { paused: true, readyState: 4 }),
        3.2,
        0.016
      )
    ).toBe(0);
    expect(
      stepVideoOpacityBlend(
        0.5,
        computeAwakenedVideoOpacityTarget(false, { paused: false, readyState: 4 }),
        3.2,
        0.016
      )
    ).toBe(0);

    const nextBlend = stepVideoOpacityBlend(
      0,
      computeAwakenedVideoOpacityTarget(true, { paused: false, readyState: 2 }),
      3.2,
      0.016
    );
    expect(nextBlend).toBeCloseTo(0.016 * 3.2, 6);
    expect(nextBlend).toBeGreaterThan(0);
    expect(nextBlend).toBeLessThan(1);

    expect(stepVideoOpacityBlend(0.4, 1, 3.2, 1)).toBe(1);
  });

  it('computes continuous autonomous 3D camera and floating panel motion even at neutral pointer', () => {
    const t0 = computeHeroStageMotion(0, { x: 0, y: 0 }, 1);
    const t1 = computeHeroStageMotion(1.8, { x: 0, y: 0 }, 1);
    expect(t0.cameraX).not.toBeCloseTo(t1.cameraX, 3);
    expect(t0.stageRotY).not.toBeCloseTo(t1.stageRotY, 3);
    expect(t0.panelRightZ).not.toBeCloseTo(t1.panelRightZ, 3);

    const pNeutral = computeHeroStageMotion(0.5, { x: 0, y: 0 }, 1);
    const pRight = computeHeroStageMotion(0.5, { x: 1, y: 0.5 }, 1);
    const pOverClamped = computeHeroStageMotion(0.5, { x: 5, y: 5 }, 1);
    const pClampedEdge = computeHeroStageMotion(0.5, { x: 1, y: 1 }, 1);
    expect(pRight.cameraX).not.toBeCloseTo(pNeutral.cameraX, 3);
    expect(pOverClamped.cameraX).toBeCloseTo(pClampedEdge.cameraX, 6);
    expect(pOverClamped.cameraY).toBeCloseTo(pClampedEdge.cameraY, 6);
  });

  it('maintains positive Z-clearance between floating 3D panels and curved backdrop across extreme motion bounds', () => {
    const times = [0, 0.7, 1.8, 3.3, 6.2, 11.4, 19.7];
    const pointers = [
      { x: 0, y: 0 },
      { x: -1, y: -1 },
      { x: 1, y: 1 },
      { x: -1, y: 1 },
      { x: 1, y: -1 },
    ];
    const blends = [0, 0.5, 1];
    const viewports = [
      { planeWidth: 8.4, planeHeight: 4.7 },
      { planeWidth: 5.2, planeHeight: 3.8 },
    ];

    for (const vp of viewports) {
      for (const time of times) {
        for (const pointer of pointers) {
          for (const blend of blends) {
            const motion = computeHeroStageMotion(time, pointer, blend);
            const panels = computeHeroPanelTransforms(time, pointer, blend);
            const breathScale = 1 + Math.sin(time * ((Math.PI * 2) / 10)) * 0.018 + blend * 0.03;
            const groupEuler = new THREE.Euler(motion.stageRotX, motion.stageRotY, 0);
            const pointerWorldX = pointer.x * (vp.planeWidth * 0.35);
            const pointerWorldY = pointer.y * (vp.planeHeight * 0.35);

            // Sample worst-case backdrop Z across the span covered by the floating panels
            let maxBackdropZAtPanels = -Infinity;
            for (let ix = -14; ix <= 14; ix += 1) {
              for (let iy = -10; iy <= 10; iy += 1) {
                const bx = (ix / 14) * (vp.planeWidth * 0.5);
                const by = (iy / 10) * (vp.planeHeight * 0.5);
                const normX = bx / (vp.planeWidth * 0.5);
                const normY = by / (vp.planeHeight * 0.5);
                const localZ =
                  HERO_VIDEO_SURFACE_Z +
                  computeBackdropVertexZ(normX, normY, bx - pointerWorldX, by - pointerWorldY, time, blend);
                const worldPt = new THREE.Vector3(bx, by, localZ)
                  .multiplyScalar(breathScale)
                  .applyEuler(groupEuler);
                worldPt.z += HERO_BACKDROP_GROUP_Z;
                if (Math.abs(worldPt.x) <= 2.75 && Math.abs(worldPt.y) <= 1.45) {
                  maxBackdropZAtPanels = Math.max(maxBackdropZAtPanels, worldPt.z);
                }
              }
            }

            const panelConfigs = [
              { spec: HERO_PANEL_RIGHT, transform: panels.right },
              { spec: HERO_PANEL_LEFT, transform: panels.left },
            ];

            for (const { spec, transform } of panelConfigs) {
              const euler = new THREE.Euler(...transform.rotation);
              const hw = spec.width / 2;
              const hh = spec.height / 2;
              const corners = [
                new THREE.Vector3(-hw, -hh, 0),
                new THREE.Vector3(hw, -hh, 0),
                new THREE.Vector3(-hw, hh, 0),
                new THREE.Vector3(hw, hh, 0),
              ];
              for (const corner of corners) {
                corner.applyEuler(euler);
                corner.x += transform.position[0];
                corner.y += transform.position[1];
                corner.z += transform.position[2];
                expect(corner.z).toBeGreaterThan(maxBackdropZAtPanels + 0.08);
              }
            }
          }
        }
      }
    }
  });

  it('fits floating 3D portrait video panels at exact 3:4 aspect parity without vertical stretching', () => {
    const rightAspect = HERO_PANEL_RIGHT.width / HERO_PANEL_RIGHT.height;
    const leftAspect = HERO_PANEL_LEFT.width / HERO_PANEL_LEFT.height;
    expect(rightAspect).toBeCloseTo(0.75, 4);
    expect(leftAspect).toBeCloseTo(rightAspect, 4);

    for (const [videoW, videoH] of [
      [1920, 1080],
      [720, 1280],
    ]) {
      const tex = new THREE.Texture();
      applyCoverTextureFit(tex, videoW, videoH, HERO_PANEL_RIGHT.width, HERO_PANEL_RIGHT.height, 'center');
      const displayedAspect = (tex.repeat.x * videoW) / (tex.repeat.y * videoH);
      expect(displayedAspect).toBeCloseTo(rightAspect, 4);
      tex.dispose();
    }
  });
});

function MotionToggleHarness() {
  const { isMotionPaused, toggleMotion } = useMotionPreferences();
  return (
    <>
      <button type="button" data-testid="toggle-motion" onClick={toggleMotion}>
        {isMotionPaused ? 'Resume motion' : 'Pause motion'}
      </button>
      <HeroSection />
    </>
  );
}

describe('HeroSection 3D background integration', () => {
  it('auto-awakens HeroSection 3D background video on mount when motion is active and retries on gesture', async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container } = render(
      <MemoryRouter>
        <MotionProvider initialPaused={false}>
          <HeroSection />
        </MotionProvider>
      </MemoryRouter>
    );

    const stage = screen.getByTestId('hero-background-3d');
    expect(stage).toHaveAttribute('data-awakened', 'true');
    expect(stage.className).toContain('pointer-events-none');
    await waitFor(() => expect(playMock).toHaveBeenCalled());

    // Verify Tailwind directional readability scrim uses lighter right/center opacity classes
    const scrim = container.querySelector('.bg-gradient-to-r');
    expect(scrim).toBeTruthy();
    expect(scrim?.className).toContain('from-[#191C2E]/85');
    expect(scrim?.className).toContain('via-[#191C2E]/40');
    expect(scrim?.className).toContain('to-[#191C2E]/10');

    playMock.mockClear();

    const section = container.querySelector('section') as HTMLElement;
    const touchEvent = new Event('touchstart', { bubbles: true, cancelable: true });
    Object.defineProperty(touchEvent, 'touches', { value: [{ clientX: 240, clientY: 180 }] });
    act(() => {
      section.dispatchEvent(touchEvent);
    });
    expect(touchEvent.defaultPrevented).toBe(false);
    await waitFor(() => expect(playMock).toHaveBeenCalled());

    playMock.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /03 · Vrksasana/i }));
    expect(container.querySelector('img')).toHaveAttribute('src', MEDIA_ASSETS.gallery[3].src);
    const videos = Array.from(container.querySelectorAll('video'));
    expect(videos.length).toBeGreaterThanOrEqual(2);
    videos.forEach((v) => {
      expect(v).toHaveAttribute('src', MEDIA_ASSETS.videos[2].src);
      expect(v).toHaveAttribute('poster', MEDIA_ASSETS.gallery[3].src);
    });
    await waitFor(() => expect(playMock).toHaveBeenCalled());
  });

  it('retries background video playback on pointerDown after an initial mount autoplay rejection', async () => {
    const playMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('NotAllowedError'))
      .mockRejectedValueOnce(new Error('NotAllowedError'))
      .mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container } = render(
      <MemoryRouter>
        <MotionProvider initialPaused={false}>
          <HeroSection />
        </MotionProvider>
      </MemoryRouter>
    );

    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(2));
    playMock.mockClear();

    const section = container.querySelector('section') as HTMLElement;
    fireEvent.pointerDown(section, { clientX: 150, clientY: 160 });
    await waitFor(() => expect(playMock).toHaveBeenCalledTimes(1));
  });

  it('syncs HeroSection 3D background awakening dynamically when MotionProvider pause is toggled', async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    render(
      <MemoryRouter>
        <MotionProvider initialPaused={false}>
          <MotionToggleHarness />
        </MotionProvider>
      </MemoryRouter>
    );

    const stage = screen.getByTestId('hero-background-3d');
    expect(stage).toHaveAttribute('data-awakened', 'true');

    fireEvent.click(screen.getByTestId('toggle-motion'));
    expect(stage).toHaveAttribute('data-awakened', 'false');
    await waitFor(() => expect(pauseMock).toHaveBeenCalled());

    playMock.mockClear();
    fireEvent.click(screen.getByTestId('toggle-motion'));
    expect(stage).toHaveAttribute('data-awakened', 'true');
    await waitFor(() => expect(playMock).toHaveBeenCalled());
  });

  it('does not awaken 3D background on touch when motion is paused', () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container } = render(
      <MemoryRouter>
        <MotionProvider initialPaused>
          <HeroSection />
        </MotionProvider>
      </MemoryRouter>
    );

    const section = container.querySelector('section') as HTMLElement;
    fireEvent.touchStart(section, { touches: [{ clientX: 200, clientY: 200 }] });

    expect(screen.getByTestId('hero-background-3d')).toHaveAttribute('data-awakened', 'false');
    expect(playMock).not.toHaveBeenCalled();
  });
});
