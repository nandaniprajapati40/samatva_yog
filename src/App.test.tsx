import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useEffect } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  ActiveAsanaState,
  AsanaEntry,
  AsanaLibraryManifest,
  TransparentYogaPlayerProps,
} from './types/asanaLibrary';
import { AppRoutes } from './App';
import { MotionProvider } from './context/MotionContext';

const MOCK_LIBRARY: AsanaLibraryManifest = {
  version: '4.0.0',
  brandPalette: {
    background: '#FFFFFF',
    surface: '#FAF8F7',
    surfaceMuted: '#F3EEEE',
    ink: '#2B1115',
    inkMuted: '#5F4A4D',
    accent: '#4B0F17',
    accentSoft: '#B58E4F',
    hairline: '#E5DCDD',
    logoBackground: '#460F16',
  },
  categories: [
    { id: 'standing', label: 'Standing', order: 1 },
    { id: 'balancing', label: 'Balancing', order: 2 },
    { id: 'relaxation', label: 'Relaxation', order: 3 },
  ],
  hero: {
    poster: '/scroll-media/hero/poster.webp',
    hasAlpha: true,
    alt: 'Real Samatva Yoga practitioner portrait on white',
    width: 947,
    height: 1080,
    aspectRatio: 0.8769,
    closingPortrait: {
      src: '/scroll-media/hero/closing-portrait.webp',
      alt: 'Real Samatva Yoga closing seated portrait',
      width: 947,
      height: 1080,
      aspectRatio: 0.8769,
    },
  },
  asanas: [
    {
      id: 'vrksasana',
      index: 0,
      category: 'balancing',
      sanskritName: 'Vrksasana',
      englishName: 'Tree Pose',
      summary: 'A quiet standing balance cultivating steady focus.',
      benefits: ['Strengthens ankles and legs', 'Encourages calm concentration'],
      precautions: ['Avoid pressing foot directly into the knee joint'],
      difficulty: 'gentle',
      media: {
        strategy: 'sequence',
        hasAlpha: true,
        frameCount: 90,
        fps: 15,
        width: 648,
        height: 1152,
        aspectRatio: 0.5625,
        poster: '/scroll-media/asanas/vrksasana/poster.webp',
      },
      scroll: { scrollWeight: 1.2 },
      steps: [
        {
          id: 'v-1',
          stepNumber: 1,
          title: 'Root Through Standing Foot',
          startFrame: 0,
          endFrame: 29,
          startProgress: 0,
          endProgress: 0.33,
          why: 'Grounding evenly steadies your base before lifting.',
          whatToDo: 'Shift weight calmly onto one foot.',
          breathing: 'Steady inhale.',
          alignment: 'Keep hips level and gaze soft.',
          phase: 'entry',
        },
        {
          id: 'v-2',
          stepNumber: 2,
          title: 'Lift Foot and Join Palms',
          startFrame: 30,
          endFrame: 59,
          startProgress: 0.33,
          endProgress: 0.66,
          why: 'Mutual pressure stabilizes the hip safely.',
          whatToDo: 'Rest sole against calf or inner thigh.',
          breathing: 'Slow exhale as shoulders soften.',
          alignment: 'Lengthen crown toward the sky.',
          phase: 'hold',
        },
        {
          id: 'v-3',
          stepNumber: 3,
          title: 'Return to Standing',
          startFrame: 60,
          endFrame: 89,
          startProgress: 0.66,
          endProgress: 1,
          why: 'Descending with control builds balance.',
          whatToDo: 'Release hands and lower foot gently.',
          breathing: 'Complete the exhale.',
          alignment: 'Notice both feet grounded evenly.',
          phase: 'return',
        },
      ],
    },
    {
      id: 'tadasana',
      index: 1,
      category: 'standing',
      sanskritName: 'Tadasana',
      englishName: 'Mountain Pose',
      summary: 'Foundational upright stillness.',
      benefits: ['Improves postural awareness'],
      precautions: ['Soften knees if hyperextended'],
      difficulty: 'gentle',
      media: {
        strategy: 'sequence',
        hasAlpha: true,
        frameCount: 60,
        fps: 15,
        width: 648,
        height: 1152,
        aspectRatio: 0.5625,
        poster: '/scroll-media/asanas/tadasana/poster.webp',
      },
      scroll: { scrollWeight: 1.0 },
      steps: [
        {
          id: 't-1',
          stepNumber: 1,
          title: 'Align Feet Parallel',
          startFrame: 0,
          endFrame: 29,
          startProgress: 0,
          endProgress: 0.5,
          why: 'Parallel feet align the ankles and knees.',
          whatToDo: 'Ground evenly across all four corners.',
          breathing: 'Natural rhythmic breath.',
          alignment: 'Stack ribs over pelvis.',
          phase: 'entry',
        },
        {
          id: 't-2',
          stepNumber: 2,
          title: 'Rest in Stillness',
          startFrame: 30,
          endFrame: 59,
          startProgress: 0.5,
          endProgress: 1,
          why: 'Quiet posture settles the breath.',
          whatToDo: 'Relax jaw and palms by your sides.',
          breathing: 'Slow, even exhale.',
          alignment: 'Head poised lightly over shoulders.',
          phase: 'hold',
        },
      ],
    },
  ],
};

