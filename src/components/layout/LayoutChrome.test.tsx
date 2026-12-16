import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MotionProvider } from '../../context/MotionContext';
import { Header } from './Header';
import { Footer } from './Footer';

describe('Layout Chrome (Header & Footer)', () => {
  it('renders Header with SAMATVA YOGA, sitemap links, Book a Session CTA, and motion toggle', () => {
    render(
      <MemoryRouter>
        <MotionProvider>
          <Header />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('SAMATVA YOGA')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /book a session/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /about samatva/i })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: /yoga programmes/i })).toHaveAttribute('href', '/programmes');

    const motionBtns = screen.getAllByRole('button', { name: /pause motion/i });
    fireEvent.click(motionBtns[0]);
    expect(screen.getAllByRole('button', { name: /resume motion/i }).length).toBeGreaterThanOrEqual(1);

    const aboutTrigger = screen.getByRole('button', { name: /^about$/i });
    expect(aboutTrigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(aboutTrigger);
    expect(aboutTrigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(aboutTrigger, { key: 'Escape' });
    expect(aboutTrigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders Footer with all 5 required legal routes and excludes deprecated tagline', () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute('href', '/legal/privacy');
    expect(screen.getByRole('link', { name: /terms/i })).toHaveAttribute('href', '/legal/terms');
    expect(screen.getByRole('link', { name: /cancellation & refund/i })).toHaveAttribute(
      'href',
      '/legal/cancellation-refund'
    );
    expect(screen.getByRole('link', { name: /health disclaimer/i })).toHaveAttribute(
      'href',
      '/legal/health-disclaimer'
    );
    expect(screen.getByRole('link', { name: /health consent/i })).toHaveAttribute(
      'href',
      '/legal/health-consent'
    );
    expect(container.textContent).not.toContain('Bring Balance Into Life');
  });
});
