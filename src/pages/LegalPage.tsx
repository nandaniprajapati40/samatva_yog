import { Link, useParams } from 'react-router-dom';
import { LEGAL_POLICIES } from '../data/samatvaData';

export function LegalPage() {
  const { slug } = useParams<{ slug: string }>();
  const policy = LEGAL_POLICIES.find((p) => p.slug === slug) ?? LEGAL_POLICIES[0];

  return (
    <div className="bg-ivory">
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            {policy.badge}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            {policy.title}
          </h1>
          <p className="text-base text-ink/80 leading-relaxed">{policy.summary}</p>
        </div>
      </section>

      <section className="py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-3xl bg-white/85 border border-sage-soft/45 p-7 sm:p-10 shadow-soft space-y-6">
          {policy.sections.map((section) => (
            <div key={section.heading} className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-indigo-deep">
                {section.heading}
              </h2>
              <p className="text-sm sm:text-base text-ink/80 leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {LEGAL_POLICIES.map((item) => (
            <Link
              key={item.slug}
              to={`/legal/${item.slug}`}
              className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
                item.slug === policy.slug
                  ? 'bg-indigo-deep text-ivory border-indigo-deep'
                  : 'bg-white/80 text-indigo-deep border-sage-soft/45 hover:border-terracotta'
              }`}
            >
              {item.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