const SPARSE_LIBRARY: AsanaLibraryManifest = {
  ...MOCK_LIBRARY,
  categories: [
    { id: 'backward-bends', label: 'Balancing Backbends', order: 1 },
    { id: 'balancing', label: 'Balancing', order: 2 },
  ],
  asanas: [
    {
      id: 'natarajasana',
      index: 0,
      category: 'backward-bends',
      sanskritName: 'Naṭarājāsana',
      englishName: 'Lord of the Dance Pose',
      summary: 'A graceful standing backbend built step by step.',
      benefits: ['Opens the chest and shoulders.'],
      precautions: ['Keep the standing knee softly unlocked.'],
      difficulty: 'intermediate',
      media: {
        strategy: 'sequence',
        transitionMode: 'sequence',
        hasAlpha: true,
        frameCount: 4,
        frameStartIndex: 1,
        fps: 1,
        width: 1080,
        height: 1080,
        aspectRatio: 1,
        poster: '/scroll-media/asanas/natarajasana/poster.webp',
        framesPattern: '/scroll-media/asanas/natarajasana/desktop/frame_{index:04d}.webp',
        mobileFramesPattern: '/scroll-media/asanas/natarajasana/mobile/frame_{index:04d}.webp',
      },
      scroll: { scrollWeight: 1.85, recommendedVh: 210 },
      steps: [
        {
          id: 'n-1',
          stepNumber: 1,
          title: 'Root & Catch the Back Foot',
          startFrame: 0,
          endFrame: 0,
          startProgress: 0,
          endProgress: 0,
          why: 'Anchors balance before bending.',
          whatToDo: 'Hold the lifted foot behind you.',
          breathing: 'Slow inhale.',
          alignment: 'Keep hips facing forward.',
          phase: 'entry',
        },
        {
          id: 'n-2',
          stepNumber: 2,
          title: 'Raise the Front Arm in Mudra',
          startFrame: 1,
          endFrame: 1,
          startProgress: 0.3333,
          endProgress: 0.3333,
          why: 'Creates a counterweight.',
          whatToDo: 'Extend opposite arm forward.',
          breathing: 'Inhale to lengthen.',
          alignment: 'Soften shoulders down.',
          phase: 'transition',
        },
        {
          id: 'n-3',
          stepNumber: 3,
          title: 'Kick Back & Hinge Gently',
          startFrame: 2,
          endFrame: 2,
          startProgress: 0.6667,
          endProgress: 0.6667,
          why: 'Opens the shoulder safely.',
          whatToDo: 'Kick the back foot gently upward.',
          breathing: 'Unforced exhale.',
          alignment: 'Keep pelvis squared.',
          phase: 'transition',
        },
        {
          id: 'n-4',
          stepNumber: 4,
          title: 'Arc into Full Lord of the Dance',
          startFrame: 3,
          endFrame: 3,
          startProgress: 1,
          endProgress: 1,
          why: 'Balanced opposing reach.',
          whatToDo: 'Lift raised thigh higher.',
          breathing: 'Calm even breaths.',
          alignment: 'Draw lower ribs softly in.',
          phase: 'hold',
        },
      ],
    },
  ],
};

const scrollToSpy = vi.fn();
const scrollToAsanaSpy = vi.fn();
const refreshSpy = vi.fn();
const playerCallbacks = new Map<string, (state: ActiveAsanaState) => void>();
let mockLibraryHook: {
  library: AsanaLibraryManifest | null;
  loading: boolean;
  error: Error | null;
  reload: () => void;
};

