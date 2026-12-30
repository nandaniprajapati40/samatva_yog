import { useId, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';

type ScheduleFilter = 'all' | 'morning' | 'personal' | 'group' | 'breath';
type BillingCycle = 'monthly' | 'annual';

interface ScheduleRow {
  id: string;
  time: string;
  title: string;
  category: Exclude<ScheduleFilter, 'all'>[];
  formatLabel: string;
  statusNote: string;
}

const SCHEDULE_FILTERS: Array<{ id: ScheduleFilter; label: string }> = [
  { id: 'all', label: 'All sessions' },
  { id: 'morning', label: 'Morning' },
  { id: 'group', label: 'Group' },
  { id: 'personal', label: 'Personal' },
  { id: 'breath', label: 'Pranayama & Meditation' },
];

const SCHEDULE_ROWS: ScheduleRow[] = [
  {
    id: 'morning-4',
    time: '04:00 – 05:00 AM IST',
    title: 'Group Morning Practice',
    category: ['morning', 'group'],
    formatLabel: 'Group · Online',
    statusNote: 'Placeholder — TBC (confirm days, level, length & availability)',
  },
  {
    id: 'morning-5',
    time: '05:00 – 06:00 AM IST',
    title: 'Group Morning Practice',
    category: ['morning', 'group'],
    formatLabel: 'Group · Online',
    statusNote: 'Placeholder — TBC (confirm days, level, length & availability)',
  },
  {
    id: 'morning-6',
    time: '06:00 – 07:00 AM IST',
    title: 'Group Morning Practice',
    category: ['morning', 'group'],
    formatLabel: 'Group · Online',
    statusNote: 'Placeholder — TBC (confirm days, level, length & availability)',
  },
  {
    id: 'evening-tba',
    time: 'Evening slot — TBA',
    title: 'Evening Group Practice',
    category: ['group'],
    formatLabel: 'Group · Online',
    statusNote: 'Placeholder — TBC (schedule not yet confirmed)',
  },
  {
    id: 'personal-1to1',
    time: 'By appointment',
    title: 'Personal Yoga (One-to-One)',
    category: ['personal'],
    formatLabel: 'Personal · Online',
    statusNote: 'Placeholder — TBC (individual suitability review before enrolment)',
  },
  {
    id: 'pranayama-meditation',
    time: 'To be scheduled',
    title: 'Pranayama & Meditation',
    category: ['breath'],
    formatLabel: 'Breath & stillness · Online',
    statusNote: 'Placeholder — TBC (confirm days, length & time)',
  },
];

interface PricingRow {
  id: string;
  name: string;
  description: string;
  monthly: string;
  annual: string;
  notes: string;
}

const PRICING_ROWS: PricingRow[] = [
  {
    id: 'personal-yoga',
    name: 'Personal Yoga (One-to-One)',
    description:
      'Planned individually around your current level, goals, and limits after a suitability review.',
    monthly: '[Monthly price placeholder — TBC]',
    annual: '[Annual price placeholder — TBC]',
    notes: 'Exact session count, duration, currency, and inclusions TBC.',
  },
  {
    id: 'group-classes',
    name: 'Group Practice',
    description:
      'Live online group practice across beginner, regular, and advanced tracks once finalized.',
    monthly: '[Monthly price placeholder — TBC]',
    annual: '[Annual price placeholder — TBC]',
    notes: 'Batch frequency, capacity, trial class, and currency TBC.',
  },
  {
    id: 'pranayama-session',
    name: 'Pranayama & Meditation',
    description: 'Guided breath and stillness sessions offered alongside or separately from asana.',
    monthly: '[Monthly price placeholder — TBC]',
    annual: '[Annual price placeholder — TBC]',
    notes: 'Session format, schedule, and fee inclusions TBC.',
  },
];

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-four-steps',
    question: 'Why does each pose break into four steps?',
    answer:
      'Showing entry, setup, transition, and hold separately makes it easier to understand why each cue matters before reaching the full shape. Every step lists its purpose (Why), action (What to do), breath cue, and alignment check.',
  },
  {
    id: 'faq-controls',
    question: 'How do I step through the pose photographs?',
    answer:
      'Click any numbered step to lock that photograph and text together, or use the Left, Right, Up, and Down arrow keys when a step is focused. Use the Pause button in the header to stop automatic cycling; the site also respects your device reduced-motion setting.',
  },
  {
    id: 'faq-equipment',
    question: 'What do I need to join an online session?',
    answer:
      'A phone, tablet, or computer with reliable internet, a quiet space, a yoga mat, and water. Exact meeting-link and joining instructions will be shared once booking details are confirmed.',
  },
  {
    id: 'faq-schedule-pricing',
    question: 'Are the schedule slots and fees final?',
    answer:
      'No. All timings, monthly and annual pricing entries, currency, batch sizes, and trial rules are currently placeholders awaiting confirmation before launch.',
  },
  {
    id: 'faq-health',
    question: 'Is this guidance a substitute for medical care?',
    answer:
      'No. Yoga guidance and information on this site do not replace medical diagnosis or treatment. If you are enquiring with a specific health condition, an individual suitability review is required before joining a class.',
  },
  {
    id: 'faq-policies',
    question: 'Where are the cancellation, refund, and privacy policies?',
    answer:
      '[Placeholder — Privacy Policy, Terms, Cancellation & Refund rules, Health Disclaimer, and Health Consent wording will be added before launch.]',
  },
];

