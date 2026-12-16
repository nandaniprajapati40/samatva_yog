import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, MessageSquareHeart } from 'lucide-react';
import { KNOWLEDGE_TOPICS } from '../../data/samatvaData';

export function KnowledgeTestimonialsSection() {
  const featured = KNOWLEDGE_TOPICS.slice(0, 3);

  return (
    <section className="py-16 lg:py-24 bg-[#EFE8DA]/65 border-b border-sage-soft/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
              Words & Practical Guides
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-indigo-deep">
              Knowledge Centre & Genuine Reflections
            </h2>
          </div>

          <Link
            to="/knowledge-centre"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-deep hover:text-terracotta transition"
          >
            <span>Browse all 6 topics</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map((article) => (
            <div
              key={article.id}
              className="rounded-3xl bg-white/85 border border-sage-soft/40 p-6 shadow-soft flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-terracotta uppercase tracking-[0.15em]">
                  <span>{article.category}</span>
                  <span>{article.readTime}</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-indigo-deep leading-snug">
                  {article.title}
                </h3>
                <p className="text-xs sm:text-sm text-ink/80 leading-relaxed">{article.summary}</p>
              </div>

              <Link
                to="/knowledge-centre"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-deep hover:text-terracotta"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Read guide</span>
              </Link>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-white/80 border border-dashed border-sage-soft p-7 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-terracotta/15 text-terracotta flex items-center justify-center shrink-0">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-2xl font-semibold text-indigo-deep">
                Student Reflections — Opening Soon
              </h3>
              <p className="text-sm text-ink/80 max-w-2xl">
                We publish student reflections only when they are genuine and shared with explicit written consent. No placeholder or invented reviews appear here.
              </p>
            </div>
          </div>

          <Link
            to="/contact"
            className="shrink-0 rounded-full border border-indigo-deep/30 px-5 py-2.5 text-xs font-semibold text-indigo-deep hover:border-terracotta hover:text-terracotta transition"
          >
            Ask a Question
          </Link>
        </div>
      </div>
    </section>
  );
}
