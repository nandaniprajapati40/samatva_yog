import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  AsanaProgressIndicator,
  AsanaSection,
  CategoryFilterBar,
  ClosingQuiet,
  HeroPoster,
  HomeHeader,
  LoadingVeil,
  LogoMedallion,
} from '../components/home';
import {
  AsanaFrameCacheProvider,
  ScrollProvider,
  useAsanaLibrary,
  useScrollEngine,
} from '../components/scroll';
import { useMotionPreferences } from '../context/MotionContext';
import type {
  AsanaCategoryId,
  AsanaEntry,
  AsanaLibraryManifest,
} from '../types/asanaLibrary';

const HEADER_SCROLL_THRESHOLD_PX = 24;

function buildPaletteStyle(library: AsanaLibraryManifest | null): CSSProperties | undefined {
  if (!library?.brandPalette) return undefined;
  const p = library.brandPalette;
  const vars: Record<string, string> = {};
  if (p.background) vars['--samatva-bg'] = p.background;
  if (p.surface) vars['--samatva-surface'] = p.surface;
  if (p.surfaceMuted) vars['--samatva-cream'] = p.surfaceMuted;
  if (p.hairline) vars['--samatva-linen'] = p.hairline;
  if (p.ink) vars['--samatva-ink'] = p.ink;
  if (p.inkMuted) vars['--samatva-muted'] = p.inkMuted;
  if (p.accent) vars['--samatva-burgundy'] = p.accent;
  if (p.accentSoft) vars['--samatva-gold'] = p.accentSoft;
  if (p.logoBackground) vars['--samatva-burgundy-deep'] = p.logoBackground;
  return vars as CSSProperties;
}

