import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MotionProvider } from '../../context/MotionContext';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { HeroSection } from '../sections/HeroSection';
import { ContactCtaSection } from '../sections/ContactCtaSection';
import { CinematicMediaBackdrop } from './CinematicMediaBackdrop';
import { HorizontalScrollGallery } from './HorizontalScrollGallery';
import { LiquidMorphBackdrop } from './LiquidMorphBackdrop';
import { CinematicPreloader } from './CinematicPreloader';

describe('Cinematic media & 3D backdrop components', () => {
  it('renders LiquidMorphBackdrop with original media and configures slow-motion ambient video', () => {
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
      <MotionProvider initialPaused>
        <LiquidMorphBackdrop
          imageSrc={MEDIA_ASSETS.hero.src}
          imageAlt={MEDIA_ASSETS.hero.alt}
          ambientVideoSrc={MEDIA_ASSETS.videos[0].src}
          showAmbientVideo
        />
      </MotionProvider>
    );

    const img = container.querySelector('img');
    const video = container.querySelector('video');
    expect(img).toHaveAttribute('src', MEDIA_ASSETS.hero.src);
    expect(video).toHaveAttribute('src', MEDIA_ASSETS.videos[0].src);
    expect(video?.playbackRate).toBeCloseTo(0.65, 2);
  });

  it('renders HeroSection copy with clean unobscured VideoBackdrop3D and no floating card or gradient overlays', () => {
    const { container } = render(
      <MemoryRouter>
        <MotionProvider initialPaused>
          <HeroSection />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore Yoga Programmes/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Book a Session/i })).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /01 · Natarajasana/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /02 · Anjaneyasana/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /03 · Vrksasana/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /04 · Shashankasana/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /0\.65× Slow-Mo/i })).not.toBeInTheDocument();

    expect(screen.getByTestId('video-backdrop-3d')).toBeInTheDocument();
    expect(container.querySelector('.bg-gradient-to-r')).toBeNull();
    expect(container.querySelector('.bg-gradient-to-t')).toBeNull();
    expect(container.querySelectorAll('video')).toHaveLength(1);
    expect(container.querySelector('video')).toHaveAttribute('src', MEDIA_ASSETS.videos[0].src);
    expect(container.querySelector('canvas')).toBeNull();
  });

  it('renders all 6 original practice photos in HorizontalScrollGallery', () => {
    const { container } = render(
      <MotionProvider initialPaused>
        <HorizontalScrollGallery />
      </MotionProvider>
    );

    const imgs = Array.from(container.querySelectorAll('img')).map((el) => el.getAttribute('src'));
    for (const photo of MEDIA_ASSETS.gallery) {
      expect(imgs).toContain(photo.src);
    }
  });

  it('skips CinematicPreloader when motion is paused and renders shloka veil when active', () => {
    window.sessionStorage.removeItem('samatva_entrance_seen');
    const paused = render(
      <MotionProvider initialPaused>
        <CinematicPreloader />
      </MotionProvider>
    );
    expect(paused.container.firstChild).toBeNull();
    paused.unmount();

    window.sessionStorage.removeItem('samatva_entrance_seen');
    render(
      <MotionProvider initialPaused={false}>
        <CinematicPreloader />
      </MotionProvider>
    );
    expect(screen.getByText(/SAMATVA YOGA/i)).toBeInTheDocument();
  });

  it('mounts VideoBackdrop3D in CinematicMediaBackdrop for videoSrc with playbackRate and no backdrop-blur scrim', () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container } = render(
      <MotionProvider initialPaused={false}>
        <CinematicMediaBackdrop
          videoSrc={MEDIA_ASSETS.videos[0].src}
          tone="dark"
          playbackRate={0.72}
        />
      </MotionProvider>
    );

    expect(screen.getByTestId('video-backdrop-3d')).toBeInTheDocument();
    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video).toHaveAttribute('src', MEDIA_ASSETS.videos[0].src);
    expect(video.playbackRate).toBeCloseTo(0.72, 2);
    expect(container.querySelector('.backdrop-blur-\\[3px\\]')).toBeNull();
    // The cinema stage intentionally leaves the original video unobscured;
    // the foreground copy carries its own drop shadow for readability.
    expect(container.querySelector('.bg-\\[\\#1E2236\\]\\/35')).toBeNull();
  });

  it('keeps photo scrim unchanged and does not mount VideoBackdrop3D when CinematicMediaBackdrop renders imageSrc only', () => {
    const { container } = render(
      <MotionProvider initialPaused>
        <CinematicMediaBackdrop
          imageSrc={MEDIA_ASSETS.hero.src}
          imageAlt={MEDIA_ASSETS.hero.alt}
          tone="dark"
        />
      </MotionProvider>
    );

    expect(screen.queryByTestId('video-backdrop-3d')).not.toBeInTheDocument();
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('img')).toHaveAttribute('src', MEDIA_ASSETS.hero.src);
    expect(container.querySelector('.bg-\\[\\#1E2236\\]\\/80')).toBeInTheDocument();
    expect(container.querySelector('.backdrop-blur-\\[3px\\]')).toBeInTheDocument();
  });

  it('renders ContactCtaSection with VideoBackdrop3D and clear outer wrapper keeping form inside bg-ivory', () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();
    Object.defineProperty(HTMLMediaElement.prototype, 'play', { configurable: true, value: playMock });
    Object.defineProperty(HTMLMediaElement.prototype, 'pause', { configurable: true, value: pauseMock });

    const { container } = render(
      <MemoryRouter>
        <MotionProvider initialPaused={false}>
          <ContactCtaSection />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId('video-backdrop-3d')).toBeInTheDocument();
    expect(container.querySelector('video')).toHaveAttribute('src', MEDIA_ASSETS.videos[2].src);
    expect(container.querySelector('.bg-indigo-deep\\/85')).toBeNull();
    expect(container.querySelector('.backdrop-blur-md')).toBeNull();
    expect(container.querySelector('.bg-indigo-deep\\/30')).toBeInTheDocument();

    const form = container.querySelector('form');
    expect(form).toBeInTheDocument();
    expect(form?.closest('.bg-ivory')).toBeInTheDocument();
  });
});
