import { AlertCircle, ShieldCheck } from 'lucide-react';
import { INTEGRATIVE_SCOPE } from '../../data/samatvaData';

const STATUS_STYLE: Record<string, string> = {
  'Offered Education': 'bg-sage-soft/30 text-indigo-deep border-sage-soft/60',
  'Supervised Practice': 'bg-ivory text-indigo-deep border-sage-soft/50',
  'Verification Pending': 'bg-terracotta/15 text-terracotta border-terracotta/40',
  'Academic Exposure': 'bg-indigo-deep/10 text-indigo-deep border-indigo-deep/25',
};

export function IntegrativeWellnessSection() {
  return (
    <section className="py-16 lg:py-24 bg-ivory border-b border-sage-soft/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Pillar Three · Honest About Scope
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-indigo-deep">
            Integrative Wellness & Traditional Self-Care
          </h2>
          <p className="text-sm sm:text-base text-ink/80">
            Samatva shares traditional Indian wellness education transparently—always distinguishing live educational guidance from academic exposure and pending certifications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {INTEGRATIVE_SCOPE.map((item) => (
            <div
              key={item.topic}
              className="rounded-2xl bg-white/85 border border-sage-soft/40 p-5 flex flex-col justify-between gap-4 shadow-sm"
            >
              <div className="space-y-2.5">
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    STATUS_STYLE[item.status] ?? ''
                  }`}
                >
                  {item.status}
                </span>
                <h3 className="font-serif text-xl font-semibold text-indigo-deep">
                  {item.topic}
                </h3>
                <p className="text-xs text-ink/75 leading-relaxed">{item.detail}</p>
              </div>

              <p className="text-[11px] font-medium text-ink/60 pt-2 border-t border-sage-soft/25">
                {item.isServiceOffered
                  ? 'Included as lifestyle education'
                  : 'Not offered as a clinical service'}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-indigo-deep text-ivory p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-ivory/90">
              Never claim to diagnose, cure, or treat medical conditions.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-ivory/90">
              Acupuncture and Panchakarma appear strictly as academic exposure, not services.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-ivory/90">
              Pranic Healing is never displayed as “Certified” until formal verification arrives.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