function makeActiveState(asana: AsanaEntry, stepIdx: number): ActiveAsanaState {
  const step = asana.steps[stepIdx] ?? null;
  return {
    asana,
    progress: step ? step.startProgress + 0.05 : 0,
    direction: 1,
    frameIndex: step ? step.startFrame : 0,
    renderedFrameIndex: step ? step.startFrame : 0,
    activeStep: step,
    activeStepIndex: step ? stepIdx : -1,
    stepProgress: 0.2,
    transitionPhase: 'hold',
    scrollDirection: 1,
    isInViewport: true,
    isReducedMotion: false,
    isVideoFallback: false,
    isPosterFallback: false,
  };
}

vi.mock('./components/scroll', () => ({
  useAsanaLibrary: () => mockLibraryHook,
  AsanaFrameCacheProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  ScrollProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useScrollEngine: () => ({
    isSmoothActive: true,
    isReducedMotion: false,
    scrollTo: scrollToSpy,
    scrollToAsana: scrollToAsanaSpy,
    scrollToChapter: vi.fn(),
    registerChapterResolver: () => () => {},
    refresh: refreshSpy,
  }),
  computeAsanaScrollVh: (asana: AsanaEntry, defaultVh = 175) =>
    Math.round((asana.scroll?.scrollWeight ?? 1) * defaultVh),
  formatAsanaFrameUrl: (asana: AsanaEntry, idx: number) =>
    `/scroll-media/asanas/${asana.id}/desktop/frame_${String(idx + 1).padStart(4, '0')}.webp`,
  TransparentYogaPlayer: (props: TransparentYogaPlayerProps) => {
    useEffect(() => {
      if (props.onStateChange) {
        playerCallbacks.set(props.asana.id, props.onStateChange);
      }
      props.onReady?.();
      return () => {
        playerCallbacks.delete(props.asana.id);
      };
    }, [props.asana.id, props.onStateChange, props.onReady]);

    return (
      <div
        data-testid={`mock-player-${props.asana.id}`}
        data-has-alpha={String(props.asana.media.hasAlpha)}
        data-eager={String(Boolean(props.eager))}
        data-reduced-motion={String(Boolean(props.reducedMotion))}
      />
    );
  },
}));

