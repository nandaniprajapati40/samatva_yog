import { HeroSection } from '../components/sections/HeroSection';
import { PhilosophySection } from '../components/sections/PhilosophySection';
import { ThreePillarsSection } from '../components/sections/ThreePillarsSection';
import { ProgrammesSection } from '../components/sections/ProgrammesSection';
import { SattvicLivingSection } from '../components/sections/SattvicLivingSection';
import { IntegrativeWellnessSection } from '../components/sections/IntegrativeWellnessSection';
import { InstructorSection } from '../components/sections/InstructorSection';
import { HowToBeginSection } from '../components/sections/HowToBeginSection';
import { KnowledgeTestimonialsSection } from '../components/sections/KnowledgeTestimonialsSection';
import { ContactCtaSection } from '../components/sections/ContactCtaSection';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <PhilosophySection />
      <ThreePillarsSection />
      <ProgrammesSection />
      <SattvicLivingSection />
      <IntegrativeWellnessSection />
      <InstructorSection />
      <HowToBeginSection />
      <KnowledgeTestimonialsSection />
      <ContactCtaSection />
    </>
  );
}
