import { useState } from 'react';
import { BookOpen, ShieldCheck } from 'lucide-react';
import { KNOWLEDGE_TOPICS, type KnowledgeArticle } from '../data/samatvaData';

const CATEGORIES: Array<'All' | KnowledgeArticle['category']> = [
  'All',
  'Yoga & Pranayama',
  'Sattvic Living',
  'Daily Routine',
  'Indian Knowledge Systems',
  'Traditional Self-Care',
  'Diet & Lifestyle',
];

export function KnowledgeCentrePage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | KnowledgeArticle['category']>('All');

  const visibleArticles =
    selectedCategory === 'All'
      ? KNOWLEDGE_TOPICS
      : KNOWLEDGE_TOPICS.filter((a) => a.category === selectedCategory);

  return (
    <div className="bg-ivory">
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Words, Guides & FAQs
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            Knowledge Centre
          </h1>
          <p className="text-base text-ink/80 max-w-2xl">
            Short articles, practical guides, FAQs, and class-prep notes across six pillars of mindful living.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-sage-soft/45 px-4 py-1.5 text-xs font-medium text-indigo-deep">
            <ShieldCheck className="w-4 h-4 text-terracotta" />
            <span>Health content: evidence-aware, qualified, reviewed before publishing</span>
          </div>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === category
                  ? 'bg-indigo-deep text-ivory'
                  : 'bg-white/80 border border-sage-soft/45 text-indigo-deep hover:border-terracotta'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleArticles.map((article) => (
            <article
              key={article.id}
              className="rounded-3xl bg-white/85 border border-sage-soft/40 p-6 shadow-soft flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.15em] text-terracotta">
                  <span>{article.category}</span>
                  <span>
                    {article.format} · {article.readTime}
                  </span>
                </div>
                <h2 className="font-serif text-2xl font-semibold text-indigo-deep leading-snug">
                  {article.title}
                </h2>
                <p className="text-sm text-ink/80 leading-relaxed">{article.summary}</p>
              </div>

              <div className="pt-4 border-t border-sage-soft/30 space-y-2">
                <p className="text-[11px] uppercase tracking-[0.16em] text-indigo-deep font-semibold flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-terracotta" />
                  Key Takeaways
                </p>
                <ul className="space-y-1 text-xs text-ink/75">
                  {article.takeaways.map((point) => (
                    <li key={point}>• {point}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
