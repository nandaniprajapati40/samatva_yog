import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Gauge,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BRAND, MEDIA_ASSETS } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { HeroBackground3D } from '../three/HeroBackground3D';
import { TiltCard3D } from '../three/TiltCard3D';
import {
  FloatingTypography,
  MagneticElement,
  StaggeredTextReveal,
} from '../cinematic/CinematicPrimitives';

interface HeroVideoChapter {
  id: string;
  label: string;
  posture: string;
  title: string;
  focus: string;
  durationHint: string;
  videoSrc: string;
  posterSrc: string;
}

const HERO_CHAPTERS: HeroVideoChapter[] = [
  {
    id: MEDIA_ASSETS.videos[0].id,
    label: '01 · Natarajasana',
    posture: MEDIA_ASSETS.videos[0].posture,
    title: MEDIA_ASSETS.videos[0].title,
    focus: MEDIA_ASSETS.videos[0].focus,
    durationHint: MEDIA_ASSETS.videos[0].durationHint,
    videoSrc: MEDIA_ASSETS.videos[0].src,
    posterSrc: MEDIA_ASSETS.hero.src,
  },
  {
    id: MEDIA_ASSETS.videos[1].id,
    label: '02 · Anjaneyasana',
    posture: MEDIA_ASSETS.videos[1].posture,
    title: MEDIA_ASSETS.videos[1].title,
    focus: MEDIA_ASSETS.videos[1].focus,
    durationHint: MEDIA_ASSETS.videos[1].durationHint,
    videoSrc: MEDIA_ASSETS.videos[1].src,
    posterSrc: MEDIA_ASSETS.gallery[1].src,
  },
  {
    id: MEDIA_ASSETS.videos[2].id,
    label: '03 · Vrksasana',
    posture: MEDIA_ASSETS.videos[2].posture,
    title: MEDIA_ASSETS.videos[2].title,
    focus: MEDIA_ASSETS.videos[2].focus,
    durationHint: MEDIA_ASSETS.videos[2].durationHint,
    videoSrc: MEDIA_ASSETS.videos[2].src,
    posterSrc: MEDIA_ASSETS.gallery[3].src,
  },
  {
    id: MEDIA_ASSETS.videos[3].id,
    label: '04 · Shashankasana',
    posture: MEDIA_ASSETS.videos[3].posture,
    title: MEDIA_ASSETS.videos[3].title,
    focus: MEDIA_ASSETS.videos[3].focus,
    durationHint: MEDIA_ASSETS.videos[3].durationHint,
    videoSrc: MEDIA_ASSETS.videos[3].src,
    posterSrc: MEDIA_ASSETS.gallery[5].src,
  },
];