function HomeExperience() {
  const { library, loading, error, reload } = useAsanaLibrary('/scroll-media/library.json');
  const { isMotionPaused, toggleMotion } = useMotionPreferences();
  const { scrollTo, scrollToAsana, refresh } = useScrollEngine();

  const [isScrolled, setIsScrolled] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [inHero, setInHero] = useState(true);
  const [inClosing, setInClosing] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [activeCategory, setActiveCategory] = useState<AsanaCategoryId | 'all'>('all');
  const [activeAsanaIndex, setActiveAsanaIndex] = useState(0);

  const closingRef = useRef<HTMLDivElement | null>(null);
  // MotionContext seeds isMotionPaused from OS prefers-reduced-motion while allowing manual Resume override
  const isMotionOff = isMotionPaused;

  const paletteStyle = useMemo(() => buildPaletteStyle(library), [library]);

  const categoriesById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const cat of library?.categories ?? []) {
      map[cat.id] = cat.label;
    }
    return map;
  }, [library]);

  const sortedCategories = useMemo(() => {
    return [...(library?.categories ?? [])].sort(
      (a, b) => (a.order ?? 999) - (b.order ?? 999)
    );
  }, [library]);

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const asana of library?.asanas ?? []) {
      counts[asana.category] = (counts[asana.category] ?? 0) + 1;
    }
    return counts;
  }, [library]);

  const visibleAsanas = useMemo(() => {
    const all = library?.asanas ?? [];
    if (activeCategory === 'all') return all;
    return all.filter((asana) => asana.category === activeCategory);
  }, [library, activeCategory]);

  const activeAsana = visibleAsanas[activeAsanaIndex] ?? visibleAsanas[0] ?? null;

  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.max(0, Math.min(1, y / maxScroll)));
      setIsScrolled(y > HEADER_SCROLL_THRESHOLD_PX);
      setInHero(y < window.innerHeight * 0.55);
      if (y > HEADER_SCROLL_THRESHOLD_PX) {
        setHasInteracted(true);
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [visibleAsanas.length, isMotionPaused]);

  useEffect(() => {
    const el = closingRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInClosing(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => refresh());
    return () => window.cancelAnimationFrame(id);
  }, [activeCategory, visibleAsanas.length, isMotionPaused, refresh]);

  useEffect(() => {
    if (!library) return;
    if (!library.hero?.poster) {
      setHeroReady(true);
      return;
    }
    const timer = window.setTimeout(() => setHeroReady(true), 2200);
    return () => window.clearTimeout(timer);
  }, [library]);

  const handleHeroPosterReady = useCallback(() => {
    setHeroReady(true);
  }, []);

  const handleReturnTop = useCallback(() => {
    scrollTo(0, { immediate: isMotionOff });
  }, [scrollTo, isMotionOff]);

  const handleBeginScroll = useCallback(() => {
    setHasInteracted(true);
    const firstAsana = visibleAsanas[0];
    if (firstAsana) {
      scrollToAsana(firstAsana.id, { progress: 0, immediate: isMotionOff });
    } else {
      scrollTo(window.innerHeight, { immediate: isMotionOff });
    }
  }, [visibleAsanas, scrollToAsana, scrollTo, isMotionOff]);

  const handleSelectCategory = useCallback(
    (categoryId: AsanaCategoryId | 'all') => {
      setActiveCategory(categoryId);
      setActiveAsanaIndex(0);
      setHasInteracted(true);
      const target = document.getElementById('asana-categories');
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY - 64;
        scrollTo(Math.max(0, y), { immediate: isMotionOff });
      }
    },
    [scrollTo, isMotionOff]
  );

  const handleJumpToAsana = useCallback(
    (asana: AsanaEntry, index: number) => {
      setHasInteracted(true);
      setActiveAsanaIndex(index);
      scrollToAsana(asana.id, { progress: 0.04, immediate: isMotionOff });
    },
    [scrollToAsana, isMotionOff]
  );

  const handleBecomeActive = useCallback((index: number) => {
    setActiveAsanaIndex((prev) => (prev === index ? prev : index));
  }, []);

  const closingPortrait = library?.hero?.closingPortrait;
  const closingAspectRatio = closingPortrait
    ? closingPortrait.aspectRatio
      ? String(closingPortrait.aspectRatio)
      : `${closingPortrait.width} / ${closingPortrait.height}`
    : undefined;

  const effectiveReady = heroReady || Boolean(error);
  const showProgressRail = !inHero && !inClosing && visibleAsanas.length > 1;
  const showHeaderLabel = !inHero && !inClosing && Boolean(activeAsana);

  return (
    <MotionConfig reducedMotion={isMotionPaused ? 'always' : 'never'}>
      <div
        style={paletteStyle}
        className="min-h-screen w-full bg-samatva-bg text-samatva-ink"
      >
        <a href="#closing" className="skip-link">
          Skip to closing
        </a>

        <HomeHeader
          scrollProgress={scrollProgress}
          activeChapterLabel={activeAsana ? activeAsana.sanskritName : undefined}
          isScrolled={isScrolled}
          isMotionPaused={isMotionPaused}
          onToggleMotion={toggleMotion}
          onReturnTop={handleReturnTop}
          showChapterLabel={showHeaderLabel}
        />

        <main id="practice-stage" className="relative w-full">
          {error && !library ? (
            <section className="flex min-h-[100svh] flex-col items-center justify-center bg-samatva-bg px-6 text-center">
              <LogoMedallion size="md" alt="Samatva Yoga emblem" />
              <h1 className="mt-6 font-serif text-4xl font-medium text-samatva-ink">
                Samatva Yoga
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-samatva-muted">
                The asana library could not be loaded right now. Check your connection and try
                again.
              </p>
              <button
                type="button"
                onClick={reload}
                className="mt-8 inline-flex min-h-[44px] items-center rounded-full border border-samatva-burgundy/40 px-6 text-sm font-medium text-samatva-burgundy transition-colors hover:border-samatva-burgundy hover:bg-samatva-burgundy hover:text-samatva-bg"
              >
                Try again
              </button>
            </section>
          ) : (
            <>
              <HeroPoster
                hero={library?.hero ?? null}
                hasInteracted={hasInteracted}
                isMotionPaused={isMotionOff}
                onBeginScroll={handleBeginScroll}
                onPosterReady={handleHeroPosterReady}
              />

              {library && (
                <CategoryFilterBar
                  categories={sortedCategories}
                  activeCategory={activeCategory}
                  countsByCategory={countsByCategory}
                  totalCount={library.asanas.length}
                  isMotionPaused={isMotionOff}
                  onSelectCategory={handleSelectCategory}
                />
              )}

              <div id="asana-library" className="relative w-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCategory}
                    initial={isMotionOff ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={isMotionOff ? undefined : { opacity: 0 }}
                    transition={{ duration: isMotionOff ? 0 : 0.25 }}
                  >
                    {visibleAsanas.map((asana, index) => (
                      <AsanaSection
                        key={asana.id}
                        asana={asana}
                        categoryLabel={categoriesById[asana.category] ?? asana.category}
                        asanaIndex={index}
                        totalAsanas={visibleAsanas.length}
                        isFirst={index === 0}
                        isMotionPaused={isMotionPaused}
                        prefersReducedMotion={isMotionPaused}
                        onBecomeActive={handleBecomeActive}
                        onHeroPosterReady={index === 0 ? handleHeroPosterReady : undefined}
                      />
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </>
          )}

          <AsanaProgressIndicator
            asanas={visibleAsanas}
            activeAsanaIndex={activeAsanaIndex}
            visible={showProgressRail && effectiveReady}
            onJumpToAsana={handleJumpToAsana}
          />

          <div ref={closingRef}>
            <ClosingQuiet
              featuredImageSrc={closingPortrait?.src}
              featuredMobileSrc={closingPortrait?.mobileSrc}
              featuredImageAlt={closingPortrait?.alt}
              featuredHasAlpha={library?.hero?.hasAlpha ?? true}
              featuredAspectRatio={closingAspectRatio}
              isMotionPaused={isMotionOff}
              onReturnTop={handleReturnTop}
            />
          </div>
        </main>

        <LoadingVeil
          progress={loading ? 18 : effectiveReady ? 100 : 62}
          ready={effectiveReady}
        />
      </div>
    </MotionConfig>
  );
}

export function HomePage() {
  const { isMotionPaused } = useMotionPreferences();

  return (
    <ScrollProvider enabled={!isMotionPaused} lerp={0.14} respectReducedMotion>
      <AsanaFrameCacheProvider>
        <HomeExperience />
      </AsanaFrameCacheProvider>
    </ScrollProvider>
  );
}
