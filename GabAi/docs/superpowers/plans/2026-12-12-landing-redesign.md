# Landing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the plain one-screen landing page with the "App showcase" design: a product hero with a tilted phone, then a scrolling pitch (steps, features, sourced figures, partners, closing CTA).

**Architecture:** All copy, figures, sources, hotlines and screenshot paths live in one tested data module (`lib/landing.ts`). Small presentational components in `components/landing/` read from it; `app/page.tsx` only assembles them and keeps today's Simulan routing. Screenshots are real app captures in `public/landing/`.

**Tech Stack:** Next.js 16.2.4 App Router, React 19, Tailwind 4 `@theme` brand tokens, `motion` (already installed), `next/image`, lucide-react, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-12-landing-redesign-design.md`

## Global Constraints

- Keep brand tokens (`brand-primary` #510400, `brand-bg` #f2ecdc, `brand-warning` gold #b07c39), Outfit headings, and the BlurText headline "Abot-kamay na" / "Alagang Tunay." (second line gold, `trigger="load"`, wrapper `div role="heading" aria-level={1}`).
- Simulan goes to `/visit` when hydrated and onboarded, else `/onboarding` (unchanged logic).
- Hotlines 911, 143, 1555 as `tel:` links — move the list from `app/emergency/page.tsx` into `lib/landing.ts` as `HOTLINES` and have the emergency page import it.
- Only the two figures from the spec, each rendered with its source link under it. No other statistics.
- All motion off under `prefers-reduced-motion` (use `useReducedMotion` from `motion/react`).
- Hero, Simulan and hotlines fully visible without scrolling at 375×812 (below the fixed mobile bottom nav).
- AGENTS.md: check `node_modules/next/dist/docs/` before using `next/image` props.
- After any `npm run build`: `git checkout -- next-env.d.ts`.

## Review Focus

1. Phone 375×812: Simulan or the hotlines pushed below the fold or under the bottom nav by the phone mockup — expect both visible on load. (Task 3 browser check.)
2. Reduced motion on: content stuck invisible because fade-in never runs — expect everything visible with no animation. (Task 2 browser check with emulated reduced motion.)
3. A screenshot path in `lib/landing.ts` that does not exist in `public/` — expect every path to exist. (Task 1 test.)
4. Horizontal overflow from the tilted phone or glow on narrow screens — expect `scrollWidth === innerWidth` at 375. (Task 3 browser check.)
5. "Paano ito gumagana" doing nothing — expect it to scroll to the steps section (`#paano`). (Task 3 browser check.)

---

### Task 1: Landing content data and screenshots

**Files:**
- Create: `lib/landing.ts`, `public/landing/{hero-map,recall,scan,alaala}.jpg`
- Modify: `app/emergency/page.tsx` (import `HOTLINES`)
- Test: `tests/landing.test.ts`

**Interfaces:**
- Produces:
  - `HOTLINES: { name: string; number: string; note: string }[]` (same 3 entries as the emergency page today)
  - `STEPS: { title: 'Paghahanda' | 'Sa Konsulta' | 'Pag-uwi'; example: string }[]`
  - `FEATURES: { title: string; body: string; image: string; alt: string }[]` — 4 entries in order Saan pupunta, Bilin ng doktor, Basahin ang lab result, Alaala Ko; `image` is a `/landing/*.jpg` path
  - `FIGURES: { value: string; label: string; source: string; url: string }[]`
  - `HERO_IMAGE = '/landing/hero-map.jpg'`

- [ ] **Step 1: Write the failing tests** in `tests/landing.test.ts`:
  - `FIGURES` has exactly 2 entries: `{value: '44.4%', url: 'https://psa.gov.ph/statistics/pnha'}` and `{value: '51.5%', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9126056/'}`, each with non-empty `label` and `source`.
  - `HOTLINES.map(h => h.number)` equals `['911', '143', '1555']`.
  - `STEPS.map(s => s.title)` equals `['Paghahanda', 'Sa Konsulta', 'Pag-uwi']`.
  - `FEATURES` has 4 entries with non-empty `alt`; for `HERO_IMAGE` and every `FEATURES[i].image`, `fs.existsSync(path.join('public', image))` is true.
