# Samatva Yoga 3D Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete multi-page, 3D-animated Samatva Yoga website in React, TypeScript, Tailwind CSS, Framer Motion, and Three.js (`@react-three/fiber`) grounded in the 23-page Website Development Brief and authentic photos/videos in `public/`.

**Architecture:** A Vite + React 18 SPA organized around a centralized data & policy module (`src/data/samatvaData.ts`), pure IST-to-local timezone and booking-validation utilities (`src/utils/`), reusable WebGL and 3D spatial components (`src/components/three/`), sticky Header / Deep Indigo Footer layout (`src/components/layout/`), all 10 Homepage sections (`src/components/sections/`), interactive Option A booking flows (`src/components/booking/`), and dedicated routes (`src/pages/`) covering the full sitemap and all 5 legal policies.

**Architecture Diagram:**

```mermaid
graph TD
    subgraph "Data & Pure Logic"
        D[samatvaData.ts] --> P[Pages & Sections]
        TZ[timezone.ts] --> SC[TimezoneSchedule]
        BR[bookingRules.ts] --> BF[Group & Personal Booking Flows]
    end
    subgraph "3D & Motion Layer"
        MC[MotionContext] --> M3D[MandalaCanvas WebGL]
        MC --> T3D[SamatvaTriad3D]
        MC --> TC[TiltCard3D]
        MC --> SVC[SpatialVideoCard]
    end
    subgraph "Layout & Routing"
        APP[App.tsx / Router] --> PS[PageShell: Header + Footer]
        PS --> HP[HomePage: 10 Sections]
        PS --> SP[Sitemap Pages & BookPage]
        PS --> LP[5 Legal Policy Pages]
    end
```

**Tech Stack:** Vite 5, React 18.3, TypeScript 5.6, React Router v6, Tailwind CSS 3.4, Three.js (`three` + `@react-three/fiber` v8 + `@react-three/drei` v9), Framer Motion 11, Lucide React, Vitest + React Testing Library.