export function HeroSection() {
  const { isMotionPaused } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [chapterIndex, setChapterIndex] = useState(0);
  const [isBackgroundAwakened, setIsBackgroundAwakened] = useState(!isMotionPaused);
  const [playRetryKey, setPlayRetryKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!isMotionPaused);
  const [isMuted, setIsMuted] = useState(true);
  const [isSlowMo, setIsSlowMo] = useState(true);

  const activeChapter = HERO_CHAPTERS[chapterIndex] ?? HERO_CHAPTERS[0];

  const awakenBackground = (clientX?: number, clientY?: number, isExplicitGesture = false) => {
    if (typeof clientX === 'number' && typeof clientY === 'number' && sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      const width = Math.max(rect.width, 1);
      const height = Math.max(rect.height, 1);
      const nx = ((clientX - rect.left) / width) * 2 - 1;
      const ny = -(((clientY - rect.top) / height) * 2 - 1);
      pointerRef.current = {
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      };
    }

    if (!isMotionPaused) {
      setIsBackgroundAwakened(true);
      if (isExplicitGesture) {
        setPlayRetryKey((prev) => prev + 1);
      }
    }
  };

  useEffect(() => {
    setIsBackgroundAwakened(!isMotionPaused);
  }, [isMotionPaused]);

  // Subtle unhurried chapter progression unless motion is paused
  useEffect(() => {
    if (isMotionPaused) return;
    const timer = window.setInterval(() => {
      setChapterIndex((prev) => (prev + 1) % HERO_CHAPTERS.length);
    }, 9500);
    return () => window.clearInterval(timer);
  }, [isMotionPaused]);

  // Sync video playback state and slow-motion rate cleanly
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.playbackRate = isSlowMo ? 0.65 : 1;
    el.muted = isMuted;

    if (isMotionPaused) {
      el.pause();
      setIsPlaying(false);
      return;
    }

    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [activeChapter.videoSrc, isMotionPaused, isSlowMo, isMuted]);

  const togglePlay = async () => {
    const el = videoRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    if (videoRef.current) videoRef.current.muted = next;
    setIsMuted(next);
  };

  const depth = (zPx: number) => (isMotionPaused ? undefined : { transform: `translateZ(${zPx}px)` });

  return (
    <section
      ref={sectionRef}
      onPointerEnter={(e) => awakenBackground(e.clientX, e.clientY)}
      onPointerMove={(e) => awakenBackground(e.clientX, e.clientY)}
      onPointerDown={(e) => awakenBackground(e.clientX, e.clientY, true)}
      onTouchStart={(e) => {
        const touch = e.touches[0];
        awakenBackground(touch?.clientX, touch?.clientY, true);
      }}
      onTouchMove={(e) => {
        const touch = e.touches[0];
        awakenBackground(touch?.clientX, touch?.clientY);
      }}
      className="relative min-h-[calc(100vh-5rem)] flex items-center overflow-hidden bg-[#191C2E] text-ivory border-b border-sage-soft/25 touch-pan-y"
    >
      <HeroBackground3D
        imageSrc={activeChapter.posterSrc}
        imageAlt={activeChapter.title}
        videoSrc={activeChapter.videoSrc}
        isAwakened={isBackgroundAwakened}
        isSlowMo={isSlowMo}
        playRetryKey={playRetryKey}
        pointerRef={pointerRef}
      />

      {/* Directional dark-indigo scrim keeping left-column copy crisp while 3D motion shines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#191C2E]/85 via-[#191C2E]/40 to-[#191C2E]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191C2E] via-transparent to-[#191C2E]/35"
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial typography column */}
          <div className="lg:col-span-7 space-y-6">
            <StaggeredTextReveal delay={0.05}>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                <span className="text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-ivory/95 uppercase">
                  {BRAND.eyebrow}
                </span>
              </div>
            </StaggeredTextReveal>

            <div className="space-y-3">
              <FloatingTypography amplitude={4} duration={8}>
                <StaggeredTextReveal delay={0.14}>
                  <p className="font-devanagari text-lg sm:text-2xl text-terracotta font-medium tracking-wide">
                    {BRAND.shloka}
                  </p>
                </StaggeredTextReveal>
              </FloatingTypography>

              <StaggeredTextReveal delay={0.22}>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-ivory leading-[1.06]">
                  {BRAND.brandLine}
                </h1>
              </StaggeredTextReveal>
            </div>

            <StaggeredTextReveal delay={0.3}>
              <p className="text-base sm:text-lg text-ivory/85 max-w-2xl leading-relaxed">
                {BRAND.heroSubtitle}
              </p>
            </StaggeredTextReveal>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <MagneticElement>
                <Link
                  to="/programmes"
                  className="inline-flex items-center gap-2 rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold text-ivory shadow-glow hover:bg-terracotta/90 transition"
                >
                  <span>Explore Yoga Programmes</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticElement>

              <MagneticElement>
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center rounded-full border border-white/35 bg-white/10 px-7 py-3.5 text-sm font-semibold text-ivory hover:bg-ivory hover:text-indigo-deep transition"
                >
                  Book a Session
                </Link>
              </MagneticElement>
            </div>

            {/* Video flow selector */}
            <div className="pt-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {HERO_CHAPTERS.map((chapter, idx) => {
                  const isActive = idx === chapterIndex;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => {
                        setChapterIndex(idx);
                        awakenBackground(undefined, undefined, true);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-ivory text-indigo-deep shadow-sm font-semibold'
                          : 'bg-white/10 text-ivory/80 border border-white/15 hover:bg-white/20'
                      }`}
                    >
                      {chapter.label}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-ivory/65">
                {BRAND.shlokaMeaning} · {BRAND.shlokaSource}
              </p>
            </div>
          </div>

          {/* 3D Floating & Tilt Original Video Frame (no transparent overlay on video) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-sm">
              <TiltCard3D
                ambientFloat={!isMotionPaused}
                className="relative rounded-[2rem] border border-white/20 bg-[#232740] p-3 shadow-2xl"
              >
                {/* Recessed ambient glow behind the 3D frame */}
                <div
                  aria-hidden="true"
                  style={depth(-20)}
                  className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-terracotta/25 via-sage-soft/15 to-transparent blur-2xl"
                />

                {/* Crisp original video with zero transparent overlay */}
                <div
                  style={depth(18)}
                  className="relative aspect-[3/4] w-full overflow-hidden rounded-[1.5rem] bg-black shadow-lg"
                >
                  <video
                    ref={videoRef}
                    key={activeChapter.videoSrc}
                    src={activeChapter.videoSrc}
                    poster={activeChapter.posterSrc}
                    autoPlay={!isMotionPaused}
                    muted={isMuted}
                    loop
                    playsInline
                    preload="auto"
                    aria-label={`${activeChapter.title} — ${activeChapter.posture}`}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Elevated 3D caption & playback controls below the video */}
                <div
                  style={depth(28)}
                  className="mt-3 rounded-2xl bg-ivory px-4 py-3 text-indigo-deep shadow-soft space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-terracotta font-semibold">
                        {activeChapter.posture}
                      </p>
                      <p className="font-serif text-lg font-semibold leading-snug">
                        {activeChapter.title}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-sage-soft/25 px-2.5 py-0.5 text-[11px] font-medium text-indigo-deep">
                      {activeChapter.durationHint}
                    </span>
                  </div>

                  <p className="text-xs text-ink/75">{activeChapter.focus}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-sage-soft/30">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={isPlaying ? `Pause ${activeChapter.title}` : `Play ${activeChapter.title}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3 py-1 text-xs font-semibold text-ivory hover:bg-terracotta/90 transition"
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{isPlaying ? 'Pause' : 'Play'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted ? `Unmute ${activeChapter.title}` : `Mute ${activeChapter.title}`}
                        className="inline-flex items-center justify-center rounded-full border border-sage-soft/50 bg-white p-1.5 text-indigo-deep hover:border-terracotta transition"
                      >
                        {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsSlowMo((prev) => !prev)}
                      aria-pressed={isSlowMo}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                        isSlowMo
                          ? 'bg-indigo-deep text-ivory border-indigo-deep'
                          : 'bg-white text-indigo-deep border-sage-soft/50 hover:border-terracotta'
                      }`}
                    >
                      <Gauge className="w-3 h-3" />
                      <span>{isSlowMo ? '0.65× Slow-Mo' : '1× Normal'}</span>
                    </button>
                  </div>
                </div>
              </TiltCard3D>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
