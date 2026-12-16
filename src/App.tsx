import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionProvider } from './context/MotionContext';
import { PageShell } from './components/layout/PageShell';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { InstructorPage } from './pages/InstructorPage';
import { ProgrammesPage } from './pages/ProgrammesPage';
import { SattvicLivingPage } from './pages/SattvicLivingPage';
import { IntegrativeWellnessPage } from './pages/IntegrativeWellnessPage';
import { SchedulePricingPage } from './pages/SchedulePricingPage';
import { WorkshopsPage } from './pages/WorkshopsPage';
import { KnowledgeCentrePage } from './pages/KnowledgeCentrePage';
import { BookPage } from './pages/BookPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';

export function AppRoutes() {
  return (
    <PageShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/instructor" element={<InstructorPage />} />
        <Route path="/programmes" element={<ProgrammesPage />} />
        <Route path="/sattvic-living" element={<SattvicLivingPage />} />
        <Route path="/integrative-wellness" element={<IntegrativeWellnessPage />} />
        <Route path="/schedule-pricing" element={<SchedulePricingPage />} />
        <Route path="/workshops" element={<WorkshopsPage />} />
        <Route path="/knowledge-centre" element={<KnowledgeCentrePage />} />
        <Route path="/book" element={<BookPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/legal/:slug" element={<LegalPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PageShell>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppRoutes />
      </BrowserRouter>
    </MotionProvider>
  );
}
