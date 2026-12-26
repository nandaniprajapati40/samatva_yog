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
  version: '2.0.0',
  brandPalette: {
    background: '#FCF9F4',
    surface: '#F5EFE4',
    surfaceMuted: '#EBE1D1',
    ink: '#2E1418',
    inkMuted: '#6E5250',
    accent: '#4B0F17',
    accentSoft: '#B68A67',
    hairline: '#DFD2BE',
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
    alt: 'Real Samatva Yoga practitioner standing transparently on ivory',
    width: 648,
    height: 1152,
    aspectRatio: 0.5625,
    closingPortrait: {
      src: '/scroll-media/hero/closing-portrait.webp',
      alt: 'Real Samatva Yoga closing portrait',
      width: 1080,
      height: 1440,
      aspectRatio: 0.75,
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
          whatToDo: 'Relax jaw and palms by your sides.',
          breathing: 'Slow, even exhale.',
          alignment: 'Head poised lightly over shoulders.',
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

describe('Samatva Yoga Phase 2 Transparent Asana Library Homepage', () => {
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

  it('renders transparent hero, real logo emblems, dynamic asanas, closing cutout, and zero forbidden sections', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /^Samatva Yoga$/i })).toBeInTheDocument();
    expect(container.querySelector('img[src="/scroll-media/hero/poster.webp"]')).toBeInTheDocument();
    expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute('data-has-alpha', 'true');
    expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute('data-eager', 'true');
    expect(screen.getByTestId('mock-player-tadasana')).toHaveAttribute('data-eager', 'false');

    const logoImgs = Array.from(container.querySelectorAll('img')).filter((img) =>
      img.getAttribute('src')?.includes('/logo.jpeg')
    );
    expect(logoImgs.length).toBeGreaterThanOrEqual(2);

    // Strictly no forbidden marketing/booking sections or legacy dark-rigged GLB
    expect(container.innerHTML).not.toMatch(/samatva_yogini\.glb/i);
    expect(screen.queryByText(/pricing/i)).toBeNull();
    expect(screen.queryByText(/membership/i)).toBeNull();
    expect(screen.queryByText(/blog/i)).toBeNull();
    expect(screen.queryByText(/testimonial/i)).toBeNull();
    expect(screen.queryByText(/book a session/i)).toBeNull();
  });

  it('synchronizes ONLY the active step forward and backward and hides duplicate category/difficulty label', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const stepPanel = screen.getByTestId('active-step-vrksasana');
    expect(stepPanel).toHaveAttribute('data-step-number', '1');
    expect(stepPanel).toHaveTextContent('Root Through Standing Foot');
    // Step 2 full guidance should NOT be dumped simultaneously
    expect(stepPanel).not.toHaveTextContent('Rest sole against calf');

    // Scroll forward -> Step 2 (wait for AnimatePresence mode="wait" exit)
    act(() => {
      playerCallbacks.get('vrksasana')?.(makeActiveState(MOCK_LIBRARY.asanas[0], 1));
    });
    await waitFor(() => {
      expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute('data-step-number', '2');
    });
    expect(screen.getByTestId('active-step-vrksasana')).toHaveTextContent(
      'Rest sole against calf'
    );

    // Scroll backward -> Step 1
    act(() => {
      playerCallbacks.get('vrksasana')?.(makeActiveState(MOCK_LIBRARY.asanas[0], 0));
    });
    await waitFor(() => {
      expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute('data-step-number', '1');
    });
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

  it('supports clicking steps in AsanaStepIndicator and toggling collapsible Benefits & precautions', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const step2Btn = screen.getByRole('button', { name: /step 02: lift foot and join palms/i });
    fireEvent.click(step2Btn);
    expect(scrollToAsanaSpy).toHaveBeenCalledWith('vrksasana', {
      stepNumber: 2,
      immediate: false,
    });

    const notesBtn = within(screen.getByTestId('asana-panel-vrksasana')).getByRole('button', {
      name: /benefits & precautions/i,
    });
    expect(notesBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(notesBtn);
    expect(notesBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/Strengthens ankles and legs/i)).toBeInTheDocument();
    expect(screen.getByText(/Avoid pressing foot directly into the knee joint/i)).toBeInTheDocument();
  });

  it('renders only populated categories and filters asanas cleanly', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <MotionProvider initialPaused={false}>
          <AppRoutes />
        </MotionProvider>
      </MemoryRouter>
    );

    const filterBar = document.getElementById('asana-categories')!;
    // Relaxation has 0 verified videos -> must not appear
    expect(within(filterBar).queryByRole('button', { name: /relaxation/i })).toBeNull();
    expect(within(filterBar).getByRole('button', { name: /balancing/i })).toBeInTheDocument();
    expect(within(filterBar).getByRole('button', { name: /standing/i })).toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: /standing/i }));
    await waitFor(() => {
      expect(screen.queryByTestId('asana-section-vrksasana')).toBeNull();
    });
    expect(screen.getByTestId('asana-section-tadasana')).toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: /all poses/i }));
    await waitFor(() => {
      expect(screen.getByTestId('asana-section-vrksasana')).toBeInTheDocument();
    });
    expect(screen.getByTestId('asana-section-tadasana')).toBeInTheDocument();
  });

  it('wires Pause/Resume motion toggle cleanly to TransparentYogaPlayer and redirects unknown routes', () => {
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

      // Starts paused under OS prefers-reduced-motion: reduce, locked on hold step 2
      expect(screen.getByTestId('mock-player-vrksasana')).toHaveAttribute(
        'data-reduced-motion',
        'true'
      );
      expect(screen.getByTestId('active-step-vrksasana')).toHaveAttribute('data-step-number', '2');

      // Explicit Resume click unlocks motion & expands scroll runway even while OS prefers-reduced-motion stays true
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

    // Vrksasana step 2 is `phase: 'hold'` — stays locked even if scroll emits step 3 (`return`)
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