**Spec:** [2026-12-11-samatva-yoga-3d-website-design.md](file:///home/hp-elitebook/webworld/Samtva/frontend/docs/superpowers/specs/2026-12-11-samatva-yoga-3d-website-design.md)

## Global Constraints

- **Node Runtime:** Use Node v20 (`/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin` on `PATH`). Workspace is not a git repo; skip `git commit` steps.
- **Color Palette (Brief p. 15):** Deep Indigo `#303653`, Ivory `#F5F0E7`, Terracotta `#C4775B`, Soft Sage `#A9B4A0`. Never use forest-green/cream/gold.
- **Brand Copy Rules (Brief p. 3–4):** Exact shloka `समत्वं योग उच्यते` (*"Yoga is said to be equanimity."* — Bhagavad Gita · Chapter 2 · Shloka 48); exact brand line `Beyond the Mat — A Journey Towards Inner Balance` (no colon/semicolon; never include `"Bring Balance Into Life"`).
- **Yoga First & Scope Integrity (Brief p. 5, 9, 10, 21):** Yoga stays primary; never promise medical cures or instant transformations; Pranic Healing must NEVER be marked `"Certified"` (label `"Verification pending / Academic exposure"`); Acupuncture and Panchakarma appear strictly as `"Academic exposure — not offered as services"`; Mahak Chaudhary's M.A. Indigenous & Traditional Therapy (Dev Sanskriti Vishwavidyalaya, Haridwar) is marked `"pursuing"`.
- **No Fake Testimonials (Brief p. 12):** Do not invent student reviews; show an honest `"Student Reflections — Opening Soon (shared only with written consent)"` state.
- **Option A TBC Labeling (Brief p. 16–18, 22):** Draft timetable (4–5 AM, 5–6 AM, 6–7 AM IST; Evening TBA) and ₹1,500 / ₹2,500 pricing reference cards must display clear `"Draft Reference — Pending Founder Confirmation"` labels; Group bookings enforce payment verification before confirmation and redirect condition-specific cases to Personal Suitability Review.
- **Media Exclusion:** Exclude `IMG-20261209-WA0084.jpg.jpeg` (duplicate) and `IMG_20261210_122621.jpg.jpeg` (AI watermark). Use the 7 unique photos and 4 `.mp4` videos in `public/`.
- **Accessibility & 3D Safety:** Provide WebGL error boundary fallback, respect `prefers-reduced-motion`, and expose a global `"Pause Motion"` toggle in the Header.

## Review Focus

- **Midnight Rollover in IST Conversion:** Converting `04:00–05:00 AM IST` to `America/New_York` (UTC-5 / UTC-4) shifts the session to the *previous evening* (`5:30 PM – 6:30 PM EST` / `6:30 PM – 7:30 PM EDT`) with a clear `(-1 day)` indicator; `timezone.ts` tests must assert exact day-offset formatting.
- **Condition-Specific Group Screening Gate:** When a user registering for a Group Class indicates a health condition or injury, `bookingRules.ts` and `GroupBookingFlow` MUST block instant group confirmation and present a one-click redirect into the Personal Suitability Enquiry flow.
- **Unverified Payment Lock:** Group booking Step 5/6 confirmation (`SMTV-XXXX` + Google Meet instructions) MUST remain unreachable until simulated payment verification succeeds in `GroupBookingFlow`.
- **Invalid or Unsupported Timezone Fallback:** Passing an invalid IANA string or missing browser timezone to `timezone.ts` must gracefully fall back to `Asia/Kolkata` without throwing.
- **WebGL & Reduced-Motion Graceful Degradation:** When WebGL context creation fails (e.g., headless environments) or `Pause Motion` / `prefers-reduced-motion` is active, `MandalaCanvas` and `SamatvaTriad3D` must render a calm SVG/CSS geometric fallback with zero uncaught errors.

---

### Task 1: Project Scaffolding, Tailwind Theme & Test Harness

**Files:**
- Create: [package.json](file:///home/hp-elitebook/webworld/Samtva/frontend/package.json)
- Create: [tsconfig.json](file:///home/hp-elitebook/webworld/Samtva/frontend/tsconfig.json)
- Create: [vite.config.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/vite.config.ts)
- Create: [tailwind.config.js](file:///home/hp-elitebook/webworld/Samtva/frontend/tailwind.config.js)
- Create: [postcss.config.js](file:///home/hp-elitebook/webworld/Samtva/frontend/postcss.config.js)
- Create: [index.html](file:///home/hp-elitebook/webworld/Samtva/frontend/index.html)
- Create: [src/index.css](file:///home/hp-elitebook/webworld/Samtva/frontend/src/index.css)
- Create: [src/test/setup.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/test/setup.ts)
- Create: [src/main.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/main.tsx)

**Interfaces:**
- Produces: Configured Tailwind tokens (`indigo-deep: '#303653'`, `ivory: '#F5F0E7'`, `terracotta: '#C4775B'`, `sage-soft: '#A9B4A0'`, `ink: '#23273D'`), Google Fonts (`Cormorant Garamond`, `Plus Jakarta Sans`, `Noto Serif Devanagari`), Vitest jsdom environment (`npm test`), and Vite build (`npm run build`).

- [ ] **Step 1: Create `package.json` and install dependencies**
  Pin React `^18.3.1`, `react-dom@^18.3.1`, `react-router-dom@^6.28.0`, `three@^0.169.0`, `@types/three@^0.169.0`, `@react-three/fiber@^8.17.10`, `@react-three/drei@^9.114.3`, `framer-motion@^11.11.17`, `lucide-react@^0.454.0`, and dev dependencies (`vite@^5.4.10`, `@vitejs/plugin-react@^4.3.3`, `typescript@^5.6.3`, `tailwindcss@^3.4.14`, `postcss@^8.4.47`, `autoprefixer@^10.4.20`, `vitest@^2.1.4`, `@testing-library/react@^16.0.1`, `@testing-library/jest-dom@^6.6.3`, `jsdom@^25.0.1`).
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npm install`
  Expected: `node_modules/` created and exit code 0 with no peer-dependency errors.

- [ ] **Step 2: Write `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `src/test/setup.ts`**
  Configure Vitest inside `vite.config.ts` (`environment: 'jsdom'`, `setupFiles: './src/test/setup.ts'`, `globals: true`), Tailwind theme colors + font families (`font-serif`, `font-sans`, `font-devanagari`), and `@testing-library/jest-dom` + `matchMedia` / `IntersectionObserver` / `ResizeObserver` mocks in `src/test/setup.ts`.

- [ ] **Step 3: Write `index.html`, `src/index.css`, and minimal `src/main.tsx`**
  Include Google Fonts `<link>` in `index.html` with title `SAMATVA YOGA — Beyond the Mat — A Journey Towards Inner Balance`, custom CSS utility classes for subtle glassmorphism and 3D perspective helpers in `src/index.css`, and verify build + empty test suite boot.
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npm run build`
  Expected: Vite builds `dist/` cleanly with exit code 0.

---

### Task 2: Domain Data, Media Manifest, IST Timezone & Booking Validation Rules

**Files:**
- Create: [src/data/samatvaData.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/data/samatvaData.ts)
- Create: [src/utils/timezone.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/utils/timezone.ts)
- Create: [src/utils/bookingRules.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/utils/bookingRules.ts)
- Test: [src/utils/timezone.test.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/utils/timezone.test.ts)
- Test: [src/utils/bookingRules.test.ts](file:///home/hp-elitebook/webworld/Samtva/frontend/src/utils/bookingRules.test.ts)

**Interfaces:**
- Produces in `src/data/samatvaData.ts`:
  - `BRAND`: `{ name, shloka, shlokaMeaning, shlokaSource, brandLine, coreIdea, moodWords, voiceTraits, avoidList }`
  - `MEDIA_ASSETS`: `{ hero, founderPortrait, gallery: MediaImage[], videos: MediaVideo[] }`
  - `PILLARS`: 3 pillar objects (`isPrimary` boolean on Yoga & Inner Balance)
  - `PROGRAMMES`: 6 programme objects + `SESSION_ELEMENTS` (`Asana`, `Pranayama`, `Mudra`, `Bandha`, `Meditation`)
  - `SATTVIC_HABITS` (6 items) + `SATTVIC_APPROACH` (4 items)
  - `INTEGRATIVE_SCOPE`: array with `{ topic, status, detail, isServiceOffered }` enforcing Pranic Healing (`verification_pending`) and Acupuncture/Panchakarma (`academic_exposure`)
  - `INSTRUCTOR`: Mahak Chaudhary data (`M.A. Indigenous & Traditional Therapy`, `Dev Sanskriti Vishwavidyalaya, Haridwar`, `pursuing`, academic training tags)
  - `MORNING_SLOTS_IST`: 3 morning slots (`4–5 AM`, `5–6 AM`, `6–7 AM` IST) + Evening TBA entry
  - `PRICING_REFERENCES`: draft ₹1,500 and ₹2,500 planning tiers clearly marked `isDraft: true`
  - `KNOWLEDGE_TOPICS` + starter sample articles + `ONLINE_CHECKLIST` (5 items) + `LEGAL_POLICIES` (5 full policy objects)
- Produces in `src/utils/timezone.ts`:
  - `detectVisitorTimezone(): string`
  - `formatIstSlotInTimezone(startHourIst: number, endHourIst: number, targetTimeZone: string): { istLabel: string; localLabel: string; dayShiftNote: string; resolvedZone: string }`
  - `POPULAR_TIMEZONES: ReadonlyArray<{ zone: string; label: string }>`
- Produces in `src/utils/bookingRules.ts`:
  - `evaluateGroupEligibility(input: { hasMedicalCondition: boolean; healthConsentAccepted: boolean; paymentVerified: boolean }): { canConfirm: boolean; requiresPersonalScreening: boolean; blockReason?: string }`
  - `generatePreviewBookingId(prefix?: string): string`

- [ ] **Step 1: Write failing tests in `src/utils/timezone.test.ts` and `src/utils/bookingRules.test.ts`**
  Cover:
  1. `formatIstSlotInTimezone(4, 5, 'Asia/Kolkata')` returns `4:00 AM – 5:00 AM IST` with empty `dayShiftNote`.
  2. `formatIstSlotInTimezone(4, 5, 'America/New_York')` resolves to previous evening (`(-1 day)` in `dayShiftNote`).
  3. `formatIstSlotInTimezone(6, 7, 'Invalid/Timezone')` gracefully falls back to `Asia/Kolkata` without throwing.
  4. `evaluateGroupEligibility({ hasMedicalCondition: true, healthConsentAccepted: true, paymentVerified: true })` returns `{ canConfirm: false, requiresPersonalScreening: true }`.
  5. `evaluateGroupEligibility({ hasMedicalCondition: false, healthConsentAccepted: true, paymentVerified: false })` returns `{ canConfirm: false, requiresPersonalScreening: false }` (enforces payment lock).
  6. `evaluateGroupEligibility({ hasMedicalCondition: false, healthConsentAccepted: true, paymentVerified: true })` returns `{ canConfirm: true, requiresPersonalScreening: false }`.
  7. Assert `MEDIA_ASSETS` never references `IMG-20261209-WA0084.jpg.jpeg` or `IMG_20261210_122621.jpg.jpeg`, and `INTEGRATIVE_SCOPE` never marks Pranic Healing as `Certified` or Acupuncture/Panchakarma as offered services.

- [ ] **Step 2: Run tests to verify they fail**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run`
  Expected: FAIL with module-not-found errors.

- [ ] **Step 3: Implement `src/data/samatvaData.ts`, `src/utils/timezone.ts`, and `src/utils/bookingRules.ts`**
  Use fixed-UTC reference arithmetic (`Date.UTC(2026, 0, 15, startHourIst - 5, -30)`) formatted via `Intl.DateTimeFormat` with `timeZone` + `day` comparison so day-shift (`-1 day` / `+1 day`) works deterministically across DST boundaries and any host machine timezone.

- [ ] **Step 4: Run tests to verify they pass**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run`
  Expected: PASS (all assertions green).

---

### Task 3: Motion Context, WebGL 3D Mandala, 3D Triad, Tilt Cards & Spatial Video Showcase

**Files:**
- Create: [src/context/MotionContext.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/context/MotionContext.tsx)
- Create: [src/components/three/MandalaCanvas.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/MandalaCanvas.tsx)
- Create: [src/components/three/SamatvaTriad3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/SamatvaTriad3D.tsx)
- Create: [src/components/three/TiltCard3D.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/TiltCard3D.tsx)
- Create: [src/components/three/SpatialVideoCard.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/SpatialVideoCard.tsx)
- Test: [src/components/three/ThreeFallbacks.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/three/ThreeFallbacks.test.tsx)

**Interfaces:**
- Produces:
  - `MotionProvider` & `useMotionPreferences(): { isMotionPaused: boolean; toggleMotion: () => void; prefersReducedMotion: boolean }`
  - `MandalaCanvas({ className?: string, intensity?: 'hero' | 'ambient' })`: WebGL `<Canvas>` with concentric Terracotta/Soft Sage/Deep Indigo rings, orbiting prana spheres, central breathing geometry, mouse parallax, wrapped in a WebGL error boundary + `isMotionPaused` static SVG mandala fallback.
  - `SamatvaTriad3D({ activeNode: 'balance' | 'equanimity' | 'steadiness', onSelectNode })`: Interactive 3D overlapping spatial Venn spheres / CSS-3D fallback showing Balance, Equanimity, Steadiness.
  - `TiltCard3D({ children, className?: string })`: Framer Motion spring `rotateX`/`rotateY` perspective card (flat when `isMotionPaused` is true).
  - `SpatialVideoCard({ src, title, posture, focus, durationHint })`: 9:16 3D-elevated video card with play/pause button, mute/unmute button, and accessible posture caption.

- [ ] **Step 1: Write failing tests in `src/components/three/ThreeFallbacks.test.tsx`**
  Test:
  1. `MandalaCanvas` renders its accessible SVG fallback cleanly when `isMotionPaused` is toggled or when WebGL is unavailable in jsdom (zero uncaught exceptions).
  2. `SamatvaTriad3D` calls `onSelectNode` when clicking `"Balance"`, `"Equanimity"`, or `"Steadiness"`.
  3. `SpatialVideoCard` renders the `<video>` source `/VID-20261209-WA0062.mp4`, play/pause toggle, and mute toggle without throwing when `.play()`/`.pause()` are invoked.

- [ ] **Step 2: Run tests to verify they fail**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run src/components/three/ThreeFallbacks.test.tsx`
  Expected: FAIL with missing component modules.

- [ ] **Step 3: Implement `MotionContext.tsx`, `MandalaCanvas.tsx`, `SamatvaTriad3D.tsx`, `TiltCard3D.tsx`, and `SpatialVideoCard.tsx`**
  Ensure `MandalaCanvas` checks `WebGLRenderingContext` availability + wraps `<Canvas>` in a React ErrorBoundary returning a layered sacred-geometry SVG mandala so headless/low-GPU devices never crash.

- [ ] **Step 4: Run tests to verify they pass**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run`
  Expected: PASS.

---

### Task 4: Layout Chrome (Sticky Glass Header, Deep Indigo Footer & PageShell)

**Files:**
- Create: [src/components/layout/Header.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/layout/Header.tsx)
- Create: [src/components/layout/Footer.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/layout/Footer.tsx)
- Create: [src/components/layout/PageShell.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/layout/PageShell.tsx)
- Create: [src/components/layout/ScrollToTop.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/layout/ScrollToTop.tsx)
- Test: [src/components/layout/LayoutChrome.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/layout/LayoutChrome.test.tsx)

**Interfaces:**
- Consumes: `BRAND` (`src/data/samatvaData.ts`), `useMotionPreferences` (`src/context/MotionContext.tsx`)
- Produces:
  - `Header`: Sticky frosted-ivory navigation with brand mark (`SAMATVA YOGA` + `समत्वं योग उच्यते`), grouped nav links (`Home`, `About` -> `/about`, `/instructor`; `Offerings` -> `/programmes`, `/sattvic-living`, `/integrative-wellness`, `/schedule-pricing`; `Learn` -> `/knowledge-centre`, `/workshops`; `Contact` -> `/contact`), `Pause Motion` / `Resume Motion` toggle, primary `Book a Session` CTA (`/book`), and mobile slide-over menu.
  - `Footer`: Deep Indigo (`#303653`) footer with brand statement, Gita 2.48 quote, sitemap navigation columns, placeholder contact details clearly marked pending launch, non-medical disclaimer, and all 5 legal policy links (`/legal/privacy`, `/legal/terms`, `/legal/cancellation-refund`, `/legal/health-disclaimer`, `/legal/health-consent`).
  - `PageShell({ children })`: Flex column layout combining `Header`, `<main>` landmark, and `Footer`.

- [ ] **Step 1: Write failing tests in `src/components/layout/LayoutChrome.test.tsx`**
  Test:
  1. `Header` renders `SAMATVA YOGA`, all navigation route links, `Book a Session`, and toggles `Pause Motion` / `Resume Motion` label on click.
  2. `Footer` renders all 5 legal links (`Privacy Policy`, `Terms`, `Cancellation & Refund`, `Health Disclaimer`, `Health Consent`) and does NOT contain `"Bring Balance Into Life"`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run src/components/layout/LayoutChrome.test.tsx`
  Expected: FAIL.

- [ ] **Step 3: Implement `Header.tsx`, `Footer.tsx`, `PageShell.tsx`, and `ScrollToTop.tsx`**

- [ ] **Step 4: Run test to verify it passes**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run`
  Expected: PASS.

---

### Task 5: Homepage Core Sections 1–6

**Files:**
- Create: [src/components/sections/HeroSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/HeroSection.tsx)
- Create: [src/components/sections/PhilosophySection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/PhilosophySection.tsx)
- Create: [src/components/sections/ThreePillarsSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/ThreePillarsSection.tsx)
- Create: [src/components/sections/ProgrammesSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/ProgrammesSection.tsx)
- Create: [src/components/sections/SattvicLivingSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/SattvicLivingSection.tsx)
- Create: [src/components/sections/IntegrativeWellnessSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/IntegrativeWellnessSection.tsx)

**Interfaces:**
- Consumes: `BRAND`, `MEDIA_ASSETS`, `PILLARS`, `PROGRAMMES`, `SESSION_ELEMENTS`, `SATTVIC_HABITS`, `SATTVIC_APPROACH`, `INTEGRATIVE_SCOPE` (`src/data/samatvaData.ts`); `MandalaCanvas`, `SamatvaTriad3D`, `TiltCard3D`, `SpatialVideoCard` (`src/components/three/`)
- Produces: Reusable, responsive section components used on both `HomePage` and dedicated inner pages (`AboutPage`, `ProgrammesPage`, `SattvicLivingPage`, `IntegrativeWellnessPage`).

- [ ] **Step 1: Implement Sections 1–3 (`HeroSection`, `PhilosophySection`, `ThreePillarsSection`)**
  - `HeroSection`: Eyebrow `ONLINE PERSONAL & GROUP SESSIONS · INDIA AND INTERNATIONAL`, H1 `Beyond the Mat — A Journey Towards Inner Balance`, 1 authentic photo (`/IMG-20261209-WA0056.jpg.jpeg`), 3D `MandalaCanvas` backdrop/accent, and two CTAs (`Explore Yoga Programmes` + `Book a Session`).
  - `PhilosophySection`: Shloka card (`समत्वं योग उच्यते`), `SamatvaTriad3D`, and `Our Voice` chips.
  - `ThreePillarsSection`: Emphasizes Pillar 1 (`Yoga & Inner Balance`) as Primary with `"Yoga stays first. The other two deepen it, never overshadow it."` banner.

- [ ] **Step 2: Implement Sections 4–6 (`ProgrammesSection`, `SattvicLivingSection`, `IntegrativeWellnessSection`)**
  - `ProgrammesSection`: 6 3D tilt cards for Programmes, 5 session element pills (`Asana`, `Pranayama`, `Mudra`, `Bandha`, `Meditation`), and the 4-video `SpatialVideoCard` practice gallery.
  - `SattvicLivingSection`: 6 habit cards + `Our Approach` panel + `"Draft scope · format, length & fees TBC"`.
  - `IntegrativeWellnessSection`: Honest Scope Matrix explicitly flagging `Academic exposure only` (Acupuncture, Panchakarma) and `Verification pending — not labeled Certified` (Pranic Healing), plus non-medical disclaimer bar.

- [ ] **Step 3: Verify TypeScript compilation**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx tsc --noEmit`
  Expected: Exit code 0 with no type errors.

---

### Task 6: Homepage Sections 7–10 & Interactive Schedule / Booking Modules

**Files:**
- Create: [src/components/booking/TimezoneSchedule.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/booking/TimezoneSchedule.tsx)
- Create: [src/components/booking/GroupBookingFlow.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/booking/GroupBookingFlow.tsx)
- Create: [src/components/booking/PersonalIntakeFlow.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/booking/PersonalIntakeFlow.tsx)
- Create: [src/components/sections/InstructorSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/InstructorSection.tsx)
- Create: [src/components/sections/HowToBeginSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/HowToBeginSection.tsx)
- Create: [src/components/sections/KnowledgeTestimonialsSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/KnowledgeTestimonialsSection.tsx)
- Create: [src/components/sections/ContactCtaSection.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/sections/ContactCtaSection.tsx)
- Test: [src/components/booking/BookingFlows.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/components/booking/BookingFlows.test.tsx)

**Interfaces:**
- Consumes: `timezone.ts`, `bookingRules.ts`, `MORNING_SLOTS_IST`, `PRICING_REFERENCES`, `INSTRUCTOR`, `ONLINE_CHECKLIST`, `KNOWLEDGE_TOPICS`
- Produces:
  - `TimezoneSchedule`: Live IST + auto-converted local timezone selector for morning slots (`4–5 AM`, `5–6 AM`, `6–7 AM IST`) + `Evening: To be announced`, plus draft ₹1,500 / ₹2,500 pricing reference cards with TBC warning.
  - `GroupBookingFlow({ onSwitchToPersonal?: (prefillCondition: string) => void })`: Interactive 6-step Group flow enforcing Health Consent, screening gate (routes condition-specific cases to Personal Intake), and payment verification lock before issuing preview `SMTV-XXXX` booking ID & Google Meet instructions.
  - `PersonalIntakeFlow({ initialConditionNote?: string })`: Interactive 6-step Personal suitability enquiry form submitting to `"Suitability Review Pending"` confirmation state.
  - Sections 7–10 (`InstructorSection`, `HowToBeginSection`, `KnowledgeTestimonialsSection`, `ContactCtaSection`).

- [ ] **Step 1: Write failing tests in `src/components/booking/BookingFlows.test.tsx`**
  Test:
  1. `TimezoneSchedule` renders IST morning slots (`4:00 AM – 5:00 AM IST`, etc.) and updates displayed local times when user selects `America/New_York`.
  2. `GroupBookingFlow` blocks instant booking and triggers `onSwitchToPersonal` prompt when the student toggles `"Yes, I have a condition-specific / therapeutic enquiry"` and submits Step 3.
  3. `GroupBookingFlow` keeps the booking unconfirmed until the student clicks `"Verify & Complete Preview Payment"`, after which it shows `SMTV-` preview confirmation + Google Meet setup notes.
  4. `PersonalIntakeFlow` submits student details and renders `"Suitability Review Pending"`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run src/components/booking/BookingFlows.test.tsx`
  Expected: FAIL.

- [ ] **Step 3: Implement booking modules (`TimezoneSchedule`, `GroupBookingFlow`, `PersonalIntakeFlow`) and Sections 7–10**

- [ ] **Step 4: Run tests to verify they pass**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run`
  Expected: PASS.

---

### Task 7: Dedicated Sitemap Pages, Legal Pages, Router Wiring & Full Verification

**Files:**
- Create: [src/pages/HomePage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/HomePage.tsx)
- Create: [src/pages/AboutPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/AboutPage.tsx)
- Create: [src/pages/InstructorPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/InstructorPage.tsx)
- Create: [src/pages/ProgrammesPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/ProgrammesPage.tsx)
- Create: [src/pages/SattvicLivingPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/SattvicLivingPage.tsx)
- Create: [src/pages/IntegrativeWellnessPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/IntegrativeWellnessPage.tsx)
- Create: [src/pages/SchedulePricingPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/SchedulePricingPage.tsx)
- Create: [src/pages/WorkshopsPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/WorkshopsPage.tsx)
- Create: [src/pages/KnowledgeCentrePage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/KnowledgeCentrePage.tsx)
- Create: [src/pages/BookPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/BookPage.tsx)
- Create: [src/pages/ContactPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/ContactPage.tsx)
- Create: [src/pages/LegalPage.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/pages/LegalPage.tsx)
- Modify: [src/App.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/App.tsx)
- Modify: [src/main.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/main.tsx)
- Test: [src/App.test.tsx](file:///home/hp-elitebook/webworld/Samtva/frontend/src/App.test.tsx)

**Interfaces:**
- Consumes: All layout, 3D, section, and booking components + `samatvaData.ts`.
- Produces: Complete route coverage for `/`, `/about`, `/instructor`, `/programmes`, `/sattvic-living`, `/integrative-wellness`, `/schedule-pricing`, `/workshops`, `/knowledge-centre`, `/book`, `/contact`, and `/legal/:slug` (`privacy`, `terms`, `cancellation-refund`, `health-disclaimer`, `health-consent`), plus fallback `*` route.

- [ ] **Step 1: Write failing route smoke tests in `src/App.test.tsx`**
  Test rendering `MemoryRouter` for `/`, `/about`, `/instructor`, `/programmes`, `/schedule-pricing`, `/workshops`, `/knowledge-centre`, `/book`, `/contact`, and all 5 `/legal/*` slugs without crashes and verifying each page's H1 heading.

- [ ] **Step 2: Implement all 12 page files, `src/App.tsx`, and wire `src/main.tsx`**
  - `KnowledgeCentrePage`: Interactive category filter across the 6 Knowledge Centre topics with readable starter guides/FAQs and editorial review badge (`"Evidence-aware, reviewed before publishing"`).
  - `WorkshopsPage`: Clear `"Upcoming Workshops & Events — Waitlist & Updates"` page respecting brief's `"if offered"` constraint.
  - `BookPage`: Reads `?mode=group|personal` query param, smoothly switches between `GroupBookingFlow` and `PersonalIntakeFlow` (preserving condition notes when redirected).

- [ ] **Step 3: Run full test suite and TypeScript + production build**
  Run: `export PATH="/home/hp-elitebook/.nvm/versions/node/v20.20.2/bin:$PATH" && npx vitest run && npm run build`
  Expected: All unit/component tests PASS and `npm run build` exits 0.

- [ ] **Step 4: Visual & interactive verification in browser (`superpowers:browser-testing`)**
  Start Vite dev server (`npm run dev -- --port 5173`), verify in browser subagent across desktop and mobile:
  - Header nav dropdowns, mobile menu, Footer & all 5 legal routes.
  - Hero 3D Mandala canvas, authentic images, and all 4 vertical yoga practice videos.
  - IST-to-local timezone converter, Group Booking payment lock + screening redirect, and Personal Intake flow.
