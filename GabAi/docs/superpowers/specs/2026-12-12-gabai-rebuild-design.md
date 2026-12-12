# GabAI screen rebuild — design

Date: 2026-12-12
Status: draft, waiting for approval

## Why

GabAI was built for InnOlympics 2026. The idea and the flow are good: one patient goes
through preparing for a visit, the consultation itself, and going home. The way it was
built lets that flow down. Some features are fake, some buttons save nothing, the pages
save and read data in different places, and the screens are hard to change. The goal is
a version where a judge, or a real patient on a phone, can go through one whole visit
without anything faking, dead-ending, or switching language halfway through.

## What we found (what's working today, 2026-12-12)

Works and stays: `/api/classify` (rule-based fallback), `/api/commute` (OSRM route plus
LTFRB fares), `/api/gemini/rights`, `/api/gemini/recall`, `/api/gemini/followup`, the
facility, conditions, services and PGH data files, and the Leaflet map.

Broken or fake:
- Lab scan is fake: it waits, then shows a hardcoded `SCAN_RESULT` (`during/page.tsx:642`).
- Recall's "Ito na, tama na" button only shows `alert()`.
- `/api/classify` reads `GEMINI_API_KEY`, but the project sets `GABAI_GEMINI_KEY`, so the AI never runs.
- The diagnosis result is saved to the store but never shown on screen.
- Alaala reads `carePlan.recommendedFacility`, which is never filled in. Bago saves `selectedFacility` instead.
- `classification.risk` is typed `'none'|'moderate'|'high'`, but the API returns care-level text like "Primary/Secondary".
- The dashboard shows made-up numbers. The dashboard, Emergency and About pages aren't in the menu.
- The two "Get Started" buttons go to different places.
- The app calls itself a PWA, but there's no manifest and `next-pwa` isn't set up.
- Styling is split three ways: inline styles, per-page `<style>` blocks, and a 919-line `globals.css`. Tailwind 4 is installed but barely used.
- Scrolling over the map zooms the map instead of moving the page.

## Goals

1. One visit flow at `/visit` with three stages, one step per screen, and Next/Back.
2. Every visible control does something real, or it's removed.
3. One data shape for a visit. Every screen reads and writes the same fields.
4. One styling method (Tailwind with the current colors), built from small shared components.
5. Consistent Filipino/Taglish wording, with the new names below.
6. Works well on a phone first (about 375px wide), and also on desktop.

## Non-goals

- New AI features beyond making the lab scan real.
- Accounts, login, or syncing between devices (Firebase stays unused; data stays on the device).
- Offline mode.
- Changing the facility data, fare rules, or Gemini prompts, apart from fixing bugs.
- A new visual identity. Colors, logo and fonts stay.

## Anti-goals (it fails even if it "works" if…)

- Any screen shows fake or sample results as if they were real.
- A patient loses data they entered by going Back or reloading the page.
- An emergency case gets buried: urgent risk must always show the Emergency option.

## Approaches considered

- **A. Rebuild the screens, keep the engine (chosen).** Keep the API routes, data files,
  map logic and store; clean up the store's data shape; rewrite every screen as small
  shared components in Tailwind, using React Bits where it helps. More up-front work, but
  the hard logic carries over, and later changes and renames are easy.
- **B. Fix in place.** Patch each broken feature inside the current page files. Faster
  to a first visible result, but keeps the 900-line files and three styling methods, so
  every later change stays slow.

Chosen because the problems are in how the screens are built, not in the engine.

## Names (Claude's proposal — you can change any of them)

| Today | New | Why |
|---|---|---|
| Navigator / Before · During · After | **Bisita** with **Paghahanda · Sa Konsulta · Pag-uwi** | Says what's happening at each stage, not just the time |
| What do you need? | **Ano ang kailangan mo?** | One language across the flow |
| Locate a Facility | **Saan pupunta** | |
| Travel & Gastos | **Paano pumunta** (shows fare) | |
| Requirements Checklist | **Ano ang dadalhin** | |
| Time & Experience Estimations | **Gaano katagal** | |
| Karapatan Mo | **Karapatan Mo** (kept) | Already clear |
| Ano ang Narinig Mo | **Ano ang Sinabi ng Doktor** | Clearer about what to record |
| I-scan ang Lab Report | **Ipaliwanag ang Resulta** | Says what you get, not the action |
| Buod ng Iyong Bisita | **Buod ng Bisita** | |
| Susunod na Hakbang | **Susunod na Hakbang** (kept) | |
| Okay Ka Pa Ba? | **Kumusta Ka Na?** | |
| Community Experience Log | **Ibahagi ang Karanasan** | |
| Alaala Ko | **Alaala Ko** (kept) | |
| Emergency | **Emergency** (kept) | Everyone recognizes it; it has to be instant |

The language setting from onboarding (Filipino / Taglish / English) stays as a profile
field that's passed to the AI routes, as today. Screen labels are written in one voice,
Filipino-first. Full English screen labels are out of scope.

## Structure

```
/              Landing. One "Simulan" button → /onboarding first time, else /visit
/onboarding    2 steps: city, PhilHealth status (language defaults to Taglish)
/visit         The visit flow (one active visit at a time)
   ?stage=paghahanda&step=kailangan|pupunta|paano|dadalhin|katagal
   ?stage=konsulta&tab=karapatan|sinabi|resulta
   ?stage=pag-uwi
/alaala        History list + profile; tap a visit to see its details
/alaala/[id]   One past visit, read-only (reuses the Pag-uwi summary parts)
/emergency     Hotlines (911, 143, 1555) as tap-to-call
/about         Kept, linked from the footer
/dashboard     Removed
/navigator/*   Redirect to the matching /visit stage
```