function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="max-w-xl">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-samatva-muted">
        {eyebrow}
      </p>
      <div aria-hidden="true" className="mt-3 h-px w-12 bg-samatva-gold" />
      <h2
        id={id}
        className="mt-4 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.08] tracking-[-0.015em] text-samatva-ink"
      >
        {title}
      </h2>
      {intro && (
        <p className="mt-3 text-[0.95rem] leading-[1.7] text-samatva-muted">{intro}</p>
      )}
    </div>
  );
}

/**
 * Concise, calm editorial studio sections with plain-language explanations and
 * clearly marked placeholders for any unconfirmed details.
 */
export function StudioSections() {
  const [scheduleFilter, setScheduleFilter] = useState<ScheduleFilter>('all');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);
  const faqPrefix = useId();

  const filteredSchedule = useMemo(() => {
    if (scheduleFilter === 'all') return SCHEDULE_ROWS;
    return SCHEDULE_ROWS.filter((row) => row.category.includes(scheduleFilter));
  }, [scheduleFilter]);

  return (
    <>
      {/* About */}
      <section
        id="about"
        aria-labelledby="about-heading"
        className="w-full scroll-mt-20 border-t border-samatva-linen bg-samatva-surface"
      >
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:px-12 lg:py-24">
          <SectionHeading
            id="about-heading"
            eyebrow="About"
            title="Plain-language yoga guidance, rooted in equanimity."
            intro="Samatva means balance across body, breath, and everyday life — from the line समत्वं योग उच्यते."
          />

          <div className="space-y-6 text-[0.95rem] leading-[1.75] text-samatva-muted">
            <p>
              This website pairs real pose photographs with clear, step-by-step instructions. Each
              sequence explains why a preparation step comes before the final posture, what to do,
              how to breathe, and key alignment points — without exaggerated promises or filler.
            </p>

            <p>
              Yoga guidance shared here is educational and does not replace medical diagnosis or
              treatment. Condition-specific enquiries require an individual suitability review
              before enrolment.
            </p>

            <dl className="divide-y divide-samatva-linen border-y border-samatva-linen">
              <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] sm:gap-6">
                <dt className="font-serif text-xl font-medium text-samatva-ink">
                  Yoga &amp; Inner Balance
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-samatva-muted sm:mt-0">
                  Personal and group online practice — the primary focus of Samatva Yoga.
                </dd>
              </div>
              <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] sm:gap-6">
                <dt className="font-serif text-xl font-medium text-samatva-ink">
                  Sattvic Living
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-samatva-muted sm:mt-0">
                  Practical daily rhythm, rest, and mindful habits.{' '}
                  <span className="font-medium text-samatva-ink">
                    [Format &amp; details placeholder — TBC]
                  </span>
                </dd>
              </div>
              <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] sm:gap-6">
                <dt className="font-serif text-xl font-medium text-samatva-ink">
                  Traditional Self-Care
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-samatva-muted sm:mt-0">
                  Educational awareness only, within confirmed scope.{' '}
                  <span className="font-medium text-samatva-ink">
                    [Status placeholder — TBC]
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Class Schedule (filterable) */}
      <section
        id="schedule"
        aria-labelledby="schedule-heading"
        className="w-full scroll-mt-20 border-t border-samatva-linen bg-samatva-bg"
      >
        <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              id="schedule-heading"
              eyebrow="Schedule"
              title="Class Schedule"
              intro="Filter by session type below. Listed times are planning placeholders in IST and must be reconfirmed before publishing."
            />

            <div
              role="group"
              aria-label="Filter class schedule"
              className="flex flex-wrap gap-2"
            >
              {SCHEDULE_FILTERS.map((filter) => {
                const isSelected = scheduleFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setScheduleFilter(filter.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-samatva-burgundy bg-samatva-burgundy text-white'
                        : 'border-samatva-linen bg-samatva-bg text-samatva-ink hover:border-samatva-burgundy hover:text-samatva-burgundy'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 border-t border-samatva-gold/70">
            {filteredSchedule.length === 0 ? (
              <p className="border-b border-samatva-linen py-8 text-sm text-samatva-muted">
                No sessions match this filter.
              </p>
            ) : (
              <ul className="divide-y divide-samatva-linen border-b border-samatva-linen">
                {filteredSchedule.map((row) => (
                  <li
                    key={row.id}
                    className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[minmax(0,0.28fr)_minmax(0,0.34fr)_minmax(0,0.38fr)] sm:items-baseline sm:gap-6"
                  >
                    <p className="text-sm font-semibold tabular-nums text-samatva-burgundy">
                      {row.time}
                    </p>
                    <div>
                      <p className="font-serif text-xl font-medium text-samatva-ink">
                        {row.title}
                      </p>
                      <p className="text-xs text-samatva-muted">{row.formatLabel}</p>
                    </div>
                    <p className="text-sm text-samatva-muted">{row.statusNote}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="mt-5 text-xs leading-relaxed text-samatva-muted">
            Note: Days of the week, session length, batch capacity, local-time conversion, trial
            classes, and holiday rules are placeholders (TBC) until confirmed by the studio.
          </p>
        </div>
      </section>

      {/* Pricing (Monthly / Annual toggle with clearly marked placeholders) */}
      <section
        id="pricing"
        aria-labelledby="pricing-heading"
        className="w-full scroll-mt-20 border-t border-samatva-linen bg-samatva-surface"
      >
        <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              id="pricing-heading"
              eyebrow="Pricing"
              title="Fees & Plans"
              intro="No confirmed pricing has been supplied yet. Toggle between monthly and annual views below — all amounts are marked as placeholders."
            />

            <div
              role="group"
              aria-label="Billing cycle"
              className="inline-flex shrink-0 self-start rounded-full border border-samatva-linen bg-samatva-bg p-1 sm:self-end"
            >
              {(['monthly', 'annual'] as const).map((cycle) => {
                const isActive = billingCycle === cycle;
                return (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setBillingCycle(cycle)}
                    aria-pressed={isActive}
                    className={`inline-flex min-h-[44px] items-center rounded-full px-5 text-sm font-medium capitalize transition-colors ${
                      isActive
                        ? 'bg-samatva-burgundy text-white'
                        : 'text-samatva-ink hover:text-samatva-burgundy'
                    }`}
                  >
                    {cycle}
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="mt-10 divide-y divide-samatva-linen border-y border-samatva-linen">
            {PRICING_ROWS.map((plan) => (
              <li
                key={plan.id}
                className="grid grid-cols-1 gap-3 py-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] md:items-baseline md:gap-10"
              >
                <div>
                  <h3 className="font-serif text-2xl font-medium text-samatva-ink">
                    {plan.name}
                  </h3>
                  <p className="mt-1.5 max-w-[54ch] text-sm leading-relaxed text-samatva-muted">
                    {plan.description}
                  </p>
                  <p className="mt-1.5 text-xs text-samatva-muted">{plan.notes}</p>
                </div>

                <div className="md:text-right">
                  <p
                    data-testid={`price-${plan.id}`}
                    className="font-serif text-2xl font-medium text-samatva-burgundy"
                  >
                    {billingCycle === 'monthly' ? plan.monthly : plan.annual}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.06em] text-samatva-muted">
                    {billingCycle === 'monthly' ? 'Monthly billing (TBC)' : 'Annual billing (TBC)'}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-5 text-xs leading-relaxed text-samatva-muted">
            Placeholder notice: Currency, payment methods, refund/reschedule policy, and whether
            annual plans are offered must be confirmed before launch.
          </p>
        </div>
      </section>

      {/* About the Author */}
      <section
        id="author"
        aria-labelledby="author-heading"
        className="w-full scroll-mt-20 border-t border-samatva-linen bg-samatva-bg"
      >
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-start gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,0.36fr)_minmax(0,0.64fr)] lg:gap-16 lg:px-12 lg:py-24">
          <div className="mx-auto flex aspect-[4/5] w-full max-w-[260px] flex-col items-center justify-center border border-dashed border-samatva-gold/80 bg-samatva-surface px-6 text-center lg:mx-0">
            <p className="font-serif text-lg font-medium text-samatva-ink">
              Portrait placeholder
            </p>
            <p className="mt-2 text-xs leading-relaxed text-samatva-muted">
              Approved author photo to be supplied before launch.
            </p>
          </div>

          <div>
            <SectionHeading
              id="author-heading"
              eyebrow="Author"
              title="About the Author"
              intro="Mahak Chaudhary — Founder & Yoga Instructor (details below are placeholders pending founder confirmation)."
            />

            <dl className="mt-8 divide-y divide-samatva-linen border-y border-samatva-linen text-sm leading-[1.65]">
              <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-6">
                <dt className="font-semibold text-samatva-ink">Biography</dt>
                <dd className="mt-1 text-samatva-muted sm:mt-0">
                  [Placeholder — short biography to be provided by the author.]
                </dd>
              </div>
              <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-6">
                <dt className="font-semibold text-samatva-ink">Teaching approach</dt>
                <dd className="mt-1 text-samatva-muted sm:mt-0">
                  [Placeholder — teaching approach and session philosophy to be confirmed.]
                </dd>
              </div>
              <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-6">
                <dt className="font-semibold text-samatva-ink">Education &amp; credentials</dt>
                <dd className="mt-1 text-samatva-muted sm:mt-0">
                  [Placeholder — verified qualifications and completion status to be confirmed
                  before publishing; no unverified certifications are claimed here.]
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* FAQ (expandable) */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="w-full scroll-mt-20 border-t border-samatva-linen bg-samatva-surface"
      >
        <div className="mx-auto w-full max-w-[920px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <SectionHeading
            id="faq-heading"
            eyebrow="FAQ"
            title="Frequently Asked Questions"
          />

          <ul className="mt-10 divide-y divide-samatva-linen border-y border-samatva-linen">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              const panelId = `${faqPrefix}-${item.id}`;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqId((prev) => (prev === item.id ? null : item.id))}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-samatva-burgundy"
                  >
                    <span className="font-serif text-xl font-medium leading-snug text-samatva-ink sm:text-[1.35rem]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-samatva-burgundy transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      className="pb-5 pr-8 text-[0.9375rem] leading-[1.7] text-samatva-muted"
                    >
                      {item.answer}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="w-full scroll-mt-20 border-t border-samatva-linen bg-samatva-bg"
      >
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:px-12 lg:py-24">
          <SectionHeading
            id="contact-heading"
            eyebrow="Contact"
            title="Get in Touch"
            intro="Contact channels and booking links have not been supplied yet. All details below are placeholders awaiting confirmation."
          />

          <dl className="divide-y divide-samatva-linen border-y border-samatva-linen text-sm leading-[1.65]">
            <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-6">
              <dt className="font-semibold text-samatva-ink">Email</dt>
              <dd className="mt-1 text-samatva-muted sm:mt-0">
                [Email placeholder — to be supplied]
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-6">
              <dt className="font-semibold text-samatva-ink">WhatsApp / Phone</dt>
              <dd className="mt-1 text-samatva-muted sm:mt-0">
                [WhatsApp / phone placeholder — to be supplied]
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-6">
              <dt className="font-semibold text-samatva-ink">Format &amp; location</dt>
              <dd className="mt-1 text-samatva-muted sm:mt-0">
                Online sessions — exact timezone and studio details placeholder (TBC)
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-6">
              <dt className="font-semibold text-samatva-ink">Social links</dt>
              <dd className="mt-1 text-samatva-muted sm:mt-0">
                [Social links placeholder — to be supplied]
              </dd>
            </div>
            <div className="py-4 sm:grid sm:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] sm:gap-6">
              <dt className="font-semibold text-samatva-ink">Enquiries</dt>
              <dd className="mt-1 text-samatva-muted sm:mt-0">
                [Enquiry / booking link placeholder — to be added after contact details are
                confirmed]
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
