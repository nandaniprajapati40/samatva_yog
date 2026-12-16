import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

interface MotionContextValue {
  isMotionPaused: boolean;
  toggleMotion: () => void;
  prefersReducedMotion: boolean;
}

const MotionContext = createContext<MotionContextValue | null>(null);

function readInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function MotionProvider({
  children,
  initialPaused,
}: {
  children: ReactNode;
  initialPaused?: boolean;
}) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    readInitialReducedMotion()
  );
  const [manualPause, setManualPause] = useState<boolean | null>(
    typeof initialPaused === 'boolean' ? initialPaused : null
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const isMotionPaused = manualPause !== null ? manualPause : prefersReducedMotion;

  const toggleMotion = () => {
    setManualPause((prev) => !(prev !== null ? prev : prefersReducedMotion));
  };

  return (
    <MotionContext.Provider value={{ isMotionPaused, toggleMotion, prefersReducedMotion }}>
      {children}
    </MotionContext.Provider>
  );
}

export function useMotionPreferences(): MotionContextValue {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    return {
      isMotionPaused: false,
      toggleMotion: () => {},
      prefersReducedMotion: false,
    };
  }
  return ctx;
}
