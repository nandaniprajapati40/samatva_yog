import { useRef, type ReactNode } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { useMotionPreferences } from '../../context/MotionContext';

export function TiltCard3D({
  children,
  className = '',
  ambientFloat = false,
}: {
  children: ReactNode;
  className?: string;
  ambientFloat?: boolean;
}) {
  const { isMotionPaused } = useMotionPreferences();
  const cardRef = useRef<HTMLDivElement>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawSheenX = useMotionValue(50);
  const rawSheenY = useMotionValue(50);
  const rawHoverLift = useMotionValue(0);
  const rawSheenOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 22 });
  const y = useSpring(rawHoverLift, { stiffness: 220, damping: 22 });
  const sheenOpacity = useSpring(rawSheenOpacity, { stiffness: 180, damping: 24 });

  const sheenGradient = useMotionTemplate`radial-gradient(280px circle at ${rawSheenX}% ${rawSheenY}%, rgba(255, 255, 255, 0.22), rgba(196, 119, 91, 0.08) 45%, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMotionPaused) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateX.set(Number((-(py - 0.5) * 11).toFixed(2)));
    rawRotateY.set(Number(((px - 0.5) * 11).toFixed(2)));
    rawSheenX.set(Number((px * 100).toFixed(1)));
    rawSheenY.set(Number((py * 100).toFixed(1)));
    rawHoverLift.set(-5);
    rawSheenOpacity.set(1);
  };

  const resetTilt = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawHoverLift.set(0);
    rawSheenOpacity.set(0);
  };

  const ambientProps =
    ambientFloat && !isMotionPaused
      ? {
          animate: {
            y: [0, -5, 0],
          },
          transition: {
            duration: 7,
            repeat: Infinity,
            ease: 'easeInOut' as const,
          },
        }
      : {};

  return (
    <div className="perspective-1000 h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={
          isMotionPaused
            ? undefined
            : {
                rotateX,
                rotateY,
                y,
              }
        }
        {...ambientProps}
        className={`relative h-full preserve-3d transition-shadow duration-300 ${className}`}
      >
        {children}
        {!isMotionPaused && (
          <motion.div
            aria-hidden="true"
            style={{
              background: sheenGradient,
              opacity: sheenOpacity,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
          />
        )}
      </motion.div>
    </div>
  );
}
