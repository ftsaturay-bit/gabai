# "Warm & airy" Visual Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every screen except the landing page one consistent "Warm & airy" look: white shadowed cards on cream, a new top bar and tab bar, segmented controls, wider pages, and a full-height map/list on "Saan pupunta".

**Architecture:** Restyle the shared pieces first (`@theme` tokens, `Card`, `Button`, `Chip`, a new `SegmentedControl`, `StepShell`, `StageProgress`, nav), then move each screen onto them in screen groups. A style-guard test (`tests/styleGuard.test.ts`) scans source files for the old hand-rolled patterns; each task adds its folders to the guard, so "consistent" is checked, not hoped.

**Tech Stack:** Next.js 16.2.4, React 19, Tailwind 4 `@theme`, lucide-react, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-12-warm-airy-polish-design.md`

## Global Constraints

- No behaviour, routing, data or copy changes; only class names and wrapper elements. All existing tests stay green.
- Landing page `app/page.tsx` is out of scope (held plan `docs/superpowers/plans/2026-12-12-landing-redesign.md`).
- Colours: cream bg `#f2ecdc`, card white `#ffffff`, maroon `#510400` (primary/active/headings), gold `#b07c39` (highlights), red `#b3261e` (emergency/urgent only).
- Card: radius 16–20px (`rounded-2xl`/`rounded-[20px]`), no border, shadow `0 4px 14px rgba(81,4,0,.08)`; hover lift on clickable cards `translateY(-1px)` + stronger shadow. Selected: white + 1.5px maroon outline + maroon title. Nested items inside a card: cream fill.
- Tap targets ≥ 44px; text contrast ≥ WCAG AA; all new motion disabled under `prefers-reduced-motion`.
- Page width: visit flow and Alaala `max-w-7xl`; long text keeps `max-w-[70ch]`.
- No new dependencies; no new image assets.
- After `npm run build`: `git checkout -- next-env.d.ts`. Never commit `.env.local`.

## Review Focus

