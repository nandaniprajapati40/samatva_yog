import { useState } from 'react';
import { Calendar, CheckCircle2 } from 'lucide-react';

export function WorkshopsPage() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
  };

  return (
    <div className="bg-ivory">
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Seasonal Offerings (If Offered)
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            Workshops & Events
          </h1>
          <p className="text-base text-ink/80 max-w-2xl">
            Focused themed intensives on Pranayama, Dinacharya, and mindful rest are announced only once dates are confirmed by the founder.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white/85 border border-sage-soft/45 p-8 sm:p-10 shadow-soft space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-terracotta/15 text-terracotta flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-indigo-deep">
                No Live Workshops Scheduled Yet — Join Waitlist
              </h2>
              <p className="text-sm text-ink/80">
                Leave your email to be notified when Mahak opens upcoming seasonal online workshops.
              </p>
            </div>
          </div>

          {!joined ? (
            <form onSubmit={handleJoin} className="flex flex-col sm:flex-row gap-3 max-w-lg">
              <input
                type="email"
                required
                aria-label="Workshop waitlist email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-full border border-sage-soft/60 bg-ivory/70 px-4 py-3 text-sm text-indigo-deep"
              />
              <button
                type="submit"
                className="rounded-full bg-indigo-deep px-6 py-3 text-sm font-semibold text-ivory hover:bg-terracotta transition"
              >
                Notify Me
              </button>
            </form>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-sage-soft/20 px-4 py-3 text-sm font-medium text-indigo-deep">
              <CheckCircle2 className="w-4 h-4 text-terracotta" />
              <span>Waitlist preview noted for {email}.</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
