import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BRAND, MEDIA_ASSETS } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { CinematicMediaBackdrop } from '../cinematic/CinematicMediaBackdrop';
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

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[calc(100vh-5rem)] flex items-center overflow-hidden bg-[#191C2E] text-ivory border-b border-sage-soft/25 touch-pan-y"
    >
      <CinematicMediaBackdrop
        targetRef={sectionRef}
        videoSrc={activeChapter.videoSrc}
        tone="dark"
        playbackRate={0.65}
      />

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
      </div>
    </section>
  );
}
