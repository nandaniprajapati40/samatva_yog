import { motion } from 'framer-motion';
import type { AsanaCategory, AsanaCategoryId } from '../../types/asanaLibrary';

export interface CategoryFilterBarProps {
  categories: AsanaCategory[];
  activeCategory: AsanaCategoryId | 'all';
  countsByCategory: Record<string, number>;
  totalCount: number;
  isMotionPaused?: boolean;
  onSelectCategory: (categoryId: AsanaCategoryId | 'all') => void;
}

/**
 * Quiet, minimal category filter bar displaying ONLY verified categories that
 * contain real footage in library.json (plus "All"), with smooth layoutId
 * active pill glide.
 */
export function CategoryFilterBar({
  categories,
  activeCategory,
  countsByCategory,
  totalCount,
  isMotionPaused = false,
  onSelectCategory,
}: CategoryFilterBarProps) {
  const populatedCategories = categories.filter((c) => (countsByCategory[c.id] ?? 0) > 0);
  if (populatedCategories.length <= 1) return null;

  const items: Array<{ id: AsanaCategoryId | 'all'; label: string; count: number }> = [
    { id: 'all', label: 'All poses', count: totalCount },
    ...populatedCategories.map((cat) => ({
      id: cat.id,
      label: cat.label,
      count: countsByCategory[cat.id] ?? 0,
    })),
  ];

  return (
    <div
      id="asana-categories"
      className="relative z-20 w-full border-y border-samatva-linen/80 bg-samatva-bg/95"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-start gap-2 overflow-x-auto px-5 py-3.5 sm:justify-center sm:gap-2.5 sm:px-8 lg:px-12">
        {items.map((item) => {
          const isSelected = activeCategory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.id)}
              aria-pressed={isSelected}
              className={`relative inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-medium tracking-[0.03em] transition-colors ${
                isSelected
                  ? 'text-samatva-bg'
                  : 'border border-samatva-linen text-samatva-muted hover:border-samatva-burgundy/40 hover:text-samatva-ink'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="active-category-pill"
                  transition={
                    isMotionPaused
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 34 }
                  }
                  className="absolute inset-0 rounded-full bg-samatva-burgundy"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{item.label}</span>
              <span className="relative z-10 tabular-nums opacity-75">{item.count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