describe('Samatva Yoga website', () => {
  beforeEach(() => {
    scrollToSpy.mockClear();
    scrollToAsanaSpy.mockClear();
    refreshSpy.mockClear();
    playerCallbacks.clear();
    mockLibraryHook = {
      library: MOCK_LIBRARY,
      loading: false,
      error: null,
      reload: vi.fn(),
    };
  });

  it('renders header/hero/footer cropped logos, real cutouts, poses, and studio placeholder sections', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /^Samatva Yoga$/i })).toBeInTheDocument();
    expect(container.querySelector('img[src="/scroll-media/hero/poster.webp"]')).toBeInTheDocument();
    expect(container.querySelector('img[src="/scroll-media/hero/closing-portrait.webp"]')).toBeInTheDocument();
    expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute('data-has-alpha', 'true');
    expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute('data-eager', 'true');
    expect(screen.getByTestId('mock-player-tadasana')).toHaveAttribute('data-eager', 'false');

    // Exact sparkle-free cropped logo assets used across header, hero, footer, and loading veil
    const markImgs = container.querySelectorAll('img[src="/logo-mark.png"]');
    const fullImgs = container.querySelectorAll('img[src="/logo-full.png"]');
    expect(markImgs.length).toBeGreaterThanOrEqual(1);
    expect(fullImgs.length).toBe(2); // hero + footer

    // Required studio sections exist with honest placeholders and zero fabricated testimonials/3D GLB
    expect(screen.getByRole('heading', { name: /Plain-language yoga guidance/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Class Schedule$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Fees & Plans$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^About the Author$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Frequently Asked Questions$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Get in Touch$/i })).toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/yogini\.glb|samatva_yogini\.glb/i);
    expect(container.innerHTML).not.toMatch(/testimonial/i);
  });

  it('synchronizes active step forward/backward immediately with Why, What to do, Breathing, and Alignment', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const stepPanel = screen.getByTestId('active-step-vrksasana');
    expect(stepPanel).toHaveAttribute('data-step-number', '1');
    expect(stepPanel).toHaveTextContent('Why');
    expect(stepPanel).toHaveTextContent('What to do:');
    expect(stepPanel).toHaveTextContent('Breathing:');
    expect(stepPanel).toHaveTextContent('Alignment:');
    expect(stepPanel).not.toHaveTextContent('Rest sole against calf');

    act(() => {
      playerCallbacks.get('vrksasana')?.(makeActiveState(MOCK_LIBRARY.asanas[0], 1));
    });
    expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute('data-step-number', '2');
    expect(screen.getByTestId('active-step-vrksasana')).toHaveTextContent('Rest sole against calf');

    act(() => {
      playerCallbacks.get('vrksasana')?.(makeActiveState(MOCK_LIBRARY.asanas[0], 0));
    });
    expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute('data-step-number', '1');
  });

  it('supports clicking steps and keyboard arrow navigation synced with sparse pose photos', () => {
    mockLibraryHook = {
      library: SPARSE_LIBRARY,
      loading: false,
      error: null,
      reload: vi.fn(),
    };

    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const section = screen.getByTestId('asana-section-natarajasana');
    const step1Btn = within(section).getByRole('button', { name: /Step 01/i });
    const step3Btn = within(section).getByRole('button', { name: /Step 03/i });

    expect(step1Btn).toHaveAttribute('aria-current', 'step');
    expect(within(section).getByTestId('active-step-natarajasana')).toHaveAttribute(
      'data-step-number',
      '1'
    );

    // Click Step 03 -> updates photo, text, locks cycle, shows Resume step sequence
    fireEvent.click(step3Btn);
    expect(step3Btn).toHaveAttribute('aria-current', 'step');
    expect(within(section).getByTestId('active-step-natarajasana')).toHaveAttribute(
      'data-step-number',
      '3'
    );
    expect(section.querySelector('img[src*="frame_0003.webp"]')).toBeInTheDocument();
    expect(within(section).getByRole('button', { name: /Resume step sequence/i })).toBeInTheDocument();

    // ArrowRight -> Step 04
    fireEvent.keyDown(step3Btn, { key: 'ArrowRight' });
    const step4Btn = within(section).getByRole('button', { name: /Step 04/i });
    expect(step4Btn).toHaveAttribute('aria-current', 'step');
    expect(section.querySelector('img[src*="frame_0004.webp"]')).toBeInTheDocument();
    expect(within(section).getByTestId('active-step-natarajasana')).toHaveAttribute(
      'data-step-number',
      '4'
    );

    // ArrowLeft -> back to Step 03
    fireEvent.keyDown(step4Btn, { key: 'ArrowLeft' });
    expect(step3Btn).toHaveAttribute('aria-current', 'step');
    expect(section.querySelector('img[src*="frame_0003.webp"]')).toBeInTheDocument();

    // Resume cycle hides the button
    fireEvent.click(within(section).getByRole('button', { name: /Resume step sequence/i }));
    expect(within(section).queryByRole('button', { name: /Resume step sequence/i })).toBeNull();
  });

  it('filters class schedule, switches monthly/annual pricing placeholders, and expands FAQs', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    // Schedule filtering
    const schedule = document.getElementById('schedule')!;
    expect(within(schedule).getByText('04:00 – 05:00 AM IST')).toBeInTheDocument();
    fireEvent.click(within(schedule).getByRole('button', { name: 'Personal' }));
    expect(within(schedule).queryByText('04:00 – 05:00 AM IST')).toBeNull();
    expect(within(schedule).getByText('By appointment')).toBeInTheDocument();
    fireEvent.click(within(schedule).getByRole('button', { name: 'All sessions' }));
    expect(within(schedule).getByText('04:00 – 05:00 AM IST')).toBeInTheDocument();

    // Pricing monthly/annual toggle
    const pricing = document.getElementById('pricing')!;
    expect(within(pricing).getByTestId('price-personal-yoga')).toHaveTextContent(
      /Monthly price placeholder/i
    );
    fireEvent.click(within(pricing).getByRole('button', { name: /^annual$/i }));
    expect(within(pricing).getByTestId('price-personal-yoga')).toHaveTextContent(
      /Annual price placeholder/i
    );

    // FAQ accordion
    const faq = document.getElementById('faq')!;
    const secondFaq = within(faq).getByRole('button', {
      name: /How do I step through the pose photographs/i,
    });
    expect(secondFaq).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(secondFaq);
    expect(secondFaq).toHaveAttribute('aria-expanded', 'true');
    expect(within(faq).getByText(/Left, Right, Up, and Down arrow keys/i)).toBeInTheDocument();
  });

  it('hides duplicate difficulty word when matching category label (e.g. Advanced)', () => {
    mockLibraryHook = {
      ...mockLibraryHook,
      library: {
        ...MOCK_LIBRARY,
        categories: [...MOCK_LIBRARY.categories, { id: 'advanced', label: 'Advanced', order: 4 }],
        asanas: [
          ...MOCK_LIBRARY.asanas,
          {
            ...MOCK_LIBRARY.asanas[1],
            id: 'salamba-sirsasana',
            index: 2,
            category: 'advanced',
            sanskritName: 'Salamba Sirsasana',
            englishName: 'Supported Headstand',
            difficulty: 'advanced',
          },
        ],
      },
    };

    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const panel = screen.getByTestId('asana-panel-salamba-sirsasana');
    expect(panel.textContent).not.toMatch(/advanced\s*advanced/i);
  });

  it('toggles collapsible Benefits & precautions cleanly', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const notesBtn = within(screen.getByTestId('asana-panel-vrksasana')).getByRole('button', {
      name: /benefits & precautions/i,
    });
    expect(notesBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(notesBtn);
    expect(notesBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Strengthens ankles and legs/i)).toBeInTheDocument();
    expect(screen.getByText(/Avoid pressing foot directly into the knee joint/i)).toBeInTheDocument();
  });

  it('renders only populated categories and filters asanas cleanly', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const filterBar = document.getElementById('asana-categories')!;
    expect(within(filterBar).queryByRole('button', { name: /relaxation/i })).toBeNull();
    expect(within(filterBar).getByRole('button', { name: /balancing/i })).toBeInTheDocument();
    expect(within(filterBar).getByRole('button', { name: /standing/i })).toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: /standing/i }));
    expect(screen.queryByTestId('asana-section-vrksasana')).toBeNull();
    expect(screen.getByTestId('asana-section-tadasana')).toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: /all poses/i }));
    expect(screen.getByTestId('asana-section-vrksasana')).toBeInTheDocument();
    expect(screen.getByTestId('asana-section-tadasana')).toBeInTheDocument();
  });

  it('wires Pause/Resume motion toggle cleanly and redirects unknown routes', () => {
    render(
      <MemoryRouter initialEntries={['/schedule-pricing']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /^Samatva Yoga$/i })).toBeInTheDocument();
    expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute(
      'data-reduced-motion',
      'false'
    );

    fireEvent.click(screen.getByRole('button', { name: /pause motion/i }));
    expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute(
      'data-reduced-motion',
      'true'
    );
  });

  it('unlocks movement and step syncing when Resume is clicked under OS prefers-reduced-motion: reduce', async () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: () => false,
    }));

    try {
      render(
        <MemoryRouter initialEntries={['/']}>
          <MotionProvider>
            <AppRoutes />
          </MotionProvider>
        </MemoryRouter>
      );

      expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute(
        'data-reduced-motion',
        'true'
      );
      expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute('data-step-number', '2');

      fireEvent.click(screen.getByRole('button', { name: /resume motion/i }));
      expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute(
        'data-reduced-motion',
        'false'
      );
      expect(screen.getByTestId('asana-section-vrksasana').style.height).toMatch(/\d+vh/);

      act(() => {
        playerCallbacks.get('vrksasana')?.(makeActiveState(MOCK_LIBRARY.asanas[0], 0));
      });
      await waitFor(() => {
        expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute(
          'data-step-number',
          '1'
        );
      });
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it('locks active instruction step to the hold peak pose in reduced-motion mode', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute('data-step-number', '2');
    act(() => {
      playerCallbacks.get('vrksasana')?.(makeActiveState(MOCK_LIBRARY.asanas[0], 2));
    });
    expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute('data-step-number', '2');
  });

  it('renders calm retry state when library.json fails to load', () => {
    const reloadSpy = vi.fn();
    mockLibraryHook = {
      library: null,
      loading: false,
      error: new Error('Library missing'),
      reload: reloadSpy,
    };

    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/asana library could not be loaded/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  });
});
