import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useMotionPreferences } from '../../context/MotionContext';

const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Tracks normalized pointer coordinates in [-0.5, 0.5] with spring smoothing and zero per-frame React re-renders.
 */
export function useCursorDepth(strength = 1) {
  const { isMotionPaused } = useMotionPreferences();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 90, damping: 22, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 90, damping: 22, mass: 0.6 });

  useEffect(() => {
    if (isMotionPaused || typeof window === 'undefined') {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = (event.clientX / window.innerWidth - 0.5) * strength;
      const ny = (event.clientY / window.innerHeight - 0.5) * strength;
      rawX.set(Math.max(-0.5, Math.min(0.5, nx)));
      rawY.set(Math.max(-0.5, Math.min(0.5, ny)));
    };

    const handleLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [isMotionPaused, rawX, rawY, strength]);

  return { x: smoothX, y: smoothY, isMotionPaused };
}

/**
 * Editorial masked text reveal with staggered vertical drift and subtle 3D pitch settling.
 */
export function StaggeredTextReveal({
  children,
  delay = 0,
  className = '',
  as = 'div',
  inView = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'span' | 'p';
  inView?: boolean;
}) {
  const { isMotionPaused } = useMotionPreferences();

  if (isMotionPaused) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const MotionTag = as === 'span' ? motion.span : as === 'p' ? motion.p : motion.div;

  return (
    <span className={`block overflow-hidden ${className}`}>
      <MotionTag
        initial={{ opacity: 0, y: '105%', rotateX: 8 }}
        {...(inView
          ? {
              whileInView: { opacity: 1, y: '0%', rotateX: 0 },
              viewport: { once: true, amount: 0.25 },
            }
          : {
              animate: { opacity: 1, y: '0%', rotateX: 0 },
            })}
        transition={{
          duration: 0.85,
          delay,
          ease: CINEMATIC_EASE,
        }}
        style={{ transformOrigin: 'bottom left' }}
        className="block"
      >
        {children}
      </MotionTag>
    </span>
  );
}

/**
 * Gentle breath-paced floating typography for shlokas, headlines, and atmospheric quotes.
 */
export function FloatingTypography({
  children,
  amplitude = 5,
  duration = 8,
  className = '',
}: {
  children: ReactNode;
  amplitude?: number;
  duration?: number;
  className?: string;
}) {
  const { isMotionPaused } = useMotionPreferences();

  if (isMotionPaused) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{
        y: [0, -amplitude, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle magnetic cursor pull for interactive buttons, pills, and CTAs.
 */
export function MagneticElement({
  children,
  strength = 10,
  className = '',
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const { isMotionPaused } = useMotionPreferences();
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.4 });

  if (isMotionPaused) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x, y }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Dramatic clip-path masking reveal paired with a subtle camera zoom-out settle.
 */
export function MaskedMediaReveal({
  children,
  className = '',
  delay = 0,
  inView = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  inView?: boolean;
}) {
  const { isMotionPaused } = useMotionPreferences();

  if (isMotionPaused) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{
        clipPath: 'inset(10% 6% 10% 6% round 28px)',
        opacity: 0.4,
        scale: 1.06,
      }}
      {...(inView
        ? {
            whileInView: {
              clipPath: 'inset(0% 0% 0% 0% round 24px)',
              opacity: 1,
              scale: 1,
            },
            viewport: { once: true, amount: 0.2 },
          }
        : {
            animate: {
              clipPath: 'inset(0% 0% 0% 0% round 24px)',
              opacity: 1,
              scale: 1,
            },
          })}
      transition={{
        duration: 1.1,
        delay,
        ease: CINEMATIC_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-triggered 3D perspective card/block entrance reveal.
 */
export function ScrollDepthReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { isMotionPaused } = useMotionPreferences();

  if (isMotionPaused) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, rotateX: 6, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.8, delay, ease: CINEMATIC_EASE }}
      style={{ transformPerspective: 1000 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Thin golden-terracotta horizon progress bar tracking vertical storytelling scroll.
 */
export function ScrollHorizonBar() {
  const { isMotionPaused } = useMotionPreferences();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      setHasScrolled(v > 0.01);
    });
    return () => unsub();
  }, [scrollYProgress]);

  if (isMotionPaused) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 inset-x-0 z-[60] h-[2px] transition-opacity duration-300 ${
        hasScrolled ? 'opacity-100' : 'opacity-40'
      }`}
    >
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-full w-full bg-gradient-to-r from-terracotta via-sage-soft to-terracotta"
      />
    </div>
  );
}

/**
 * Floating secondary depth-layer photo tile that drifts smoothly with cursor and scroll.
 */
export function FloatingMediaLayer({
  src,
  alt,
  className = '',
  depthFactor = 18,
  alignTop = false,
}: {
  src: string;
  alt: string;
  className?: string;
  depthFactor?: number;
  alignTop?: boolean;
}) {
  const { x, y, isMotionPaused } = useCursorDepth(1);
  const translateX = useTransform(x, (v) => v * depthFactor);
  const translateY = useTransform(y, (v) => v * depthFactor);
  const rotateY = useTransform(x, (v) => v * 8);
  const rotateX = useTransform(y, (v) => -v * 8);

  if (isMotionPaused) {
    return (
      <div className={`overflow-hidden rounded-2xl border border-white/20 shadow-soft ${className}`}>
        <img
          src={src}
          alt={alt}
          className={`h-full w-full object-cover ${alignTop ? 'object-top' : 'object-center'}`}
        />
      </div>
    );
  }

  return (
    <motion.div
      style={{
        x: translateX,
        y: translateY,
        rotateX,
        rotateY,
        transformPerspective: 900,
      }}
      animate={{
        y: [0, -7, 0],
      }}
      transition={{
        duration: 7.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={`overflow-hidden rounded-2xl border border-white/25 shadow-2xl ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className={`h-full w-full object-cover ${alignTop ? 'object-top' : 'object-center'}`}
      />
    </motion.div>
  );
}
