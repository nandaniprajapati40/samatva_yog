import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BRAND } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';

const SESSION_KEY = 'samatva_entrance_seen';

/**
 * Brief, serene page-entrance veil that reveals the Devanagari shloka and parts
 * via a smooth circular iris / opacity fade into the full-screen Hero stage.
 */
export function CinematicPreloader() {
  const { isMotionPaused } = useMotionPreferences();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isMotionPaused || !visible) {
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
    }, 1150);

    return () => window.clearTimeout(timer);
  }, [isMotionPaused, visible]);

  if (isMotionPaused) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1, clipPath: 'circle(140% at 50% 50%)' }}
          exit={{
            opacity: 0,
            clipPath: 'circle(0% at 50% 50%)',
            transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
          }}
          className="pointer-events-none fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#191C2E] text-ivory"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center gap-4 text-center px-6"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              className="w-20 h-20 rounded-full border border-terracotta/60 flex items-center justify-center"
            >
              <div className="w-12 h-12 rounded-full border border-sage-soft/50 flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-terracotta" />
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.6 }}
              className="font-devanagari text-2xl sm:text-3xl text-terracotta"
            >
              {BRAND.shloka}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.35em' }}
              animate={{ opacity: 0.8, letterSpacing: '0.24em' }}
              transition={{ delay: 0.25, duration: 0.7 }}
              className="text-[11px] uppercase text-ivory/80 font-medium"
            >
              {BRAND.name}
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