The stage and step live in the URL, so Back works and a reload lands on the same screen.

**Menu:** Bisita · Alaala · Emergency. On phones it's a bottom tab bar, with Emergency in
red. On desktop it's the current top bar.

## Screens

**Header of `/visit`:** a progress bar with the three stages and the current step.

**Paghahanda (one step per screen):**
1. *Ano ang kailangan mo?* Pick "May diagnosis ako" or "Kailangan ko ng serbisyo", type
   it, and get a result card (title, department, care level). If the result needs urgent
   care, a red banner links to Emergency.
2. *Saan pupunta.* Set your location (GPS, search, or tap the map), see a ranked list of
   facilities with filters, and pick one. The map no longer swallows page scrolling (it
   zooms only with ctrl/pinch or after a tap).
3. *Paano pumunta.* The commute legs, total fare and time, and the route map.
4. *Ano ang dadalhin.* The checklist; ticks are saved.
5. *Gaano katagal.* PGH estimates when they exist; otherwise a plain "Wala pang datos para
   sa pasilidad na ito" with no fake numbers. The "Pumunta na" button moves to Sa Konsulta.

**Sa Konsulta (three tabs):**
- *Karapatan Mo:* as today, made once and kept with the visit (not fetched again on every view).
- *Ano ang Sinabi ng Doktor:* record or type, review the sorted instructions, and "I-save"
  really saves them to the visit (toRemember, encounterLog, referral).
- *Ipaliwanag ang Resulta:* take a photo or upload an image, which goes to a new
  `/api/gemini/scan` route (Gemini vision). It returns a plain-language explanation and any
  values outside the normal range, which are saved to `documentScans`. There's a read-aloud
  button. On failure it shows a clear error, never a canned result.

**Pag-uwi (one scrolling page, as today):** Buod ng Bisita, Susunod na Hakbang (only when a
referral was detected), Kumusta Ka Na? (calls followup), and Ibahagi ang Karanasan (saved
to the visit). A "Tapusin ang Bisita" button marks the visit complete and goes to Alaala.

## Data (store)

One `Visit` shape replaces the mix of `carePlan` and loose fields. Every screen reads it:

```
Visit {
  id, createdAt, updatedAt, status: 'paghahanda'|'konsulta'|'pag-uwi'|'tapos'
  need: { type: 'diagnosis'|'service', text, result?: { title, department, careLevel, urgent: boolean } }
  location?: { lat, lng, label? }
  facility?: { id, name, address, lat, lng, type }      // a copy, not `any`
  commute?: { totalTime, totalFare, legs[], geometry? }
  checklist: Record<string, boolean>
  rights?: { right, how, article }[]
  instructions: { category, text, confidence }[]
  referral?: { specialty, reason }
  scans: { explanation, flags[], scannedAt }[]
  followUp?: { status, advice, urgency }
  feedback?: { waitTime, doctorHelpful, turnedAway, rating }
}
```

The store gets `version: 2` with a migrate step that converts saved v1 encounters, so
existing test data in a browser isn't lost.

## Engine fixes kept with the rebuild

- All AI routes read one env var, `GABAI_GEMINI_KEY`, through a shared helper.
- `/api/classify` returns `urgent` as a true/false value and a `careLevel` text,
  replacing the overloaded `risk` field.
- The Gemini model name lives in one place (currently `gemini-2.5-flash`). The retired
  1.5/2.0 fallbacks in classify and health are removed.
- Add `app/manifest.ts` (name, icons, colors) so the app is installable. Remove the unused
  `next-pwa` dependency.

## Building blocks

- Tailwind 4 theme tokens for the current colors (maroon `#510400`, cream background) and
  fonts (Outfit for headings, Inter for body), defined once in `globals.css`.
- Shared components in `components/`: StageProgress, StepShell (title, body, Next/Back),
  Card, Button, Chip, ResultCard, EmergencyBanner, BottomNav.
- React Bits (through the shadcn registry, `@react-bits/*-TS-TW`): used sparingly, for
  example a text reveal on landing and step headings and a soft transition between steps.
  No heavy WebGL effects on the visit screens, which need to stay fast on cheap phones.
- The old `globals.css` rules and inline styles are deleted as their screens are replaced.

## Calls made while reviewing (Claude's, correctable)

- **When a result is "urgent":** the classifier marks it urgent when the matched condition or
  care level points to Emergency/ER (for example chest pain or difficulty breathing). Urgent
  results show the red Emergency banner on every Paghahanda step.
- **One active visit:** starting a new visit while one is open asks "Tapusin o itapon ang
  kasalukuyang bisita?" first.
- **Consent before upload:** the lab scan asks for the same one-time consent the voice
  recorder already uses before sending an image to Gemini. Images aren't stored; only the
  explanation is.
- **Tests:** add Vitest for the parts with logic (store migration, classify urgency, the
  scan route's response parsing). Screens are checked in the browser at phone size.

## Left to the builder

- Exact component breakdown and file names inside `components/`.
- Which React Bits components to use, within "sparingly" above.
- Copy for helper text and error messages, in the same Filipino-first voice.
- The order of work, as long as the app still builds after each step.

## Done means

- `npm run build` passes.
- One full visit can be done in the browser at phone size: every step and tab, the lab
  scan with a real image, saving, and the visit showing up correctly in Alaala.
- No `alert()`, no hardcoded results, and no page left over that isn't in the menu or footer.