1. Long facility names / many filters on "Saan pupunta" at desktop: the list panel must scroll inside its fixed height while "Susunod" stays visible at the panel bottom. (Task 3 browser check.)
2. Short desktop windows (e.g. 1280×720): map/list height must not drop below 480px or cut off "Susunod". (Task 3 browser check.)
3. Keyboard users on the segmented controls: focus ring visible, arrow-free Tab order works, `aria-pressed`/`aria-selected` preserved. (Task 1 guard: SegmentedControl keeps `aria-pressed`; Task 4 browser check for tabs.)
4. Phones 375px: horizontal overflow from wider shadows/outline or segmented rows. (Every task's browser check: `scrollWidth === innerWidth`.)
5. Reduced motion: hover lift and thumb slide must not animate. (Task 1: classes use `motion-safe:` prefixes; guard rule R4.)

## Style guard rules (tests/styleGuard.test.ts)

The test reads every `.tsx` file under a list `GUARDED` of folders/files and asserts, per file:
- **R1** `bg-brand-card` appears only in files under `components/ui/` (screens use `Card`/tokens instead).
- **R2** every className string containing `overflow-x-auto` or `overflow-y-auto` also contains `no-scrollbar`.
- **R3** no `max-w-5xl`.
- **R4** no `transition-transform`/`hover:-translate-y` without a `motion-safe:` prefix.
Failure message names the file and rule. Each task appends its folders to `GUARDED`.

---

### Task 1: Tokens and shared pieces

**Files:**
- Modify: `app/globals.css`, `components/ui/{Card,Button,Chip,StepShell,ConsentNotice,EmergencyBanner,ResultCard}.tsx`, `components/visit/StageProgress.tsx`
- Create: `components/ui/SegmentedControl.tsx`, `tests/styleGuard.test.ts`

**Interfaces:**
- Produces:
  - `@theme` tokens `--color-brand-surface: #ffffff`, `--shadow-card: 0 4px 14px rgba(81,4,0,.08)`, `--shadow-card-hover: 0 8px 22px rgba(81,4,0,.12)`; utilities `.no-scrollbar` (hides scrollbars, keeps scrolling) and `.fade-x` (mask-image fade on left/right edges).
  - `Card({ interactive?: boolean; selected?: boolean; tone?: 'surface' | 'cream'; className?, ...div props })` — `surface` = white + `shadow-card`; `cream` = nested cream fill, no shadow; `interactive` adds `motion-safe:` hover lift; `selected` adds maroon outline.
  - `cardClass(opts: { interactive?: boolean; selected?: boolean; tone?: 'surface' | 'cream' }): string` — same classes, for buttons/links that must look like cards.
  - `SegmentedControl<T extends string>({ options: { value: T; label: React.ReactNode }[]; value: T; onChange: (v: T) => void; ariaLabel: string; role?: 'tabs' | 'buttons' })` — pill track (cream/light-maroon), white thumb on the active option, `no-scrollbar fade-x` horizontal overflow; `role='tabs'` renders `tablist`/`tab` with `aria-selected`, default renders buttons with `aria-pressed`.
  - `Button` variants unchanged in name; `ghost` becomes white-surface outline. `Chip` restyled to white pill with shadow (kept for filters).
  - `StageProgress`: short rounded segments (maroon done/active, `brand-line` rest), labels unchanged.

- [ ] **Step 1: Write `tests/styleGuard.test.ts`** with rules R1–R4 and `GUARDED = ['components/ui', 'components/visit/StageProgress.tsx']`, plus a test `'SegmentedControl keeps aria-pressed and aria-selected'` that reads `components/ui/SegmentedControl.tsx` and expects both strings present.
- [ ] **Step 2: Run** `npx vitest run tests/styleGuard.test.ts` — Expected: FAIL (SegmentedControl file missing; current `Chip`/`ConsentNotice` overflow or card rules as applicable).
- [ ] **Step 3: Implement** tokens, utilities and components above.
- [ ] **Step 4: Run** `npm test` — Expected: all pass.
- [ ] **Step 5: Commit** — "Add Warm & airy tokens and shared pieces".

### Task 2: Top bar and tab bar

**Files:** Modify `components/nav/SiteHeader.tsx`, `components/nav/BottomNav.tsx`, `app/layout.tsx` (footer width only).

**Interfaces:** Consumes `NAV_ITEMS`, `isActive` (unchanged). Produces nothing new.

- Top bar (≥ md): translucent white (`bg-white/70 backdrop-blur`), hairline bottom border, height 64px; logo left; centred pill switch of the non-danger items (white thumb on `brand-soft` track, maroon text when active); right: Emergency as red outline pill (`border-brand-danger/40 text-brand-danger`, `Phone` icon).
- Tab bar (< md): white, `shadow-[0_-4px_14px_rgba(81,4,0,.06)]`, active tab = maroon pill behind icon with white icon; Emergency icon and label red, no solid red block.

- [ ] **Step 1:** Add `'components/nav'` to `GUARDED`; run `npx vitest run tests/styleGuard.test.ts` — Expected: PASS or FAIL only on rules this task fixes.
- [ ] **Step 2:** Implement both bars.
- [ ] **Step 3: Run** `npm test` — Expected: pass. Browser check at desktop and 375×812: active states on `/visit`, `/alaala`, `/emergency`; no overflow.
- [ ] **Step 4: Commit** — "Redesign top bar and tab bar".

### Task 3: Visit shell and Paghahanda

**Files:** Modify `components/visit/{VisitFlow,NewVisitButton}.tsx`, `components/visit/paghahanda/*.tsx`, `components/map/LeafletMap.tsx`, `components/ui/StepShell.tsx` (title-row slot only).

**Interfaces:** Consumes Task 1 pieces. Produces `StepShell` prop `aside?: React.ReactNode` rendered at the right of the title row on ≥ lg (used for the location pill).

- `VisitFlow` and its skeleton: `max-w-7xl`.
- `StepPupunta` (≥ lg): grid `minmax(0,1fr)_400px`, both columns height `max(480px, calc(100dvh - 15rem))`; map fills its column (`LeafletMap` accepts `height="100%"` — check current prop type and allow a string); list column is a white `Card` panel: `SegmentedControl` for sort + filter `Chip`, count, scrolling `ul` (`no-scrollbar`, bottom fade), and the step's Next button pinned at the panel bottom (move the existing Next action there on lg; keep StepShell's footer on phones). LocationBar shown via `aside` as a white pill on lg, unchanged above the map on phones.
- Facility items: `cardClass({ tone: 'cream', interactive: true, selected })`.
- `StepKailangan`, `StepPaano`, `StepDadalhin`, `StepKatagal`, `LocationBar`: replace hand-rolled cards with `Card`/`cardClass`; checklist rows on cream inside a white card.
- `LeafletMap` frame: `rounded-2xl shadow-card`, no border.

