import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TimezoneSchedule } from './TimezoneSchedule';
import { GroupBookingFlow } from './GroupBookingFlow';
import { PersonalIntakeFlow } from './PersonalIntakeFlow';

describe('Interactive Schedule & Two Booking Journeys', () => {
  it('renders IST morning slots and updates local time when switching to America/New_York', () => {
    render(<TimezoneSchedule />);

    expect(screen.getByText(/4:00 AM – 5:00 AM IST/i)).toBeInTheDocument();
    expect(screen.getByText(/Evening: To Be Announced/i)).toBeInTheDocument();

    const select = screen.getByLabelText(/your local time zone/i);
    fireEvent.change(select, { target: { value: 'America/New_York' } });

    expect(screen.getAllByText(/\(-1 day\)/i).length).toBeGreaterThanOrEqual(1);
  });

  it('routes condition-specific Group registrations to Personal Suitability Enquiry', () => {
    const onSwitchToPersonal = vi.fn();
    render(
      <MemoryRouter>
        <GroupBookingFlow onSwitchToPersonal={onSwitchToPersonal} />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Aarav Mehta' } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.click(screen.getByLabelText(/yes, i have a health condition/i));
    fireEvent.click(screen.getByLabelText(/health consent/i));
    fireEvent.click(screen.getByRole('button', { name: /continue to payment/i }));

    expect(
      screen.getByText(/individual suitability review before enrolment/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /switch to personal suitability/i }));
    expect(onSwitchToPersonal).toHaveBeenCalled();
  });

  it('keeps Group booking locked until online payment verification completes', () => {
    render(
      <MemoryRouter>
        <GroupBookingFlow />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Meera Nair' } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'meera@example.com' },
    });
    fireEvent.click(screen.getByLabelText(/health consent/i));
    fireEvent.click(screen.getByRole('button', { name: /continue to payment/i }));

    expect(screen.queryByText(/SMTV-/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /verify & complete preview payment/i }));
    expect(screen.getByText(/SMTV-/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Google Meet/i).length).toBeGreaterThanOrEqual(1);
  });

  it('submits PersonalIntakeFlow and shows Suitability Review Pending', () => {
    render(
      <MemoryRouter>
        <PersonalIntakeFlow />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Riya Sharma' } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'riya@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/goals & health context/i), {
      target: { value: 'Lower back stiffness and steady morning breathwork' },
    });
    fireEvent.click(screen.getByLabelText(/health consent/i));
    fireEvent.click(screen.getByRole('button', { name: /submit suitability intake/i }));

    expect(screen.getByText(/Suitability Review Pending/i)).toBeInTheDocument();
  });

  it('includes unlisted detected visitor timezone option in Group and Personal dropdowns', () => {
    const origDateTimeFormat = Intl.DateTimeFormat;
    const spy = vi.spyOn(Intl, 'DateTimeFormat').mockImplementation((...args) => {
      const instance = new origDateTimeFormat(...args);
      return {
        ...instance,
        format: instance.format.bind(instance),
        formatToParts: instance.formatToParts.bind(instance),
        resolvedOptions: () => ({ ...instance.resolvedOptions(), timeZone: 'America/Chicago' }),
      } as Intl.DateTimeFormat;
    });

    render(
      <MemoryRouter>
        <GroupBookingFlow />
        <PersonalIntakeFlow />
      </MemoryRouter>
    );

    const detectedOptions = screen.getAllByRole('option', {
      name: /Detected \(America\/Chicago\)/i,
    });
    expect(detectedOptions).toHaveLength(2);
    spy.mockRestore();
  });
});
