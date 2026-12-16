import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Menu, Pause, Play, X } from 'lucide-react';
import { BRAND } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { MagneticElement } from '../cinematic/CinematicPrimitives';

interface NavGroup {
  label: string;
  items: Array<{ label: string; to: string }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'About',
    items: [
      { label: 'About Samatva', to: '/about' },
      { label: 'Meet the Instructor', to: '/instructor' },
    ],
  },
  {
    label: 'Offerings',
    items: [
      { label: 'Yoga Programmes', to: '/programmes' },
      { label: 'Sattvic Living', to: '/sattvic-living' },
      { label: 'Integrative Wellness', to: '/integrative-wellness' },
      { label: 'Schedule & Pricing', to: '/schedule-pricing' },
    ],
  },
  {
    label: 'Learn',
    items: [
      { label: 'Knowledge Centre', to: '/knowledge-centre' },
      { label: 'Workshops & Events', to: '/workshops' },
    ],
  },
];

function SacredMark() {
  return (
    <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="none" stroke="#C4775B" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="12" fill="none" stroke="#303653" strokeWidth="1.2" opacity="0.6" />
      <circle cx="20" cy="20" r="3.5" fill="#C4775B" />
    </svg>
  );
}

export function Header() {
  const { isMotionPaused, toggleMotion } = useMotionPreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenGroup(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="sticky top-0 z-50 glass-ivory border-b border-sage-soft/35">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 group" onClick={() => setMobileOpen(false)}>
          <SacredMark />
          <div className="leading-tight">
            <span className="block font-serif text-xl sm:text-2xl font-bold tracking-wide text-indigo-deep group-hover:text-terracotta transition-colors">
              {BRAND.name}
            </span>
            <span className="block font-devanagari text-[11px] text-terracotta tracking-wider">
              {BRAND.shloka}
            </span>
          </div>
        </Link>

        <nav ref={navRef} aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          <NavLink
            to="/"
            onClick={() => setOpenGroup(null)}
            className={({ isActive }) =>
              `text-sm font-medium transition-colors ${
                isActive ? 'text-terracotta' : 'text-indigo-deep hover:text-terracotta'
              }`
            }
          >
            Home
          </NavLink>

          {NAV_GROUPS.map((group) => {
            const isOpen = openGroup === group.label;
            return (
              <div
                key={group.label}
                className="relative group"
                onMouseLeave={() => setOpenGroup((prev) => (prev === group.label ? null : prev))}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroup((prev) => (prev === group.label ? null : group.label))}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setOpenGroup(null);
                  }}
                  className="inline-flex items-center gap-1 text-sm font-medium text-indigo-deep hover:text-terracotta py-2 transition-colors"
                >
                  <span>{group.label}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>
                <div
                  className={`transition-all duration-150 absolute left-0 top-full pt-1 w-56 ${
                    isOpen
                      ? 'visible opacity-100 translate-y-0'
                      : 'invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0'
                  }`}
                >
                  <div className="rounded-2xl bg-ivory/95 backdrop-blur-md border border-sage-soft/45 shadow-soft p-2 flex flex-col gap-0.5">
                    {group.items.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpenGroup(null)}
                        className={({ isActive }) =>
                          `px-3.5 py-2 rounded-xl text-sm transition-colors ${
                            isActive
                              ? 'bg-terracotta/15 text-terracotta font-semibold'
                              : 'text-indigo-deep hover:bg-sage-soft/20'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `text-sm font-medium transition-colors ${
                isActive ? 'text-terracotta' : 'text-indigo-deep hover:text-terracotta'
              }`
            }
          >
            Contact
          </NavLink>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <button
            type="button"
            onClick={toggleMotion}
            aria-label={isMotionPaused ? 'Resume Motion' : 'Pause Motion'}
            className="inline-flex items-center gap-1.5 rounded-full border border-sage-soft/50 bg-white/70 px-3 py-1.5 text-xs font-medium text-indigo-deep hover:border-terracotta transition-colors"
          >
            {isMotionPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isMotionPaused ? 'Resume Motion' : 'Pause Motion'}</span>
          </button>

          <MagneticElement strength={7}>
            <Link
              to="/book"
              className="inline-flex items-center justify-center rounded-full bg-terracotta px-5 py-2.5 text-sm font-semibold text-ivory shadow-sm hover:bg-terracotta/90 transition"
            >
              Book a Session
            </Link>
          </MagneticElement>
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleMotion}
            aria-label={isMotionPaused ? 'Resume Motion' : 'Pause Motion'}
            className="inline-flex items-center justify-center rounded-full border border-sage-soft/50 bg-white/80 p-2 text-indigo-deep"
          >
            {isMotionPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-full border border-sage-soft/50 bg-white/80 p-2 text-indigo-deep"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-sage-soft/35 bg-ivory/95 backdrop-blur-md px-5 py-6 space-y-5">
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="text-base font-semibold text-indigo-deep py-1"
            >
              Home
            </Link>
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="pt-2 border-t border-sage-soft/25">
                <p className="text-[11px] uppercase tracking-[0.2em] text-terracotta font-semibold mb-1.5">
                  {group.label}
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {group.items.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm text-indigo-deep py-1 hover:text-terracotta"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-indigo-deep pt-2 border-t border-sage-soft/25"
            >
              Contact
            </Link>
          </div>

          <Link
            to="/book"
            onClick={() => setMobileOpen(false)}
            className="w-full inline-flex items-center justify-center rounded-full bg-terracotta px-5 py-3 text-sm font-semibold text-ivory"
          >
            Book a Session
          </Link>
        </div>
      )}
    </header>
  );
}