- [ ] **Step 1:** Add `'components/visit/VisitFlow.tsx'`, `'components/visit/NewVisitButton.tsx'`, `'components/visit/paghahanda'`, `'components/map'` to `GUARDED`; run guard — Expected: FAIL on R1/R2/R3 in `StepPupunta`, `StepKailangan`, `VisitFlow`, `LeafletMap`.
- [ ] **Step 2:** Implement.
- [ ] **Step 3: Run** `npm test` — Expected: pass.
- [ ] **Step 4: Browser check:** 1440×900 and 1280×720 — map and list panel same height (compare `getBoundingClientRect().height`), ≥ 480px, Susunod visible without page scroll, list scrolls with no visible scrollbar; 375×812 — map above list, no overflow; walk steps 1–5 once (behaviour unchanged).
- [ ] **Step 5: Commit** — "Apply Warm & airy to visit shell and Paghahanda".

### Task 4: Sa Konsulta and Pag-uwi

**Files:** Modify `components/visit/konsulta/*.tsx`, `components/visit/pag-uwi/*.tsx`, `components/visit/InstructionList.tsx`.

- Konsulta tabs → `SegmentedControl role="tabs"` keeping the existing `tabpanel`; tab content in white cards with `max-w-[70ch]` text.
- Pag-uwi: Buod as a white card with cream sub-sections; KumustaKaNa choices and IbahagiAngKaranasan chips/stars via `SegmentedControl`/`cardClass`; on ≥ lg, Pag-uwi sections in a two-column grid (Buod left, the other three right).
- InstructionList rows: cream items inside the parent card, category label as `SectionLabel`.

- [ ] **Step 1:** Add `'components/visit/konsulta'`, `'components/visit/pag-uwi'`, `'components/visit/InstructionList.tsx'` to `GUARDED`; run guard — Expected: FAIL on R2 (Konsulta tab row) at least.
- [ ] **Step 2:** Implement.
- [ ] **Step 3: Run** `npm test` — Expected: pass.
- [ ] **Step 4: Browser check:** tabs switch by click and keyboard (Tab + Enter), focus ring visible; rights/recall/scan states render; Pag-uwi at desktop two columns, 375 single column, no overflow.
- [ ] **Step 5: Commit** — "Apply Warm & airy to Sa Konsulta and Pag-uwi".

### Task 5: Alaala, Onboarding, Emergency, About

**Files:** Modify `components/alaala/*.tsx`, `app/alaala/page.tsx`, `app/alaala/[id]/page.tsx`, `app/onboarding/page.tsx`, `app/emergency/page.tsx`, `app/about/page.tsx`.

- Alaala: `max-w-7xl`; ProfileCard + stats in a row on ≥ lg; visit list as `cardClass({ interactive: true })` links in two columns on ≥ lg; search input as a white pill. Detail page: white cards, `max-w-[70ch]` text.
- Onboarding: choices via `cardClass({ interactive: true, selected })`.
- Emergency: hotline cards via `cardClass({ interactive: true })`, number in Outfit, red icon chip.
- About: white card sections, `max-w-[70ch]`.

- [ ] **Step 1:** Add `'components/alaala'`, `'app/alaala'`, `'app/onboarding'`, `'app/emergency'`, `'app/about'` to `GUARDED`; run guard — Expected: FAIL on R1 in `AlaalaList`, `app/emergency/page.tsx`.
- [ ] **Step 2:** Implement.
- [ ] **Step 3: Run** `npm test && npm run build` — Expected: all pass, exit 0; `git checkout -- next-env.d.ts`.
- [ ] **Step 4: Browser check (whole app):** at 375×812 and desktop, every screen: no horizontal overflow, no visible inner scrollbars, consistent cards; full flow onboarding → Paghahanda → Konsulta → Pag-uwi → Alaala once; no console errors. Reset viewport to desktop.
- [ ] **Step 5: Commit** — "Apply Warm & airy to Alaala, Onboarding, Emergency, About".
