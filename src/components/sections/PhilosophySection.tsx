import { useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { BRAND, MEDIA_ASSETS } from '../../data/samatvaData';
import { SamatvaTriad3D, type TriadNode } from '../three/SamatvaTriad3D';
import { TiltCard3D } from '../three/TiltCard3D';
import { CinematicMediaBackdrop } from '../cinematic/CinematicMediaBackdrop';
import {
  FloatingTypography,
  MaskedMediaReveal,
  ScrollDepthReveal,
  StaggeredTextReveal,
} from '../cinematic/CinematicPrimitives';

export function PhilosophySection() {
  const [activeNode, setActiveNode] = useState<TriadNode>('equanimity');
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-16 lg:py-24 bg-ivory border-b border-sage-soft/25"
    >
      <CinematicMediaBackdrop
        targetRef={sectionRef}
        imageSrc={MEDIA_ASSETS.gallery[1].src}
        imageAlt={MEDIA_ASSETS.gallery[1].alt}
        tone="ivory"
        zoomDirection="out"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <MaskedMediaReveal className="lg:col-span-5">
            <TiltCard3D className="rounded-3xl bg-indigo-deep text-ivory p-8 sm:p-10 shadow-soft space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-terracotta font-semibold">
                THE SHLOKA · MEANING OF SAMATVA
              </p>
              <FloatingTypography amplitude={4} duration={9}>
                <p className="font-devanagari text-3xl sm:text-4xl text-terracotta leading-snug">
                  {BRAND.shloka}
                </p>
              </FloatingTypography>
              <blockquote className="font-serif text-2xl sm:text-3xl italic text-ivory/95">
                “{BRAND.shlokaMeaning}”
              </blockquote>
              <p className="text-xs text-ivory/70 tracking-wide">{BRAND.shlokaSource}</p>
              <div className="pt-4 border-t border-white/15">
                <p className="text-xs uppercase tracking-[0.18em] text-sage-soft font-semibold">
                  Core Idea
                </p>
                <p className="mt-2 text-sm sm:text-base text-ivory/85 leading-relaxed">
                  {BRAND.coreIdea}
                </p>
              </div>
            </TiltCard3D>
          </MaskedMediaReveal>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
                Samatva Means Balance
              </p>
              <StaggeredTextReveal inView>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-indigo-deep mt-1">
                  {BRAND.triadSummary}
                </h2>
              </StaggeredTextReveal>
              <p className="text-sm text-ink/75 mt-2">
                Select any sphere in the 3D triad below to explore how Samatva connects practice and daily living.
              </p>
            </div>

            <ScrollDepthReveal>
              <SamatvaTriad3D activeNode={activeNode} onSelectNode={setActiveNode} />
            </ScrollDepthReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ScrollDepthReveal delay={0.05}>
                <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-sage-soft/35 p-5 shadow-sm h-full">
                  <p className="text-xs uppercase tracking-[0.18em] text-indigo-deep font-semibold mb-3">
                    Our Voice
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {BRAND.voiceTraits.map((trait) => (
                      <span
                        key={trait}
                        className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft/20 px-3 py-1 text-xs font-medium text-indigo-deep"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-terracotta" />
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>
              </ScrollDepthReveal>

              <ScrollDepthReveal delay={0.12}>
                <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-terracotta/25 p-5 shadow-sm h-full">
                  <p className="text-xs uppercase tracking-[0.18em] text-terracotta font-semibold mb-3">
                    What We Avoid
                  </p>
                  <ul className="space-y-2 text-xs text-ink/80">
                    {BRAND.avoidList.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <XCircle className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollDepthReveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
