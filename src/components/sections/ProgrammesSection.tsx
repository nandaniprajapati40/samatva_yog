import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, ShieldAlert, User, Users } from 'lucide-react';
import { MEDIA_ASSETS, PROGRAMMES, SESSION_ELEMENTS, WHO_JOINS } from '../../data/samatvaData';
import { TiltCard3D } from '../three/TiltCard3D';
import { SpatialVideoCard } from '../three/SpatialVideoCard';
import { PracticeGallery3D } from '../three/PracticeGallery3D';
import { CinematicMediaBackdrop } from '../cinematic/CinematicMediaBackdrop';
import { HorizontalScrollGallery } from '../cinematic/HorizontalScrollGallery';
import {
  MagneticElement,
  ScrollDepthReveal,
  StaggeredTextReveal,
} from '../cinematic/CinematicPrimitives';

export function ProgrammesSection({ showFullGallery = true }: { showFullGallery?: boolean }) {
  const videoCinemaRef = useRef<HTMLDivElement>(null);
  const [activeVideoId, setActiveVideoId] = useState<string>(MEDIA_ASSETS.videos[0].id);

  const activeVideo =
    MEDIA_ASSETS.videos.find((v) => v.id === activeVideoId) ?? MEDIA_ASSETS.videos[0];

  return (
    <section className="py-16 lg:py-24 bg-ivory border-b border-sage-soft/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
              Online From Anywhere · India + International
            </p>
            <StaggeredTextReveal inView>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-indigo-deep">
                Yoga Programmes & Practice Pathways
              </h2>
            </StaggeredTextReveal>
            <p className="text-sm sm:text-base text-ink/80">
              Live one-to-one and group classes designed for beginners, regular practitioners, breathwork seekers, and careful suitability enquiries.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {WHO_JOINS.map((label) => (
              <span
                key={label}
                className="rounded-full bg-sage-soft/20 border border-sage-soft/40 px-3.5 py-1 text-xs font-medium text-indigo-deep"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROGRAMMES.map((programme, idx) => (
            <ScrollDepthReveal key={programme.id} delay={idx * 0.05}>
              <TiltCard3D className="rounded-3xl bg-white/85 border border-sage-soft/40 p-7 shadow-soft flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta">
                      {programme.mode === 'personal' ? (
                        <User className="w-3.5 h-3.5" />
                      ) : programme.mode === 'enquiry' ? (
                        <ShieldAlert className="w-3.5 h-3.5" />
                      ) : (
                        <Users className="w-3.5 h-3.5" />
                      )}
                      {programme.subtitle}
                    </span>
                    <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-medium text-indigo-deep border border-sage-soft/40">
                      {programme.badge}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl font-semibold text-indigo-deep">
                    {programme.title}
                  </h3>
                  <p className="text-sm text-ink/80 leading-relaxed">{programme.description}</p>
                </div>

                <div className="pt-6 mt-4 border-t border-sage-soft/25 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-ink/65">{programme.audience}</span>
                  <MagneticElement strength={6}>
                    <Link
                      to={
                        programme.mode === 'group'
                          ? `/book?mode=group&level=${programme.id}`
                          : '/book?mode=personal'
                      }
                      className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:text-indigo-deep transition"
                    >
                      <span>{programme.mode === 'group' ? 'Join Batch' : 'Enquire'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </MagneticElement>
                </div>
              </TiltCard3D>
            </ScrollDepthReveal>
          ))}
        </div>

        <div className="rounded-3xl bg-indigo-deep text-ivory p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
              What a Session May Include
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {SESSION_ELEMENTS.map((el) => (
                <span
                  key={el}
                  className="rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-medium text-ivory"
                >
                  {el}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-ivory/80 bg-white/10 rounded-2xl px-4 py-3">
            <Globe2 className="w-4 h-4 text-terracotta shrink-0" />
            <span>
              Condition-specific enquiries always go through an individual suitability review first. Exact batch lengths, capacities & fees remain editable TBC drafts.
            </span>
          </div>
        </div>

        {/* Cinematic Slow-Motion Video Cinema Stage */}
        <div
          ref={videoCinemaRef}
          className="relative overflow-hidden rounded-[2rem] bg-[#191C2E] text-ivory p-6 sm:p-10 shadow-2xl border border-white/15 space-y-8"
        >
          <CinematicMediaBackdrop
            targetRef={videoCinemaRef}
            videoSrc={activeVideo.src}
            tone="dark"
            zoomDirection="in"
            playbackRate={0.62}
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 drop-shadow-[0_2px_10px_rgba(25,28,46,0.75)]">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
                Authentic Practice Flows · 0.62× Slow-Motion Ambient Backdrop
              </p>
              <StaggeredTextReveal inView>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-ivory mt-1">
                  Guided Movement, Breath & Stillness on the Mat
                </h3>
              </StaggeredTextReveal>
            </div>
            <p className="text-xs text-ivory/75">
              Select any flow below to watch or preview in the backdrop
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MEDIA_ASSETS.videos.map((video) => (
              <SpatialVideoCard
                key={video.id}
                src={video.src}
                title={video.title}
                posture={video.posture}
                focus={video.focus}
                durationHint={video.durationHint}
                isActive={video.id === activeVideoId}
                onFocus={() => setActiveVideoId(video.id)}
              />
            ))}
          </div>
        </div>

        {showFullGallery && (
          <div className="space-y-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
                Explore in 3D
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-indigo-deep mt-1">
                A spatial practice gallery
              </h3>
            </div>
            <PracticeGallery3D />
          </div>
        )}

        {showFullGallery && (
          <div className="pt-4">
            <HorizontalScrollGallery />
          </div>
        )}
      </div>
    </section>
  );
}