- [ ] **Step 2: Run** `npx vitest run tests/landing.test.ts` — Expected: FAIL, cannot resolve `@/lib/landing`.
- [ ] **Step 3: Capture screenshots** with the built-in browser at 375×812 (mobile preset) against the dev server, using seeded localStorage: Saan pupunta with a location set and PGH selected (`hero-map.jpg`), Sa Konsulta "Sinabi ng doktor" with saved instructions (`recall.jpg`), "Resulta" with a scan explanation (`scan.jpg`), `/alaala` with 2–3 visits (`alaala.jpg`). Take each at full scale with the browser screenshot tool and copy the JPEG it saves into `public/landing/`. Reset viewport to desktop afterwards.
- [ ] **Step 4: Implement `lib/landing.ts`** with the values above (figure labels from the spec: "ng gastos sa kalusugan noong 2023 ay galing mismo sa bulsa ng mga pamilya" / "ng mga Pilipino ang may limitadong health literacy"; sources "PSA, Philippine National Health Accounts 2023" / "First National Health Literacy Survey, 2022"). Point `app/emergency/page.tsx` at `HOTLINES`.
- [ ] **Step 5: Run** `npm test` — Expected: all files pass.
- [ ] **Step 6: Commit** `lib/landing.ts tests/landing.test.ts public/landing app/emergency/page.tsx` — "Add landing content data and app screenshots".

### Task 2: Landing building blocks

**Files:**
- Create: `components/landing/Reveal.tsx`, `components/landing/PhoneFrame.tsx`

**Interfaces:**
- Consumes: nothing from Task 1.
- Produces:
  - `Reveal({ children, delay?: number, className?: string })` — client component; `motion.div` fading/rising 16px in with `whileInView`, `viewport={{ once: true, amount: 0.2 }}`; when `useReducedMotion()` is true renders a plain `div` (no initial hidden state). Both branches carry `data-reveal`.
  - `PhoneFrame({ src: string; alt: string; priority?: boolean; tilt?: boolean; className?: string })` — dark rounded frame (~9:19.5), `next/image` inside with `sizes="(min-width: 1024px) 320px, 240px"`; when `tilt` and motion allowed, rotate from -4° to 0° using `useScroll`/`useTransform` over the first 400px of page scroll.

- [ ] **Step 1:** Implement both components (presentational; no unit tests — Vitest runs in node without DOM).
- [ ] **Step 2: Run** `npx tsc --noEmit` — Expected: no errors.
- [ ] **Step 3: Commit** — "Add Reveal and PhoneFrame landing components". (Behaviour is checked in Task 3's browser check, including reduced motion.)

### Task 3: Assemble the landing page

**Files:**
- Create: `components/landing/{Hero,Steps,Features,Figures,Closing}.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: Task 1 data exports; Task 2 `Reveal`, `PhoneFrame`; `buttonClass` from `components/ui/Button`; `LogoLoop`, `BlurText`.
- Produces: `Hero({ href: string })`, `Closing({ href: string })`; `Steps` renders `<section id="paano">`.

- [ ] **Step 1: Implement sections per spec §1–6.** Hero: `grid lg:grid-cols-[1.1fr_0.9fr]`, gold chip, headline, promise line, Simulan + "Paano ito gumagana" (`href="#paano"`), hotline `tel:` links; PhoneFrame (`HERO_IMAGE`, `priority`, `tilt`) on the right on desktop, below and ≤ 220px wide on phones, with a gold radial glow (`overflow-hidden` on the section). Steps: three connected items with lucide icons. Features: alternating rows, PhoneFrame (no tilt) + text, each wrapped in `Reveal`. Figures: two large numbers, label, and `<a>` source link (`target="_blank" rel="noreferrer"`). Then LogoLoop (existing props), then Closing. `app/page.tsx` keeps the hydrated/onboarded `href` logic, removes the faded background photo, and renders the sections in order; add `scroll-smooth` on `html` only if not reduced-motion (use `scroll-behavior` via CSS `@media (prefers-reduced-motion: no-preference)` in `globals.css`).
- [ ] **Step 2: Run** `npm test && npm run build` — Expected: all pass, build exit 0; then `git checkout -- next-env.d.ts`.
- [ ] **Step 3: Browser check** (dev server): at 375×812 — Simulan and the three hotlines visible without scrolling and above the bottom nav; `document.documentElement.scrollWidth === innerWidth`; "Paano ito gumagana" moves to `#paano`; every section visible after scrolling; no console errors. At desktop width — two-column hero, phone tilts back as you scroll. Reduced motion cannot be emulated from the browser tools: confirm by reading `Reveal` that the reduced-motion branch renders a plain `div` with no hidden initial state, and confirm in the browser that after scrolling to the bottom every `[data-reveal]` element has computed opacity 1. Reset viewport to desktop.
- [ ] **Step 4: Commit** `components/landing app/page.tsx app/globals.css` — "Rebuild landing page as app showcase".
