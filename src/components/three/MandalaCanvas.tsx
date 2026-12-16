import { Suspense, lazy, useEffect, useState } from 'react';
import { useMotionPreferences } from '../../context/MotionContext';
import { WebGLErrorBoundary, detectWebGLSupport } from './webglUtils';

const MandalaWebGL = lazy(() => import('./MandalaWebGL'));

interface MandalaCanvasProps {
  className?: string;
  intensity?: 'hero' | 'ambient';
}

function SacredMandalaSVG({ className }: { className?: string }) {
  const nodes = Array.from({ length: 12 }, (_, idx) => {
    const angle = (idx / 12) * Math.PI * 2;
    return {
      cx: 200 + Math.cos(angle) * 145,
      cy: 200 + Math.sin(angle) * 145,
    };
  });

  const outerNodes = Array.from({ length: 18 }, (_, idx) => {
    const angle = (idx / 18) * Math.PI * 2;
    return {
      cx: 200 + Math.cos(angle) * 182,
      cy: 200 + Math.sin(angle) * 182,
    };
  });

  return (
    <div
      aria-label="Sacred Mandala geometry"
      className={`relative flex items-center justify-center ${className ?? ''}`}
    >
      <svg viewBox="0 0 400 400" className="w-full h-full max-w-[440px] opacity-85">
        <circle
          cx="200"
          cy="200"
          r="182"
          fill="none"
          stroke="#C4775B"
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        <circle
          cx="200"
          cy="200"
          r="145"
          fill="none"
          stroke="#303653"
          strokeWidth="1.2"
          strokeOpacity="0.35"
        />
        <circle
          cx="200"
          cy="200"
          r="105"
          fill="none"
          stroke="#A9B4A0"
          strokeWidth="1.4"
          strokeDasharray="4 6"
          strokeOpacity="0.65"
        />
        <circle
          cx="200"
          cy="200"
          r="64"
          fill="#303653"
          fillOpacity="0.06"
          stroke="#C4775B"
          strokeWidth="1.5"
        />
        {nodes.map((node, i) => (
          <circle key={`inner-${i}`} cx={node.cx} cy={node.cy} r="5" fill="#C4775B" fillOpacity="0.7" />
        ))}
        {outerNodes.map((node, i) => (
          <circle key={`outer-${i}`} cx={node.cx} cy={node.cy} r="3" fill="#A9B4A0" fillOpacity="0.8" />
        ))}
        <text
          x="200"
          y="214"
          textAnchor="middle"
          className="font-devanagari"
          fontSize="44"
          fill="#C4775B"
          opacity="0.88"
        >
          ॐ
        </text>
      </svg>
    </div>
  );
}

export function MandalaCanvas({ className, intensity = 'hero' }: MandalaCanvasProps) {
  const { isMotionPaused } = useMotionPreferences();
  const [webglAvailable, setWebglAvailable] = useState(false);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const fallback = <SacredMandalaSVG className={className} />;

  if (isMotionPaused || !webglAvailable) {
    return fallback;
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div
        aria-label="Interactive 3D Sacred Mandala"
        className={`relative w-full h-full min-h-[320px] ${className ?? ''}`}
      >
        <Suspense fallback={fallback}>
          <MandalaWebGL intensity={intensity} />
        </Suspense>
      </div>
    </WebGLErrorBoundary>
  );
}
