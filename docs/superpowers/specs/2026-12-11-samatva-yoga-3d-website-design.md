# Samatva Yoga — 3D Animated Website Design

**Date:** 2026-12-11
**Workspace:** `/home/hp-elitebook/webworld/Samtva/frontend`
**Source Brief:** 23-page *Samatva Yoga Website Development Brief* (26 November 2026) + authentic photos & videos in `public/`

---

## 1. Intent & Why

Build a serene, interactive, 3D-animated web application for **Samatva Yoga** (*"समत्वं योग उच्यते — Beyond the Mat — A Journey Towards Inner Balance"*), founded by **Mahak Chaudhary**.

The site serves both **India and International** students seeking online live 1-to-1 and group yoga sessions via Google Meet, while integrating Samatva's three pillars—with **Yoga & Inner Balance** always first, deepened by **Sattvic Living & Lifestyle** and **Integrative Wellness & Traditional Self-Care**.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Translate every section, page, and policy from the 23-page brief into a cohesive multi-page 3D web experience.
- Use the authentic photos and 4 vertical practice videos from `public/` without generic stock clutter.
- Deliver calm, tactile 3D WebGL geometry and depth animations that elevate the brand while honoring Samatva's grounded, warm, thoughtful tone.
- Provide working **Option A** interactive previews: live IST-to-local timezone slot converter, draft/editable pricing reference cards, Group Class 6-step booking flow, and Personal Session 6-step suitability intake flow.

### Non-Goals
- No live backend database, real payment gateway (Razorpay/Stripe), automated email/WhatsApp dispatch, or Phase 2 features (student login, recordings library, recurring subscriptions). All bookings and forms operate as client-side interactive previews clearly marked as pending founder launch setup.

### Anti-Goals (Must Avoid per Brief)
- **Never** frame yoga as fitness/poses only or promise medical diagnoses, cures, or instant transformations.
- **Never** include the deprecated tagline *"Bring Balance Into Life"* beside the brand line, or add a colon/semicolon inside *"Beyond the Mat — A Journey Towards Inner Balance"*.
- **Never** label Pranic Healing as *"Certified"* or display unapproved certificate logos; **never** list Acupuncture or Panchakarma as offered services (show only as academic exposure).
- **Never** invent fake student testimonials (show an honest *"Student Reflections — Opening Soon"* section with consent notice).
- **Never** copy forest-green/cream/gold palettes; stick strictly to the brief's palette.

---

## 3. Visual System, Typography & 3D Motion Philosophy

### Color Palette (from Brief p. 15)
- **Deep Indigo (`#303653`):** Headings, primary navigation, dark contrast cards, footer ground.
- **Ivory (`#F5F0E7`):** Main page background and airy negative space.
- **Terracotta (`#C4775B`):** Primary CTAs, active highlights, accents, 3D orbital nodes.
- **Soft Sage (`#A9B4A0`):** Supporting sections, subtle borders, secondary cards.
- **Tonal Ink & Glass Variants:** Warm deep slate (`#23273D`) for body copy, translucent ivory/sage glass surfaces (`rgba(245, 240, 231, 0.78)` with `backdrop-blur-md`) for floating headers and 3D overlays.

