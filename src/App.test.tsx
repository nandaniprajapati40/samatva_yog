import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { MotionProvider } from './context/MotionContext';

const ROUTE_CASES: Array<{ path: string; heading: RegExp }> = [
  { path: '/', heading: /Beyond the Mat — A Journey Towards Inner Balance/i },
  { path: '/about', heading: /About Samatva Yoga/i },
  { path: '/instructor', heading: /Mahak Chaudhary/i },
  { path: '/programmes', heading: /Yoga Programmes/i },
  { path: '/sattvic-living', heading: /Sattvic Living, Beyond the Mat/i },
  { path: '/integrative-wellness', heading: /Integrative Wellness & Traditional Self-Care/i },
  { path: '/schedule-pricing', heading: /Schedule & Pricing/i },
  { path: '/workshops', heading: /Workshops & Events/i },
  { path: '/knowledge-centre', heading: /Knowledge Centre/i },
  { path: '/book', heading: /Book a Session/i },
  { path: '/contact', heading: /Contact Samatva Yoga/i },
  { path: '/legal/privacy', heading: /Privacy Policy/i },
  { path: '/legal/terms', heading: /Terms of Use/i },
  { path: '/legal/cancellation-refund', heading: /Cancellation & Refund Policy/i },
  { path: '/legal/health-disclaimer', heading: /Health Disclaimer/i },
  { path: '/legal/health-consent', heading: /Health Consent & Screening/i },
];

describe('Application Sitemap & Legal Routes', () => {
  it.each(ROUTE_CASES)('renders $path with expected H1 heading', ({ path, heading }) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <MotionProvider initialPaused>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const h1 = screen.getByRole('heading', { level: 1, name: heading });
    expect(h1).toBeInTheDocument();
  });

  it('resets BookPage back to Group mode when navigating from /book?mode=personal to /book', () => {
    render(
      <MemoryRouter initialEntries={['/book?mode=personal']}>
        <MotionProvider initialPaused>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Journey 2 · Personal Sessions/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /^Book a Session$/i })[0]);
    expect(screen.getByText(/Journey 1 · Group Classes/i)).toBeInTheDocument();
  });

  it('preselects group level from ?level= and transfers name, email, timezone & conditionNote on switch', () => {
    render(
      <MemoryRouter initialEntries={['/book?mode=group&level=group-advanced']}>
        <MotionProvider initialPaused>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/1\. choose level/i)).toHaveValue('group-advanced');

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Kiran Rao' } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'kiran@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/your time zone/i), {
      target: { value: 'Europe/London' },
    });
    fireEvent.click(screen.getByLabelText(/yes, i have a health condition/i));
    fireEvent.change(screen.getByLabelText(/brief note to carry into/i), {
      target: { value: 'Mild shoulder recovery' },
    });
    fireEvent.click(screen.getByLabelText(/health consent/i));
    fireEvent.click(screen.getByRole('button', { name: /continue to payment/i }));
    fireEvent.click(screen.getByRole('button', { name: /switch to personal suitability/i }));

    expect(screen.getByLabelText(/full name/i)).toHaveValue('Kiran Rao');
    expect(screen.getByLabelText(/email address/i)).toHaveValue('kiran@example.com');
    expect(screen.getByLabelText(/your time zone/i)).toHaveValue('Europe/London');
    expect(screen.getByLabelText(/goals & health context/i)).toHaveValue('Mild shoulder recovery');
  });

  it('filters KnowledgeCentrePage topics and handles Workshops & Contact forms', () => {
    render(
      <MemoryRouter initialEntries={['/knowledge-centre']}>
        <MotionProvider initialPaused>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Daily Routine' }));
    expect(
      screen.getByText(/Preparing Your Space for a 5 AM Online Google Meet Class/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Sattvic Living Without Rigid Rules/i)
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /Workshops \/ Events/i })[0]);
    fireEvent.change(screen.getByLabelText(/workshop waitlist email/i), {
      target: { value: 'waitlist@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /notify me/i }));
    expect(screen.getByText(/Waitlist preview noted for waitlist@example.com/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('link', { name: /Contact/i })[0]);
    fireEvent.change(screen.getByLabelText(/your name/i), { target: { value: 'Ananya' } });
    fireEvent.change(screen.getByLabelText(/your email/i), {
      target: { value: 'ananya@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/your message/i), {
      target: { value: 'Morning timing question' },
    });
    fireEvent.click(screen.getByRole('button', { name: /send preview message/i }));
    expect(screen.getByText(/Enquiry Noted \(Preview\)/i)).toBeInTheDocument();
  });
});
