import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MotionProvider, useMotionPreferences } from '../../context/MotionContext';
import { HeroSection } from '../sections/HeroSection';
import { MandalaCanvas } from './MandalaCanvas';
import { HeroSculptureCanvas } from './HeroSculptureCanvas';
import { SamatvaTriad3D } from './SamatvaTriad3D';
import { SpatialVideoCard } from './SpatialVideoCard';
import { PRACTICE_SCULPTURES } from '../../data/samatvaData';
import { detectWebGLSupport, WebGLErrorBoundary } from './webglUtils';
import { PracticeGallery3D } from './PracticeGallery3D';
import { ProgrammesSection } from '../sections/ProgrammesSection';
import { PortraitFrame3D } from './PortraitFrame3D';

function MotionToggleProbe() {
  const { isMotionPaused, toggleMotion } = useMotionPreferences();
  return (
    <div>
      <span data-testid="motion-state">{isMotionPaused ? 'paused' : 'active'}</span>
      <button onClick={toggleMotion}>Toggle</button>
    </div>
  );
}

describe('3D components and fallbacks', () => {
  it('renders MandalaCanvas SVG fallback safely when WebGL is unavailable or motion paused', () => {
    render(
      <MotionProvider initialPaused>
        <MotionToggleProbe />
        <MandalaCanvas />
      </MotionProvider>
    );

    expect(screen.getByTestId('motion-state')).toHaveTextContent('paused');
    expect(screen.getByLabelText(/sacred mandala/i)).toBeInTheDocument();
  });

  it('honors prefers-reduced-motion media query on mount', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(
      <MotionProvider>
        <MotionToggleProbe />
      </MotionProvider>
    );

    expect(screen.getByTestId('motion-state')).toHaveTextContent('paused');
    window.matchMedia = originalMatchMedia;
  });

  it('renders MandalaCanvas SVG fallback when WebGL context throws during Canvas mount', () => {
    const origWebGL = (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext;
    (window as unknown as { WebGLRenderingContext: unknown }).WebGLRenderingContext = function () {};
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => ({}));

    render(
      <MotionProvider>
        <MandalaCanvas />
      </MotionProvider>
    );

    // Even with WebGL stubbed, Suspense/ErrorBoundary renders Sacred Mandala geometry safely
    expect(screen.getByLabelText('Sacred Mandala geometry')).toBeInTheDocument();

    HTMLCanvasElement.prototype.getContext = origGetContext;
    (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext = origWebGL;
  });

  it('allows switching active node in SamatvaTriad3D', () => {
    const onSelectNode = vi.fn();
    render(
      <MotionProvider>
        <SamatvaTriad3D activeNode="balance" onSelectNode={onSelectNode} />
      </MotionProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /equanimity/i }));
    expect(onSelectNode).toHaveBeenCalledWith('equanimity');

    fireEvent.click(screen.getByRole('button', { name: /steadiness/i }));
    expect(onSelectNode).toHaveBeenCalledWith('steadiness');
  });

  it('renders SpatialVideoCard with source and play/mute controls without throwing', async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      configurable: true,
      value: playMock,
    });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
      configurable: true,
      value: pauseMock,
    });

    const { container } = render(
      <MotionProvider>
        <SpatialVideoCard
          src="/VID-20261209-WA0062.mp4"
          title="Dancer’s Pose Flow"
          posture="Natarajasana"
          focus="Steady balance, drishti & unhurried breath"
          durationHint="0:09 flow"
        />
      </MotionProvider>
    );

    const videoEl = container.querySelector('video');
    expect(videoEl).toBeTruthy();
    expect(videoEl?.getAttribute('src')).toBe('/VID-20261209-WA0062.mp4');

    const playBtn = screen.getByRole('button', { name: /play/i });
    fireEvent.click(playBtn);
    await waitFor(() => expect(playMock).toHaveBeenCalled());

    const muteBtn = screen.getByRole('button', { name: /unmute|mute/i });
    fireEvent.click(muteBtn);
  });

  it('exports 6 distinct PRACTICE_SCULPTURES and safely detects WebGL support in jsdom', () => {
    expect(PRACTICE_SCULPTURES).toHaveLength(6);
    const keys = new Set(PRACTICE_SCULPTURES.map((item) => item.poseKey));
    expect(keys.size).toBe(6);
    expect(detectWebGLSupport()).toBe(false);
  });

  it('renders HeroSculptureCanvas real-photo fallback when motion is paused or WebGL unavailable', () => {
    render(
      <MotionProvider initialPaused>
        <HeroSculptureCanvas />
      </MotionProvider>
    );

    expect(screen.getByRole('region', { name: /calm 3d hero photo study/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /natarajasana/i })).toHaveAttribute(
      'src',
      '/IMG-20261209-WA0056.jpg.jpeg'
    );
  });

  it('detectWebGLSupport releases probe context via WEBGL_lose_context and returns false when getContext throws', () => {
    const origWebGL = (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const loseContext = vi.fn();
    const getExtension = vi.fn().mockReturnValue({ loseContext });

    try {
      (window as unknown as { WebGLRenderingContext: unknown }).WebGLRenderingContext = function () {};
      HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => ({
        getExtension,
      }));

      expect(detectWebGLSupport()).toBe(true);
      expect(getExtension).toHaveBeenCalledWith('WEBGL_lose_context');
      expect(loseContext).toHaveBeenCalledTimes(1);

      HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => {
        throw new Error('Context blocked');
      });

      expect(detectWebGLSupport()).toBe(false);
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetContext;
      (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext = origWebGL;
    }
  });

  it('WebGLErrorBoundary catches render errors, invokes onError, and renders fallback', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();

    function BrokenWebGLChild(): JSX.Element {
      throw new Error('Boom');
    }

    try {
      render(
        <WebGLErrorBoundary fallback={<div data-testid="boundary-fallback">Fallback</div>} onError={onError}>
          <BrokenWebGLChild />
        </WebGLErrorBoundary>
      );

      expect(onError).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('boundary-fallback')).toBeInTheDocument();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });

  it('renders HeroSculptureCanvas SVG fallback when WebGL context throws during Canvas mount', async () => {
    const origWebGL = (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      (window as unknown as { WebGLRenderingContext: unknown }).WebGLRenderingContext = function () {};
      HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => ({}));
      vi.resetModules();
      vi.doMock('../cinematic/LiquidMorphBackdropWebGL', () => ({
        default: () => <canvas data-testid="mock-liquid-backdrop" />,
      }));
      vi.doMock('./HeroSculptureWebGL', () => ({
        default: () => {
          throw new Error('WebGL context creation failed');
        },
      }));

      const { MotionProvider: FreshMotionProvider } = await import('../../context/MotionContext');
      const { HeroSculptureCanvas: FreshHeroSculptureCanvas } = await import('./HeroSculptureCanvas');

      render(
        <FreshMotionProvider>
          <FreshHeroSculptureCanvas />
        </FreshMotionProvider>
      );

      await waitFor(() => {
        expect(
          screen.queryByLabelText(/interactive 3d natarajasana photo stage/i)
        ).not.toBeInTheDocument();
        expect(screen.getByRole('region', { name: /calm 3d hero photo study/i })).toBeInTheDocument();
      });
    } finally {
      vi.doUnmock('../cinematic/LiquidMorphBackdropWebGL');
      vi.doUnmock('./HeroSculptureWebGL');
      vi.resetModules();
      HTMLCanvasElement.prototype.getContext = origGetContext;
      (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext = origWebGL;
      consoleErrorSpy.mockRestore();
    }
  });

  it('falls back to HeroSculptureCanvas SVG and notifies onModeChange when WebGL context is lost', async () => {
    const origWebGL = (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext;
    const origGetContext = HTMLCanvasElement.prototype.getContext;
    const onModeChange = vi.fn();

    try {
      (window as unknown as { WebGLRenderingContext: unknown }).WebGLRenderingContext = function () {};
      HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => ({}));
      vi.resetModules();
      vi.doMock('../cinematic/LiquidMorphBackdropWebGL', () => ({
        default: () => <canvas data-testid="mock-liquid-backdrop" />,
      }));
      vi.doMock('./HeroSculptureWebGL', () => ({
        default: ({ onContextLost }: { onContextLost?: () => void }) => (
          <div>
            <canvas data-testid="mock-hero-canvas" />
            <button type="button" onClick={() => onContextLost?.()}>
              Lose hero context
            </button>
          </div>
        ),
      }));

      const { MotionProvider: FreshMotionProvider } = await import('../../context/MotionContext');
      const { HeroSculptureCanvas: FreshHeroSculptureCanvas } = await import('./HeroSculptureCanvas');

      render(
        <FreshMotionProvider>
          <FreshHeroSculptureCanvas onModeChange={onModeChange} />
        </FreshMotionProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('mock-hero-canvas')).toBeInTheDocument();
        expect(
          screen.getByRole('region', { name: /interactive 3d natarajasana photo stage/i })
        ).toBeInTheDocument();
        expect(onModeChange).toHaveBeenLastCalledWith(false);
      });

      fireEvent.click(screen.getByRole('button', { name: /lose hero context/i }));

      await waitFor(() => {
        expect(screen.queryByTestId('mock-hero-canvas')).not.toBeInTheDocument();
        expect(screen.getByRole('region', { name: /calm 3d hero photo study/i })).toBeInTheDocument();
        expect(onModeChange).toHaveBeenLastCalledWith(true);
      });
    } finally {
      vi.doUnmock('../cinematic/LiquidMorphBackdropWebGL');
      vi.doUnmock('./HeroSculptureWebGL');
      vi.resetModules();
      HTMLCanvasElement.prototype.getContext = origGetContext;
      (window as unknown as { WebGLRenderingContext?: unknown }).WebGLRenderingContext = origWebGL;
    }
  });

  it('renders HeroSection with paused HeroBackground3D fallback, 3D video frame, and no WebGL canvas when motion is paused', () => {
    const { container } = render(
      <MemoryRouter>
        <MotionProvider initialPaused>
          <HeroSection />
        </MotionProvider>
      </MemoryRouter>
    );

    const stage = screen.getByTestId('hero-background-3d');
    expect(stage).toHaveAttribute('data-awakened', 'false');

    const videos = Array.from(container.querySelectorAll('video'));
    expect(videos.length).toBeGreaterThanOrEqual(2);
    videos.forEach((video) => {
      expect(video).toHaveAttribute('src', '/VID-20261209-WA0062.mp4');
      expect(video).toHaveAttribute('poster', '/IMG-20261209-WA0056.jpg.jpeg');
    });
    expect(container.querySelector('img')).toHaveAttribute('src', '/IMG-20261209-WA0056.jpg.jpeg');
    expect(screen.getAllByText(/Natarajasana/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/Interactive 3D · Drag to orbit/i)).not.toBeInTheDocument();
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('switches active posture photo across all 6 poses cleanly without WebGL canvas', () => {
    const { container } = render(
      <MotionProvider initialPaused>
        <PracticeGallery3D initialPose={'unknown-pose' as never} />
      </MotionProvider>
    );

    expect(screen.getByLabelText('Posture study: Natarajasana')).toBeInTheDocument();
    expect(container.querySelector('canvas')).toBeNull();

    for (const sculpture of PRACTICE_SCULPTURES) {
      const btn = screen.getByRole('button', {
        name: new RegExp(sculpture.posture.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
      });
      fireEvent.click(btn);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByLabelText(`Posture study: ${sculpture.posture}`)).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: sculpture.title })).toBeInTheDocument();
    }
  });

  it('renders Practice Moments photos and 4 playable video cards in ProgrammesSection without 3D orbit stages', () => {
    const { container } = render(
      <MemoryRouter>
        <MotionProvider initialPaused>
          <ProgrammesSection showFullGallery />
        </MotionProvider>
      </MemoryRouter>
    );

    // 6 horizontal scroll gallery photos + 1 active gallery photo + 6 thumbnails
    expect(container.querySelectorAll('img')).toHaveLength(13);
    // 1 slow-motion ambient backdrop video + 4 SpatialVideoCard video flows
    expect(container.querySelectorAll('video')).toHaveLength(5);
    expect(container.querySelector('canvas')).toBeNull();
    expect(screen.queryByText(/3D Practice Video Orbit/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Drag to Orbit 3D/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /salamba sirsasana/i })).toBeInTheDocument();
  });

  it('renders PortraitFrame3D with founder portrait img and optional caption', () => {
    const { container } = render(
      <MotionProvider>
        <PortraitFrame3D
          src="/IMG-20261209-WA0108.jpg.jpeg"
          alt="Mahak Chaudhary portrait"
          caption="Mahak Chaudhary — Founder"
        />
      </MotionProvider>
    );

    const img = screen.getByRole('img', { name: /mahak chaudhary portrait/i });
    expect(img).toHaveAttribute('src', '/IMG-20261209-WA0108.jpg.jpeg');
    expect(screen.getByText(/mahak chaudhary — founder/i)).toBeInTheDocument();
    expect(container.querySelector('canvas')).toBeNull();
    const depthLayers = container.querySelectorAll('[style*="translateZ"]');
    expect(depthLayers.length).toBeGreaterThan(0);
  });

  it('disables PortraitFrame3D translateZ depth transforms when motion is paused', () => {
    const { container } = render(
      <MotionProvider initialPaused>
        <PortraitFrame3D
          src="/IMG-20261209-WA0108.jpg.jpeg"
          alt="Mahak Chaudhary portrait"
        />
      </MotionProvider>
    );

    const img = screen.getByRole('img', { name: /mahak chaudhary portrait/i });
    expect(img).toHaveAttribute('src', '/IMG-20261209-WA0108.jpg.jpeg');
    expect(container.querySelector('canvas')).toBeNull();
    expect(container.querySelectorAll('[style*="translateZ"]')).toHaveLength(0);
    expect(container.querySelector('p')).toBeNull();
  });
});
