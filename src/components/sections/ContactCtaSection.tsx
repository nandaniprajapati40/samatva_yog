import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { BRAND, MEDIA_ASSETS } from '../../data/samatvaData';
import { CinematicMediaBackdrop } from '../cinematic/CinematicMediaBackdrop';
import {
  MagneticElement,
  MaskedMediaReveal,
  StaggeredTextReveal,
} from '../cinematic/CinematicPrimitives';

export function ContactCtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleQuickEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <section ref={sectionRef} className="relative overflow-hidden py-16 lg:py-24 bg-[#1B1F32]">
      <CinematicMediaBackdrop
        targetRef={sectionRef}
        videoSrc={MEDIA_ASSETS.videos[2].src}
        tone="dark"
        zoomDirection="out"
        playbackRate={0.6}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <MaskedMediaReveal>
          <div className="rounded-[2rem] bg-indigo-deep/30 border border-white/15 text-ivory p-8 sm:p-12 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5 rounded-2xl bg-[#191C2E]/45 p-5 sm:p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
                Begin With Balance
              </p>
              <StaggeredTextReveal inView>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-ivory leading-tight">
                  Yoga is the starting point. Balanced living is the direction.
                </h2>
              </StaggeredTextReveal>
              <p className="text-sm sm:text-base text-ivory/80 leading-relaxed">
                Ready to explore morning online batches in your local time zone or request a personal suitability conversation with Mahak?
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <MagneticElement>
                  <Link
                    to="/book"
                    className="inline-flex items-center gap-2 rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold text-ivory hover:bg-terracotta/90 transition"
                  >
                    <span>Book a Session</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </MagneticElement>
                <MagneticElement>
                  <Link
                    to="/schedule-pricing"
                    className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-ivory hover:bg-white/10 transition"
                  >
                    Check Schedule & Local Time
                  </Link>
                </MagneticElement>
              </div>

              <p className="text-xs text-ivory/65 pt-2 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-terracotta" />
                <span>{BRAND.contactPlaceholder.email} (placeholder pending launch)</span>
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-ivory text-ink p-6 sm:p-8 shadow-soft">
                {!sent ? (
                  <form onSubmit={handleQuickEnquiry} className="space-y-4">
                    <h3 className="font-serif text-2xl font-semibold text-indigo-deep">
                      Quick Contact Enquiry
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        aria-label="Your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="rounded-xl border border-sage-soft/55 bg-white px-3.5 py-2.5 text-sm text-indigo-deep"
                      />
                      <input
                        type="email"
                        required
                        aria-label="Your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="rounded-xl border border-sage-soft/55 bg-white px-3.5 py-2.5 text-sm text-indigo-deep"
                      />
                    </div>
                    <textarea
                      rows={3}
                      required
                      aria-label="Your message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Questions about group timings, beginner pace, or personal suitability..."
                      className="w-full rounded-xl border border-sage-soft/55 bg-white px-3.5 py-2.5 text-sm text-indigo-deep"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-full bg-indigo-deep py-3 text-sm font-semibold text-ivory hover:bg-indigo-deep/90 transition"
                    >
                      Send Preview Message
                    </button>
                  </form>
                ) : (
                  <div className="py-6 text-center space-y-3">
                    <CheckCircle2 className="w-8 h-8 text-terracotta mx-auto" />
                    <h3 className="font-serif text-2xl font-semibold text-indigo-deep">
                      Enquiry Noted (Preview)
                    </h3>
                    <p className="text-xs sm:text-sm text-ink/80">
                      Thank you, {name}. Once founder email integration is connected before launch, messages route directly to Mahak.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="text-xs font-semibold text-terracotta underline"
                    >
                      Send another note
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </MaskedMediaReveal>
      </div>
    </section>
  );
}
