import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from './Header';
import { Footer } from './Footer';
import { useMotionPreferences } from '../../context/MotionContext';
import { CinematicPreloader } from '../cinematic/CinematicPreloader';
import { ScrollHorizonBar } from '../cinematic/CinematicPrimitives';

export function PageShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { isMotionPaused } = useMotionPreferences();

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-ink">
      <ScrollHorizonBar />
      <CinematicPreloader />
      <Header />
      <main className="flex-1">
        {isMotionPaused ? (
          children
        ) : (
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        )}
      </main>
      <Footer />
    </div>
  );
}