### Typography
- **Display / Headings:** *Cormorant Garamond* (refined editorial serif matching the brief's calm wisdom).
- **Body / UI:** *Plus Jakarta Sans* (clean, readable, accessible hierarchy).
- **Devanagari Shloka:** *Noto Serif Devanagari* for `समत्वं योग उच्यते` and the `ॐ` emblem.

### 3D Animation Architecture (Serene, Breath-Paced Motion)
- **Hero WebGL Scene (`MandalaCanvas` via `@react-three/fiber` + `@react-three/drei`):**
  - A 3D sacred concentric mandala inspired by the PDF cover (nested rotating torus rings in Terracotta `#C4775B`, Soft Sage `#A9B4A0`, and Deep Indigo `#303653`, orbiting prana spheres, and a central gently breathing wireframe/glass geometry orb).
  - Subtle mouse-driven 3D camera parallax, scroll-linked rotation/depth, and a gentle 4-second inhale / 4-second exhale scale pulse (*Sama Vritti* breathing rhythm).
  - Graceful fallback + reduced-motion support (`prefers-reduced-motion`) and a subtle *"Pause Motion"* toggle in the UI for accessibility.
- **Philosophy 3D Orbital / Venn Triad (`SamatvaTriad3D`):**
  - Interactive 3D-tilting overlapping spheres/rings representing **Balance**, **Equanimity**, and **Steadiness** across body, mind, and everyday life.
- **3D Depth Cards & Spatial Video Practice Showcase:**
  - Perspective-tilting (`rotateX`/`rotateY`) cards for the Three Pillars, 6 Programmes, and 6 Sattvic Living habits using Framer Motion spring physics.
  - Custom 9:16 spatial portrait frames for the 4 authentic yoga videos with subtle depth elevation, play/pause + mute toggle, and posture labels.

---

## 4. Curated Media Asset Map (`public/`)

Only authentic, non-duplicate, unwatermarked files are rendered:

| Role | File in `public/` | Pose / Subject |
|---|---|---|
| **Homepage Hero Image** | `IMG-20261209-WA0056.jpg.jpeg` | Natarajasana (Dancer's Pose) against morning sun |
| **Founder Portrait (Instructor)** | `IMG-20261209-WA0108.jpg.jpeg` | Smiling close-up portrait in seated mermaid posture |
| **Practice Gallery / Pillar Visuals** | `IMG-20261209-WA0082.jpg.jpeg` | Crescent Lunge (Virabhadrasana I) |
| **Practice Gallery / Programmes** | `IMG-20261209-WA0090.jpg.jpeg` | Bakasana (Crow Pose) |
| **Practice Gallery / Programmes** | `IMG-20261209-WA0094.jpg.jpeg` | Seated heart-opening mermaid pose |
| **Practice Gallery / Lifestyle** | `IMG-20261209-WA0128.jpg.jpeg` | Anjaneyasana backbend |
| **Practice Gallery / Advanced** | `file_0000000002c482118c821502fc4cdad8.png` | Sirsasana (Headstand) on mat |
| **Video 1 (9:16)** | `VID-20261209-WA0062.mp4` | Natarajasana flow — *Balance & Focus* |
| **Video 2 (9:16)** | `VID-20261209-WA0150.mp4` | Anjaneyasana backbend flow — *Mobility & Breath* |
| **Video 3 (9:16)** | `VID-20261209-WA0153.mp4` | Vrksasana (Tree Pose) — *Grounding & Steadiness* |
| **Video 4 (9:16)** | `video_20261210_130624.mp4` | Vajrasana to Shashankasana — *Restorative Stillness* |

*Excluded intentionally:* `IMG-20261209-WA0084.jpg.jpeg` (exact duplicate of `WA0082`) and `IMG_20261210_122621.jpg.jpeg` (AI-watermarked edit of `WA0128`).

---

## 5. Approaches Considered & Chosen

1. **Vite + React + TypeScript + Three.js (`@react-three/fiber`) + Framer Motion + Tailwind CSS *(Chosen)***
   - Fast client-side multi-page routing (`react-router-dom`), true WebGL 3D mandala & depth scenes, instant timezone conversion and booking simulation, and clean static build output.
2. **Next.js (App Router) + Three.js + Tailwind**
   - Adds SSR complexity and unused server stubs since no backend database/payment keys exist yet.
3. **Pure CSS 3D & GSAP (No WebGL)**
   - Too flat; misses true 3D geometry, orbital lighting, and depth asked for by the user.

---

## 6. Site Map, Header, Footer & Page Architecture

### Header (Sticky Glassmorphic Navigation)
- Brand lockup: Sacred concentric SVG/3D-inspired mark + **SAMATVA YOGA** + subtle `समत्वं योग उच्यते` subtitle.
- Grouped responsive navigation + mobile drawer:
  - **Home** (`/`)
  - **About** dropdown: *About Samatva* (`/about`), *Meet the Instructor* (`/instructor`)
  - **Offerings** dropdown: *Yoga Programmes* (`/programmes`), *Sattvic Living* (`/sattvic-living`), *Integrative Wellness* (`/integrative-wellness`), *Schedule & Pricing* (`/schedule-pricing`)
  - **Learn** dropdown: *Knowledge Centre* (`/knowledge-centre`), *Workshops & Events* (`/workshops`)
  - **Actions:** *Contact* (`/contact`) + prominent Terracotta CTA button **Book a Session** (`/book`).

### Footer (Deep Indigo `#303653` Ground)
- Brand statement (*Beyond the Mat — A Journey Towards Inner Balance*), shloka quote, quick sitemap links across *About / Offerings / Learn / Take Action*, draft founder contact placeholder (`hello@samatvayoga.in — placeholder pending launch`), and **all 5 required legal & safety links**:
  - Privacy Policy (`/legal/privacy`)
  - Terms of Service (`/legal/terms`)
  - Cancellation & Refund Policy (`/legal/cancellation-refund`)
  - Health Disclaimer (`/legal/health-disclaimer`)
  - Health Consent (`/legal/health-consent`)
- Clear footer notice reminding visitors that Yoga and wellness guidance do not replace medical diagnosis or treatment.

### Homepage — All 10 Sections (Top to Bottom per Brief p. 12)
1. **Hero:** Eyebrow *"ONLINE PERSONAL & GROUP SESSIONS · INDIA AND INTERNATIONAL"*, H1 *"Beyond the Mat — A Journey Towards Inner Balance"*, concise subtitle, two CTAs (*Explore Yoga Programmes* + *Book a Session*), single authentic hero photo (`WA0056`), and interactive 3D WebGL Mandala canvas behind/beside it.
2. **Philosophy & Meaning of Samatva:** Shloka `समत्वं योग उच्यते` (Bhagavad Gita 2.48), interactive 3D triad of *Balance · Equanimity · Steadiness*, and Our Voice values (*Grounded, Warm, Thoughtful, Clear, Inclusive, Rooted in Indian wisdom*).
3. **Three Pillars, One Journey:** Highlighted primary card for *Yoga & Inner Balance*, paired with *Sattvic Living & Lifestyle* and *Integrative Wellness & Traditional Self-Care*, emphasizing *"Yoga stays first. The other two deepen it, never overshadow it."*
4. **Explore Yoga Programmes + Practice Video Showcase:** Interactive 3D cards for all 6 programmes (*Personal Yoga, Group · Beginner, Group · Regular, Group · Advanced, Pranayama & Meditation, Therapeutic Enquiry*), session element pills (*Asana, Pranayama, Mudra, Bandha, Meditation*), plus the 4 vertical practice videos in 3D spatial frames.
5. **Sattvic Living, Beyond the Mat:** 6 daily habit cards (*Daily rhythm / Dinacharya, Mindful food, Movement, Sleep & rest, Emotional steadiness, Mindful habits*) + *"Our Approach"* (practical, non-judgmental, no rigid single diet).
6. **Integrative Wellness (Honest About Scope):** Scope status table distinguishing *Currently offered / Educational guidance* vs. *Academic exposure only* (Acupuncture, Panchakarma) vs. *Certification pending* (Pranic Healing — never marked "certified"), plus explicit non-medical disclaimer banner.
7. **Meet the Instructor:** **Mahak Chaudhary**, Founder & Yoga Instructor, portrait (`WA0108`), *M.A. Indigenous & Traditional Therapy — Dev Sanskriti Vishwavidyalaya, Haridwar (pursuing)*, academic training chips, and teaching approach summary.
8. **How to Begin (Two Ways to Book + Online Class Setup):** Visual 6-step flow toggle between **Group Classes** (Choose level → Pick batch → Register + Health Consent → Payment preview → Verified Confirmation → Link & reminder) and **Personal Sessions** (Intake form → Suitability review → Plan/slot/fee proposal → Accept & Pay → Confirmation → Follow-up), plus the 5 Google Meet essentials (*Device, Internet, Quiet space, Mat, Water*).
9. **Knowledge Centre & Genuine Reflections:** 6 Knowledge Centre topic cards (*Yoga & Pranayama, Sattvic Living, Daily Routine, Indian Knowledge Systems, Traditional Self-Care, Diet & Lifestyle*) with readable sample starter guides/FAQs, paired with an honest *"Student Reflections — Coming Soon (Published only with written permission)"* section.
10. **Contact + Final Booking CTA:** Quick enquiry form + timezone-aware booking shortcut leading directly into `/book`.

### Dedicated Routes (All Sitemap Pages)
- Every item in the header and footer resolves to a dedicated, full-content page sharing the consistent header, 3D subtle ambient backdrop, and footer—including interactive filters on `/knowledge-centre`, full IST/local schedule & draft ₹1,500 / ₹2,500 reference tiers on `/schedule-pricing`, interactive multi-step booking tabs on `/book`, and complete drafted policy documents on all 5 `/legal/*` routes.

---

## 7. Option A Interactive Workflows & State

1. **IST-to-Local Timezone Converter (`Schedule & Pricing` & `Book a Session`):**
   - Displays brochure slots (**4:00–5:00 AM IST**, **5:00–6:00 AM IST**, **6:00–7:00 AM IST**, plus **Evening: To Be Announced**).
   - Auto-detects visitor's browser timezone (`Intl.DateTimeFormat().resolvedOptions().timeZone`) and shows exact converted local times (e.g., London, New York, Dubai, Singapore, Sydney, or custom dropdown), with a subtle *"Draft timetable — confirm live batch availability"* pill.
2. **Draft Pricing Reference (Editable Config):**
   - Clean centralized `src/data/samatvaData.ts` configuration showcasing the brief's ₹1,500 and ₹2,500 planning reference tiers alongside *"Draft Reference · Currency, billing cycle & batch capacity TBC by founder"* labeling.
3. **Group Class 6-Step Booking Preview (`/book?mode=group`):**
   - Step 1: Select level (*Beginner, Regular, Advanced, Pranayama & Meditation*).
   - Step 2: Pick batch (shows both IST and auto-converted local time).
   - Step 3: Registration details + mandatory **Health Consent** checkbox & condition screening question (if a medical condition is flagged, automatically routes/advises switching to *Personal Suitability Enquiry* per p. 17 *"No instant auto-accept for condition-specific cases"*).
   - Step 4: Online Payment Preview step (explicitly enforces *"Never confirm before payment is verified"* — confirmation screen only unlocks after completing simulated payment verification).
   - Step 5–6: Generated preview Booking ID (`SMTV-XXXX`), Google Meet joining instructions, and class-prep checklist.
4. **Personal Session Intake & Suitability Review (`/book?mode=personal`):**
   - Multi-field intake form capturing goals, experience, preferred IST/local window, and any health conditions/limitations.
   - Submits to a clear **"Suitability Review Pending"** confirmation state explaining the 6-step proposal flow (Mahak reviews suitability → proposes plan, slot & fee → student accepts & pays → Google Meet link issued).

---

## 8. Technical Stack & File Organization

- **Framework:** Vite 5 + React 18 + TypeScript
- **Routing:** `react-router-dom` v6
- **3D Engine:** `three`, `@types/three`, `@react-three/fiber` (v8 for React 18 compatibility), `@react-three/drei` (v9)
- **Motion & Icons:** `framer-motion`, `lucide-react`
- **Styling:** `tailwindcss`, `postcss`, `autoprefixer`
- **Planned Structure:**
  - `src/data/samatvaData.ts` — Centralized brand copy, programmes, schedule slots, draft pricing, credentials, scope statuses, media manifest, Knowledge Centre articles, and legal policies.
  - `src/utils/timezone.ts` — Pure IST-to-local time conversion utilities.
  - `src/components/three/` — `MandalaCanvas.tsx`, `SamatvaTriad3D.tsx`, `TiltCard3D.tsx`, `SpatialVideoCard.tsx`.
  - `src/components/layout/` — `Header.tsx`, `Footer.tsx`, `PageShell.tsx`, `ScrollToTop.tsx`.
  - `src/components/sections/` — All 10 homepage sections + reusable `BookingFlows.tsx`, `TimezoneSchedule.tsx`.
  - `src/pages/` — `HomePage.tsx`, `AboutPage.tsx`, `InstructorPage.tsx`, `ProgrammesPage.tsx`, `SattvicLivingPage.tsx`, `IntegrativeWellnessPage.tsx`, `SchedulePricingPage.tsx`, `WorkshopsPage.tsx`, `KnowledgeCentrePage.tsx`, `BookPage.tsx`, `ContactPage.tsx`, `LegalPage.tsx`.

---

## 9. Verification & Testing Plan

- **Typecheck & Production Build:** `npm run build` (`tsc && vite build`) passes with 0 errors.
- **Unit Checks:** Verify `timezone.ts` IST-to-local conversions across multiple timezones and booking validation rules (condition-specific flag redirects out of instant group auto-confirm).
- **Browser Visual & Functional Verification:** Start Vite dev server and inspect rendered pages in headless browser across desktop & mobile viewports:
  - Header & dropdown navigation, Footer & all 5 legal routes.
  - WebGL 3D Mandala canvas rendering without console/WebGL errors.
  - All 7 authentic photos + 4 videos loading cleanly from `/...`.
  - Group & Personal booking interactive flows + timezone switcher.
