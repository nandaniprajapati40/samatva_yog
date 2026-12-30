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
 * Clean, high-contrast category filter bar displaying only categories with
 * verified poses in library.json (plus "All poses"). Touch-friendly 44px targets.
 */
export function CategoryFilterBar({
  categories,
  activeCategory,
  countsByCategory,
  totalCount,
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
      className="relative z-20 w-full scroll-mt-20 border-y border-samatva-linen bg-samatva-surface"
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-2 px-4 py-4 sm:gap-3 sm:px-8 lg:px-12">
        {items.map((item) => {
          const isSelected = activeCategory === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.id)}
              aria-pressed={isSelected}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors ${
                isSelected
                  ? 'border-samatva-burgundy bg-samatva-burgundy text-white'
                  : 'border-samatva-linen bg-samatva-bg text-samatva-ink hover:border-samatva-burgundy hover:text-samatva-burgundy'
              }`}
            >
              <span>{item.label}</span>
              <span
                className={`tabular-nums text-xs ${
                  isSelected ? 'text-white/85' : 'text-samatva-muted'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
