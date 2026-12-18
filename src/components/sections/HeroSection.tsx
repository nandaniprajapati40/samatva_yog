import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Orbit } from 'lucide-react';
import { BRAND, MEDIA_ASSETS } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { HeroBackground3D } from '../three/HeroBackground3D';
import {
  FloatingTypography,
  MagneticElement,
  StaggeredTextReveal,
} from '../cinematic/CinematicPrimitives';

interface HeroVideoChapter {
  id: string;
  videoSrc: string;
}

const HERO_CHAPTERS: HeroVideoChapter[] = [
  {
    id: MEDIA_ASSETS.videos[0].id,
    videoSrc: MEDIA_ASSETS.videos[0].src,
  },
  {
    id: MEDIA_ASSETS.videos[1].id,
    videoSrc: MEDIA_ASSETS.videos[1].src,
  },
  {
    id: MEDIA_ASSETS.videos[2].id,
    videoSrc: MEDIA_ASSETS.videos[2].src,
  },
  {
    id: MEDIA_ASSETS.videos[3].id,
    videoSrc: MEDIA_ASSETS.videos[3].src,
  },
];

export function HeroSection() {
  const { isMotionPaused } = useMotionPreferences();
  const sectionRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [chapterIndex, setChapterIndex] = useState(0);

  const activeChapter = HERO_CHAPTERS[chapterIndex] ?? HERO_CHAPTERS[0];

  // Subtle unhurried chapter progression unless motion is paused
  useEffect(() => {
    if (isMotionPaused) return;
    const timer = window.setInterval(() => {
      setChapterIndex((prev) => (prev + 1) % HERO_CHAPTERS.length);
    }, 9500);
    return () => window.clearInterval(timer);
  }, [isMotionPaused]);

  const updateDepthPointer = (event: PointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
      y: -((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
    };
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={updateDepthPointer}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="relative min-h-[calc(100vh-5rem)] flex items-center overflow-hidden bg-[#191C2E] text-ivory border-b border-sage-soft/25 touch-pan-y"
    >
      <HeroBackground3D
        imageSrc={MEDIA_ASSETS.hero.src}
        imageAlt={MEDIA_ASSETS.hero.alt}
        videoSrc={activeChapter.videoSrc}
        isAwakened={!isMotionPaused}
        pointerRef={pointerRef}
      />

      <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(18,21,37,0.82)_0%,rgba(25,28,46,0.58)_42%,rgba(25,28,46,0.15)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-40 bg-gradient-to-t from-[#191C2E] to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="max-w-3xl space-y-6 drop-shadow-[0_2px_12px_rgba(25,28,46,0.75)]">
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

          <p className="pt-2 text-xs text-ivory/65">
            {BRAND.shlokaMeaning} · {BRAND.shlokaSource}
          </p>
        </div>

        <div className="absolute bottom-7 right-4 sm:right-6 lg:right-8 z-20 flex items-center gap-3 rounded-full border border-white/20 bg-[#191C2E]/45 px-3 py-2 backdrop-blur-md">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase text-ivory/75">
            <Orbit className="h-3.5 w-3.5 text-terracotta" />
            3D practice space
          </span>
          <div className="flex items-center gap-1.5" aria-label="Choose a practice film">
            {HERO_CHAPTERS.map((chapter, index) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => setChapterIndex(index)}
                aria-label={`Show ${MEDIA_ASSETS.videos[index].title}`}
                aria-current={index === chapterIndex ? 'true' : undefined}
                className={`h-2 rounded-full transition-all duration-500 focus:outline-none focus:ring-2 focus:ring-terracotta ${
                  index === chapterIndex ? 'w-8 bg-terracotta' : 'w-2 bg-ivory/45 hover:bg-ivory/80'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
