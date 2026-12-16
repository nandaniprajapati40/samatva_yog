import { CheckCircle2 } from 'lucide-react';
import { INSTRUCTOR, MEDIA_ASSETS } from '../data/samatvaData';
import { Link } from 'react-router-dom';
import { PortraitFrame3D } from '../components/three/PortraitFrame3D';

export function InstructorPage() {
  return (
    <div className="bg-ivory">
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4">
            <PortraitFrame3D
              src={MEDIA_ASSETS.founderPortrait.src}
              alt={MEDIA_ASSETS.founderPortrait.alt}
              maxWidthClass="max-w-xs"
            />
          </div>
          <div className="lg:col-span-8 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
              Founder & Yoga Instructor
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
              {INSTRUCTOR.name}
            </h1>
            <p className="text-base text-ink/85 leading-relaxed max-w-2xl">{INSTRUCTOR.bio}</p>
            <div className="rounded-2xl bg-white/85 border border-sage-soft/45 p-5 inline-block">
              <p className="font-serif text-xl font-semibold text-indigo-deep">
                {INSTRUCTOR.degree}
              </p>
              <p className="text-xs sm:text-sm text-ink/75 mt-1">
                {INSTRUCTOR.institution} ·{' '}
                <span className="text-terracotta font-semibold">{INSTRUCTOR.degreeStatus}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-3xl bg-white/85 border border-sage-soft/40 p-8 shadow-soft space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-indigo-deep">Teaching Approach</h2>
          <ul className="space-y-3 text-sm text-ink/85">
            {INSTRUCTOR.teachingApproach.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="pt-4">
            <Link
              to="/book?mode=personal"
              className="inline-flex items-center rounded-full bg-terracotta px-6 py-3 text-xs font-semibold text-ivory hover:bg-terracotta/90 transition"
            >
              Request a 1-to-1 Suitability Review
            </Link>
          </div>
        </div>

        <div className="rounded-3xl bg-indigo-deep text-ivory p-8 shadow-soft space-y-4">
          <h2 className="font-serif text-3xl font-semibold text-ivory">
            Academic Training & Scope Transparency
          </h2>
          <p className="text-xs text-ivory/75">
            Topics below appear in the Samatva brochure. Academic exposure areas are never misrepresented as active clinical services.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {INSTRUCTOR.academicTraining.map((item) => (
              <div key={item.label} className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
                <p className="text-sm font-semibold text-ivory">{item.label}</p>
                <p className="text-xs text-terracotta mt-0.5">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
