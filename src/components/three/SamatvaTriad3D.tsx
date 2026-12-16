import { motion } from 'framer-motion';
import { useMotionPreferences } from '../../context/MotionContext';

export type TriadNode = 'balance' | 'equanimity' | 'steadiness';

const TRIAD_DATA: Record<
  TriadNode,
  { title: string; sanskrit: string; summary: string; colorClass: string }
> = {
  balance: {
    title: 'Balance',
    sanskrit: 'Sama',
    summary: 'Harmonising effort and ease across posture, breath, and daily schedule.',
    colorClass: 'bg-indigo-deep text-ivory border-indigo-deep',
  },
  equanimity: {
    title: 'Equanimity',
    sanskrit: 'Samatva',
    summary: 'Meeting changing days with calm presence rather than urgency or strain.',
    colorClass: 'bg-sage-soft text-indigo-deep border-sage-soft',
  },
  steadiness: {
    title: 'Steadiness',
    sanskrit: 'Sthira',
    summary: 'Consistent, realistic habits rooted in grounded everyday rhythm.',
    colorClass: 'bg-terracotta text-ivory border-terracotta',
  },
};

export function SamatvaTriad3D({
  activeNode,
  onSelectNode,
}: {
  activeNode: TriadNode;
  onSelectNode: (node: TriadNode) => void;
}) {
  const { isMotionPaused } = useMotionPreferences();
  const nodes: TriadNode[] = ['balance', 'equanimity', 'steadiness'];
  const active = TRIAD_DATA[activeNode];

  return (
    <div className="rounded-3xl bg-white/75 border border-sage-soft/35 p-6 md:p-8 shadow-soft perspective-1000">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-0 py-4 preserve-3d">
        {nodes.map((node, index) => {
          const item = TRIAD_DATA[node];
          const isSelected = activeNode === node;
          const overlapOffset = index === 0 ? 'sm:-mr-5' : index === 2 ? 'sm:-ml-5' : 'z-10';

          return (
            <motion.button
              key={node}
              type="button"
              onClick={() => onSelectNode(node)}
              aria-pressed={isSelected}
              animate={
                isMotionPaused
                  ? { scale: 1, rotateY: 0, y: 0 }
                  : {
                      scale: isSelected ? 1.08 : 0.96,
                      rotateY: isSelected ? 0 : index === 0 ? 10 : index === 2 ? -10 : 0,
                      y: isSelected ? -6 : 0,
                    }
              }
              whileHover={isMotionPaused ? undefined : { scale: 1.07, y: -6 }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              className={`relative w-36 h-36 sm:w-40 sm:h-40 rounded-full flex flex-col items-center justify-center text-center p-4 border-2 transition-shadow cursor-pointer focus:outline-none focus:ring-2 focus:ring-terracotta ${overlapOffset} ${
                item.colorClass
              } ${isSelected ? 'shadow-glow opacity-100 z-20 ring-4 ring-ivory' : 'opacity-85 hover:opacity-95'}`}
            >
              <span className="text-[11px] uppercase tracking-[0.18em] opacity-80">
                {item.sanskrit}
              </span>
              <span className="font-serif text-xl sm:text-2xl font-semibold mt-0.5">
                {item.title}
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-sage-soft/30 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
          {active.title} · {active.sanskrit}
        </p>
        <p className="mt-1.5 text-sm sm:text-base text-ink/85 max-w-xl mx-auto">
          {active.summary}
        </p>
      </div>
    </div>
  );
}
