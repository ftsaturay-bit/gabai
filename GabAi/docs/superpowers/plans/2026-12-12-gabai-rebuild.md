# GabAI Screen Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild GabAI's screens into one `/visit` flow (Paghahanda · Sa Konsulta · Pag-uwi) where every control is real, all screens share one data shape, and styling is one Tailwind system.

**Architecture:** Keep the engine (API routes, data files, fare and route logic), moved into `lib/`. The logic is pulled out of the 900-line pages into small tested modules (`lib/visit`, `lib/classify`, `lib/facilities`, `lib/gemini`). Screens are rebuilt as small client components under `components/` and `app/visit/`. The stage and step live in the URL.

**Tech Stack:** Next.js 16.2.4 (App Router, Turbopack), React 19.2, TypeScript, Tailwind 4, Zustand 5 (persist), Leaflet 1.9.4 via CDN, Gemini REST (`gemini-2.5-flash`), Vitest, React Bits via shadcn registry (`@react-bits/*-TS-TW`).

**Spec:** `docs/superpowers/specs/2026-12-12-gabai-rebuild-design.md`

## Global Constraints

- Read the relevant guide in `node_modules/next/dist/docs/` before using a Next API (AGENTS.md). Client components that call `useSearchParams` must sit inside `<Suspense>`.
- One env var for AI: `GABAI_GEMINI_KEY`. One model constant: `gemini-2.5-flash`.
- Colors: maroon `#510400`, keep the existing cream background value from `globals.css` `--bg`. Fonts: Outfit (headings) and Inter (body).
- Screen copy is Filipino-first in one voice, using the spec's names exactly: Bisita; Paghahanda · Sa Konsulta · Pag-uwi; Ano ang kailangan mo? / Saan pupunta / Paano pumunta / Ano ang dadalhin / Gaano katagal; Karapatan Mo / Ano ang Sinabi ng Doktor / Ipaliwanag ang Resulta; Buod ng Bisita / Susunod na Hakbang / Kumusta Ka Na? / Ibahagi ang Karanasan; Alaala Ko; Emergency.
- No `alert()`, no hardcoded results presented as real, no inline `style={{}}` in new code except for computed values (for example a map height).
- Data stays on the device (Zustand persist, key `gabai-storage`). Firebase is not used.
- React Bits: only text reveals and step transitions; no WebGL components on `/visit`.
- Phone-first: every screen checked at 375×812.
- `npm run build` must pass at the end of every task.

## Review Focus

1. **A visit saved by the old app (v1) in localStorage.** It must open in Alaala with its symptoms, facility and instructions. Tested in Task 3 (`migrates a v1 encounter with selectedFacility`).
2. **Gemini returns JSON wrapped in ```json fences, or not JSON at all.** Routes must return a clear error, never crash or pass raw text through. Tested in Task 1 (`parseGeminiJson`).
3. **A typed need that matches nothing** (for example "asdf"). Step 1 shows "Hindi namin ito nakilala" with a way to continue to Saan pupunta unfiltered. Never a blank card. Tested in Task 2 (`returns null for unknown text`) and checked in Task 9.
4. **An unknown `stage`/`step` in the URL, or opening `/visit` with no active visit.** Go to the first step of the visit's current stage, or start a new visit. Never a blank screen. Tested in Task 7 (`parseVisitLocation`).
5. **Location denied or GPS unavailable.** Saan pupunta must still work through search or tapping the map, with a message instead of a hang. Checked in Task 9.

---

## File Structure

```
lib/
  gemini.ts               GEMINI_MODEL, getGeminiKey(), callGeminiJson(), parseGeminiJson()
  classify.ts             classifyLocal(), isUrgent(), NeedResult type
  visit.ts                Visit types, newVisit(), migrateEncounterV1()
  store.ts                Zustand store v2 (replaces current)
  visitNav.ts             STAGES, STEPS, parseVisitLocation(), visitHref()
  facilities/rank.ts      rankFacilities(), SECONDARY_FILTERS, PrimarySort
  data/conditions.ts      moved from app/navigator/before/
  data/services.ts        moved
  data/facilities.ts      moved (app/navigator/before/facilities.ts)
  data/pghEstimates.ts    moved
  data/checklist.ts       PGH_DOCS, GENERAL_DOCS, buildChecklist() (pulled from DocumentChecklist.tsx)
  audioHelpers.ts         kept
app/api/
  classify/route.ts       uses lib/classify + lib/gemini
  commute/route.ts        kept
  geocode/route.ts        new: Nominatim proxy
  gemini/{rights,recall,followup}/route.ts  use lib/gemini
  gemini/scan/route.ts    new
  health/route.ts         uses lib/gemini
app/
  layout.tsx              new header + BottomNav
  page.tsx                landing
  manifest.ts             new
  onboarding/page.tsx
  visit/page.tsx          Suspense + VisitFlow
  alaala/page.tsx, alaala/[id]/page.tsx
  emergency/page.tsx, about/page.tsx
components/
  ui/                     Button, Card, Chip, StepShell, ResultCard, EmergencyBanner, ConsentNotice
  nav/                    SiteHeader, BottomNav
  visit/                  VisitFlow, StageProgress
  visit/paghahanda/       StepKailangan, StepPupunta, StepPaano, StepDadalhin, StepKatagal
  visit/konsulta/         TabKarapatan, TabSinabi, TabResulta
  visit/pag-uwi/          PagUwi, Buod, SusunodNaHakbang, KumustaKaNa, IbahagiAngKaranasan
  map/LeafletMap.tsx      shared map (load CDN once, markers, polyline, ctrl-to-zoom)
tests/                    Vitest specs, mirroring lib/
```

Deleted at the end: `app/navigator/**`, `app/history/`, `app/dashboard/`, `app/components/Sidebar.tsx`, `data/facilities.ts` (unused duplicate), `fix_fac.js`, unused rules in `globals.css`, `next-pwa` and `firebase` deps, `lib/firebase.ts`.

---

### Task 1: Test setup and shared Gemini helper

**Files:**
- Create: `vitest.config.ts`, `lib/gemini.ts`, `tests/gemini.test.ts`
- Modify: `package.json` (add `vitest` dev dep, script `"test": "vitest run"`), `app/api/gemini/rights/route.ts`, `app/api/gemini/recall/route.ts`, `app/api/gemini/followup/route.ts`, `app/api/health/route.ts`

**Interfaces:**
- Produces:
  - `GEMINI_MODEL = 'gemini-2.5-flash'`
  - `getGeminiKey(): string | null`, which reads `process.env.GABAI_GEMINI_KEY` trimmed, or null when empty
  - `parseGeminiJson<T>(raw: string): T`, which strips a leading/trailing ```json / ``` fence and throws `GeminiParseError` on invalid JSON
  - `callGeminiJson<T>(parts: GeminiPart[], opts?: { temperature?: number }): Promise<T>`, where `GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } }`. It throws `GeminiConfigError` with no key and `GeminiApiError(message, status)` when the response isn't ok.

- [ ] **Step 1:** `npm i -D vitest` and add `vitest.config.ts` with `resolve.alias { '@': path.resolve(__dirname) }` and `test.environment: 'node'`.
- [ ] **Step 2: Write failing tests** in `tests/gemini.test.ts`:
  - `parseGeminiJson('{"a":1}')` → `{ a: 1 }`
  - `parseGeminiJson('```json\n{"a":1}\n```')` → `{ a: 1 }`
  - `parseGeminiJson('Sorry, I cannot')` throws `GeminiParseError`
  - `getGeminiKey()` returns `null` when `GABAI_GEMINI_KEY` is `'  '` and `'k'` when it is `' k '`
  - `callGeminiJson` with a mocked `fetch` (`vi.stubGlobal`) returning `{ candidates:[{content:{parts:[{text:'{"ok":true}'}]}}] }` resolves `{ ok: true }`. The URL it calls contains `models/gemini-2.5-flash:generateContent`, and the body has `generationConfig.responseMimeType === 'application/json'`.
- [ ] **Step 3:** `npm test`: expect FAIL (module not found).
- [ ] **Step 4:** Implement `lib/gemini.ts`.
- [ ] **Step 5:** `npm test`: expect PASS.
- [ ] **Step 6:** Switch rights/recall/followup to `callGeminiJson`. Keep each prompt text unchanged. On `GeminiConfigError` return 500 `{ error: 'Walang API key' }`; on parse or API errors return 502 `{ error: 'Hindi makausap ang AI ngayon. Subukan ulit.' }`. Rewrite `health/route.ts` to call `GEMINI_MODEL` only (drop the 1.5/2.0 list).
- [ ] **Step 7:** With the dev server running, `curl -s -X POST localhost:3000/api/gemini/followup -H 'content-type: application/json' -d '{"followUpStatus":"same","symptoms":"ubo"}'` returns JSON with `message`, and `curl -s localhost:3000/api/health` returns `"status":"ok"`.
- [ ] **Step 8:** `npm run build` passes. Commit: `Add shared Gemini helper and Vitest`.

### Task 2: Classifier with urgency

**Files:**
- Create: `lib/classify.ts`, `tests/classify.test.ts`, `lib/data/conditions.ts`, `lib/data/services.ts` (moved with `git mv`; update their importers, including `import { type ServiceType } from './services'` in `app/navigator/before/facilities.ts` and `page.tsx`)
- Modify: `app/api/classify/route.ts`

**Interfaces:**
- Consumes: `callGeminiJson`, `getGeminiKey`, `GeminiConfigError` (Task 1)
- Produces:
  - `type NeedType = 'diagnosis' | 'service'`
  - `interface NeedResult { title: string; department: string; careLevel: string; urgent: boolean; source: 'ai' | 'local' }`
  - `classifyLocal(type: NeedType, text: string): NeedResult | null` (the current `localClassify` matching order, unchanged)
  - `isUrgent(condition: { tags: string[]; careLevel: string } | null, text: string): boolean`. It's true when tags include `'Emergency'`, when careLevel contains `ER` or `Emergency`, or when the text contains any of `URGENT_TERMS = ['chest pain','sakit ng dibdib','hirap huminga','difficulty breathing','nawalan ng malay','stroke','seizure','kombulsyon','matinding pagdurugo']`
  - `POST /api/classify` body `{ type: NeedType, text: string }` → `NeedResult`, or `{ result: null }` when nothing matched

- [ ] **Step 1: Write failing tests:**
  - `classifyLocal('diagnosis','tisis')` → `{ title: 'Tuberculosis (PTB)', department: 'Infectious Disease', careLevel: 'Primary/BHC', urgent: false, source: 'local' }`
  - `classifyLocal('diagnosis','meningitis').urgent === true` (tag Emergency)
  - `classifyLocal('service','chest x-ray').department === 'Radiology / Diagnostic Imaging'`
  - `classifyLocal('diagnosis','asdf qwer')` → `null` (**Review Focus 3**)
  - `isUrgent(null, 'masakit ang dibdib, chest pain')` → `true`
- [ ] **Step 2:** `npm test`: FAIL.
- [ ] **Step 3:** Implement `lib/classify.ts`. Move the `serviceMap` from the route as `SERVICE_MAP`.
- [ ] **Step 4:** `npm test`: PASS.
- [ ] **Step 5:** Rewrite the route. Try Gemini when a key exists (the prompt asks for `title`, `department`, `careLevel`, `urgent`), then `urgent = ai.urgent || isUrgent(localMatch, text)`. On any Gemini error fall back to `classifyLocal`. Keep the in-memory cache keyed `${type}:${text.toLowerCase().trim()}`.
- [ ] **Step 6:** `curl -s -X POST localhost:3000/api/classify -H 'content-type: application/json' -d '{"type":"diagnosis","text":"chest pain"}'` shows `"urgent":true`.
- [ ] **Step 7:** Build passes. Commit: `Classifier returns care level and urgency`.

### Task 3: Visit model and store v2

**Files:**
- Create: `lib/visit.ts`, `tests/visit.test.ts`, `tests/store.test.ts`
- Modify: `lib/store.ts` (rewrite)

**Interfaces:**
- Consumes: `NeedResult`, `NeedType` (Task 2)
- Produces (in `lib/visit.ts`):
  ```ts
  type VisitStatus = 'paghahanda' | 'konsulta' | 'pag-uwi' | 'tapos'
  interface FacilityRef { id: string; name: string; address: string; lat: number; lng: number; type: 'Hospital'|'BHC'|'Clinic' }
  interface CommutePlan { totalTime: string; totalFare: number; legs: { mode: string; instruction: string; fare: number }[]; geometry?: [number, number][] }
  interface Instruction { category: 'Gamot'|'Bawal'|'Aktibidad'|'Follow-up'|'Iba pa'; text: string; confidence: 'clear'|'reconstructed'|'unclear' }
  interface Scan { explanation: string; flags: { name: string; value: string; note: string }[]; scannedAt: string }
  interface Visit {
    id: string; createdAt: string; updatedAt: string; status: VisitStatus
    need: { type: NeedType | null; text: string; result: NeedResult | null }
    location: { lat: number; lng: number; label?: string } | null
    facility: FacilityRef | null
    commute: CommutePlan | null
    checklist: Record<string, boolean>
    rights: { right: string; how: string; article?: string }[] | null
    instructions: Instruction[]
    referral: { specialty: string; reason: string } | null
    scans: Scan[]
    followUp: { status: 'improving'|'same'|'worse'; message: string; recommendedAction: string; urgency: 'low'|'medium'|'high' } | null
    feedback: { waitTime: string; doctorHelpful: boolean; turnedAway: boolean; rating: number } | null
  }
  newVisit(now?: Date): Visit
  migrateEncounterV1(e: any): Visit
  ```
- Produces (in `lib/store.ts`), `useGabAiStore` with state `{ user: UserProfile | null; visits: Visit[]; activeVisitId: string | null }` and actions `setUser`, `startVisit(): string`, `updateVisit(id, patch: Partial<Visit>)`, `discardVisit(id)`, `finishVisit(id)` (sets status `'tapos'` and clears `activeVisitId`), `getActiveVisit(): Visit | null`. `UserProfile` is unchanged. Persist `{ name: 'gabai-storage', version: 2, migrate }`, where `migrate(state, 1)` maps `encounters` → `visits` via `migrateEncounterV1` and `currentEncounterId` → `activeVisitId`.

- [ ] **Step 1: Write failing tests:**
  - `newVisit()` has `status: 'paghahanda'`, empty `instructions`/`scans`, and `need.type === null`
  - **Review Focus 1:** `migrateEncounterV1({ id:'x', createdAt:'2026-12-01T00:00:00Z', updatedAt:'…', needType:'diagnosis', symptoms:'Hypertension', classification:{title:'Hypertension',class:'Cardiology',risk:'Primary/BHC'}, selectedFacility:{id:'h4',name:'Philippine General Hospital',address:'Taft',lat:14.578,lng:120.985,type:'Hospital'}, toRemember:['Uminom ng gamot'], phase:'complete', referralTriggered:false })` → `facility.name === 'Philippine General Hospital'`, `need.result.department === 'Cardiology'`, `need.result.careLevel === 'Primary/BHC'`, `instructions[0] = { category:'Iba pa', text:'Uminom ng gamot', confidence:'clear' }`, and `status === 'tapos'`
  - phase map: `before→paghahanda`, `during→konsulta`, `after→pag-uwi`, `complete→tapos`
  - store: `startVisit()` sets `activeVisitId`; `finishVisit(id)` sets status `'tapos'` and `activeVisitId === null`
- [ ] **Step 2:** `npm test`: FAIL.
- [ ] **Step 3:** Implement `lib/visit.ts`, then rewrite `lib/store.ts`. Old pages will stop compiling, so in this task make `app/navigator/**` and `app/history` compile by importing the old types from a temporary `lib/legacyStore.ts` (the current store file, renamed, with its persist `name` changed to `'gabai-storage-legacy'` so it never writes over the v2 data under `'gabai-storage'`). Those pages get deleted in Task 14.
- [ ] **Step 4:** `npm test`: PASS. `npm run build` passes.
- [ ] **Step 5:** Commit: `Add Visit model and store v2 with migration`.

### Task 4: Facility ranking module and moved data

**Files:**
- Create: `lib/facilities/rank.ts`, `tests/rank.test.ts`, `lib/data/checklist.ts`
- Move: `app/navigator/before/facilities.ts` → `lib/data/facilities.ts`, `pgh_estimates.ts` → `lib/data/pghEstimates.ts`
- Delete: `data/facilities.ts` (unused)

**Interfaces:**
- Consumes: `NeedResult` (Task 2), `Facility`, `FACILITIES`, `haversineKm` (moved file)
- Produces:
  - `SECONDARY_FILTERS` (same 9 entries as `before/page.tsx:13`, with Filipino labels: PhilHealth Accredited, Walk-in, 24/7 Emergency, OPD, Admission, Laboratoryo, Malasakit Center, Senior/PWD Lane, Tumatanggap ng Referral)
  - `type PrimarySort = 'best' | 'nearest' | 'free'`
  - `rankFacilities(args: { origin: {lat:number; lng:number}; need: { text: string; result: NeedResult | null }; sort: PrimarySort; filters: string[] }): RankedFacility[]`, where `RankedFacility = Facility & { score: number; distKm: number }`. Same scoring and sort rules as `before/page.tsx:238-305`. `TRAVEL_SPEED_KM_PER_HR = 10`.
  - `buildChecklist(facility: FacilityRef | null, result: NeedResult | null): { id: string; title: string; detail: string }[]` (PGH list when `facility.id === 'h4'`, else the general list, from `DocumentChecklist.tsx:47-136`)

- [ ] **Step 1: Write failing tests:**
  - with origin at PGH (14.578, 120.985), `sort:'nearest'` → first result is the closest facility and every `distKm ≤ 10`
  - `filters:['emergency']` → every result has `hasEmergency === true`
  - `sort:'best'` with need text `'dialysis'` → every result has `score > 0`
  - `buildChecklist({id:'h4',…}, null)` has PGH-specific items; with another id it returns the general list
- [ ] **Step 2:** FAIL → **Step 3:** implement → **Step 4:** PASS.
- [ ] **Step 5:** Build passes. Commit: `Extract facility ranking and checklist data`.

### Task 5: Real lab scan API and geocode API

**Files:**
- Create: `app/api/gemini/scan/route.ts`, `lib/scan.ts`, `tests/scan.test.ts`, `app/api/geocode/route.ts`

**Interfaces:**
- Consumes: `callGeminiJson` (Task 1), `Scan` (Task 3)
- Produces:
  - `POST /api/gemini/scan` body `{ imageBase64: string; mimeType: 'image/jpeg'|'image/png'|'image/webp'; language?: string }` → `{ explanation: string; flags: { name; value; note }[] }`. A request that isn't an image, or is over 6 MB of base64, gets 400 `{ error: 'Larawan lang (JPG/PNG/WebP), hanggang 4MB.' }`
  - `normalizeScan(raw: unknown): { explanation: string; flags: … }`, which throws when `explanation` is missing or empty, and treats a missing `flags` as `[]`
  - `GET /api/geocode?q=...` → `{ results: { label: string; lat: number; lng: number }[] }`. It proxies `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ph&limit=5&q=` with header `User-Agent: GabAI/1.0 (hackathon demo)`. Queries under 3 characters return an empty list without calling Nominatim.

- [ ] **Step 1: Write failing tests** for `normalizeScan`: a valid object passes; `{}` throws; `{explanation:'x'}` → `flags: []`.
- [ ] **Step 2:** FAIL → **Step 3:** implement. The prompt tells Gemini it is not a doctor, to explain in plain Filipino/Taglish, to list out-of-range values in `flags`, and to reply in JSON only → **Step 4:** PASS.
- [ ] **Step 5:** Manual check: post a real lab-result photo with `curl` (`base64 -w0 sample.jpg`) and get a non-empty `explanation`. `curl 'localhost:3000/api/geocode?q=Taft%20Avenue'` returns at least 1 result.
- [ ] **Step 6:** Build passes. Commit: `Add real lab scan and geocode routes`.

### Task 6: Design tokens, UI kit, app shell, manifest

**Files:**
- Modify: `app/globals.css` (add a Tailwind 4 `@theme` block: `--color-maroon: #510400`, `--color-cream: <existing --bg>`, `--font-heading: Outfit`, `--font-body: Inter`; keep the old rules for now), `app/layout.tsx`, `next.config.ts` (redirects), `package.json` (remove `next-pwa`, `firebase`)
- Create: `components/ui/{Button,Card,Chip,StepShell,ResultCard,EmergencyBanner,ConsentNotice}.tsx`, `components/nav/{SiteHeader,BottomNav}.tsx`, `app/manifest.ts`, `components/reactbits/` (via `npx shadcn@latest add @react-bits/BlurText-TS-TW`, path set by `components.json`)
- Delete: `lib/firebase.ts`, `app/dashboard/`

**Interfaces:**
- Produces:
  - `Button({ variant: 'primary'|'ghost'|'danger', ...buttonProps })`
  - `StepShell({ title: string; subtitle?: string; children; onBack?: () => void; onNext?: () => void; nextLabel?: string; nextDisabled?: boolean })`
  - `ResultCard({ result: NeedResult })`
  - `EmergencyBanner()` (red, links to `/emergency`, text "Mukhang kailangan mo ng agarang tulong. Pumunta sa pinakamalapit na ER o tumawag sa 911.")
  - `ConsentNotice({ storageKey: string; message: string; onAccept: () => void })`
  - Menu items: Bisita `/visit`, Alaala `/alaala`, Emergency `/emergency` (red). `BottomNav` shows under 768px; `SiteHeader` shows the same items on desktop.
  - `redirects()`: `/navigator` and `/navigator/before` → `/visit?stage=paghahanda`, `/navigator/during` → `/visit?stage=konsulta`, `/navigator/after` → `/visit?stage=pag-uwi`, `/history` → `/alaala`, `/dashboard` → `/`, all with `permanent: false` (see `node_modules/next/dist/docs/.../redirects.md`)
  - `manifest.ts`: name `GabAI`, short_name `GabAI`, start_url `/visit`, display `standalone`, theme_color `#510400`, background_color the cream value, icon `/GabAI-logo.png`

- [ ] **Step 1:** Build the components with Tailwind classes only.
- [ ] **Step 2:** Swap `Sidebar` for `SiteHeader` + `BottomNav` in `layout.tsx`; set `<html lang="fil">`.
- [ ] **Step 3:** `npm run build` passes. `curl -s localhost:3000/manifest.webmanifest` returns the name. `curl -sI localhost:3000/dashboard` shows a redirect to `/`.
- [ ] **Step 4:** Check in the browser at 375×812: the bottom nav shows three items with Emergency in red; at desktop width the header shows them.
- [ ] **Step 5:** Commit: `Add UI kit, new navigation, manifest and redirects`.

### Task 7: Visit URL state and flow shell

**Files:**
- Create: `lib/visitNav.ts`, `tests/visitNav.test.ts`, `app/visit/page.tsx`, `components/visit/VisitFlow.tsx`, `components/visit/StageProgress.tsx`

**Interfaces:**
- Consumes: store (Task 3), `StepShell` (Task 6)
- Produces:
  - `STAGES = ['paghahanda','konsulta','pag-uwi'] as const`
  - `PAGHAHANDA_STEPS = ['kailangan','pupunta','paano','dadalhin','katagal'] as const`
  - `KONSULTA_TABS = ['karapatan','sinabi','resulta'] as const`
  - `type VisitLocation = { stage: 'paghahanda'; step: PaghahandaStep } | { stage: 'konsulta'; tab: KonsultaTab } | { stage: 'pag-uwi' }`
  - `parseVisitLocation(params: URLSearchParams, fallbackStatus: VisitStatus): VisitLocation`
  - `visitHref(loc: VisitLocation): string`
  - `VisitFlow` reads the location, ensures there's an active visit (calling `startVisit()` when there's none or the active one is `'tapos'`), and renders the stage component. Stage components get `{ visit: Visit; go: (loc: VisitLocation) => void }`, where `go` uses `router.push(visitHref(loc))`.

- [ ] **Step 1: Write failing tests (Review Focus 4):**
  - `parseVisitLocation(new URLSearchParams('stage=paghahanda&step=paano'),'paghahanda')` → `{stage:'paghahanda',step:'paano'}`
  - `parseVisitLocation(new URLSearchParams('stage=xyz'),'konsulta')` → `{stage:'konsulta',tab:'karapatan'}`
  - `parseVisitLocation(new URLSearchParams(''),'paghahanda')` → `{stage:'paghahanda',step:'kailangan'}`
  - `visitHref({stage:'konsulta',tab:'resulta'})` → `'/visit?stage=konsulta&tab=resulta'`
- [ ] **Step 2:** FAIL → **Step 3:** implement. `app/visit/page.tsx` wraps `VisitFlow` in `<Suspense>`. `StageProgress` shows the three stage names with the current one highlighted, plus the step number for Paghahanda ("Hakbang 2 sa 5") → **Step 4:** PASS.
- [ ] **Step 5:** A header button "Bagong Bisita" opens a dialog when the active visit isn't `'tapos'`: "Tapusin o itapon ang kasalukuyang bisita?" with buttons Tapusin (`finishVisit`), Itapon (`discardVisit`) and Kanselahin.
- [ ] **Step 6:** Build passes. Commit: `Add visit flow shell and URL state`.

### Task 8: Shared Leaflet map

**Files:**
- Create: `components/map/LeafletMap.tsx`, `components/map/loadLeaflet.ts`

**Interfaces:**
- Produces:
  - `loadLeaflet(): Promise<typeof L>` loads `https://unpkg.com/leaflet@1.9.4/dist/leaflet.{css,js}` once and memoizes the promise
  - `LeafletMap({ center: [number, number]; zoom?: number; user?: {lat;lng} | null; markers?: { id: string; lat: number; lng: number; label: string; active?: boolean }[]; route?: [number, number][]; onMapClick?: (lat:number, lng:number) => void; onMarkerClick?: (id: string) => void; height?: number })`. It's created with `scrollWheelZoom: false`. On wheel with ctrl held it zooms; on wheel without ctrl it shows an overlay "Pindutin ang Ctrl para mag-zoom" for 1.5 s. Touch uses pinch normally. When there's a `route`, it fits the bounds.

- [ ] **Step 1:** Implement it.
- [ ] **Step 2:** Check in the browser on a temporary page under `app/visit` (removed before commit): scrolling the page over the map scrolls the page, ctrl+wheel zooms, and clicking the map calls `onMapClick`.
- [ ] **Step 3:** Build passes. Commit: `Add shared Leaflet map`.

### Task 9: Paghahanda steps 1–2 (Ano ang kailangan mo?, Saan pupunta)

**Files:**
- Create: `components/visit/paghahanda/StepKailangan.tsx`, `StepPupunta.tsx`, `components/visit/paghahanda/Paghahanda.tsx` (step switcher)

**Interfaces:**
- Consumes: `/api/classify` (Task 2), `rankFacilities`, `SECONDARY_FILTERS` (Task 4), `/api/geocode` (Task 5), `LeafletMap` (Task 8), `ResultCard`, `EmergencyBanner`, `StepShell` (Task 6), `updateVisit` (Task 3)
- Produces: `Paghahanda({ visit, go, step })`. While `visit.need.result?.urgent` is true, `EmergencyBanner` shows at the top of every Paghahanda step.

- [ ] **Step 1: StepKailangan.** Two choice cards (May diagnosis ako / Kailangan ko ng serbisyo), a text input, and a "Tingnan" button. The button posts to `/api/classify` and saves `need`. It shows `ResultCard`. When the result is null it shows "Hindi namin ito nakilala. Puwede ka pa ring maghanap ng pasilidad." and Next stays enabled (**Review Focus 3**). Next → `pupunta`.
- [ ] **Step 2: StepPupunta.** A location bar with a search field (debounced 400 ms, `/api/geocode`, dropdown of results), a "Gamitin ang GPS" button, and tap-on-map. When GPS is denied or fails it shows "Hindi makuha ang lokasyon. Mag-type o i-tap ang mapa." (**Review Focus 5**). Then sort chips (Pinakaangkop / Pinakamalapit / Libre o mura), filter chips, and the ranked list (name, distance, type, tags) next to the map on desktop or below it on mobile. Picking a facility saves `facility` as a `FacilityRef` and `location`. Next is disabled until a facility is picked. Next → `paano`.
- [ ] **Step 3:** Check in the browser at 375×812: type "Hypertension" → ResultCard; "chest pain" → red banner; "asdf" → not-recognized message; block geolocation in the pane → message shows and search works; pick PGH → Next goes to step 3; reload keeps the step and the data.
- [ ] **Step 4:** Build passes. Commit: `Rebuild Paghahanda steps 1-2`.

### Task 10: Paghahanda steps 3–5 (Paano pumunta, Ano ang dadalhin, Gaano katagal)

**Files:**
- Create: `components/visit/paghahanda/StepPaano.tsx`, `StepDadalhin.tsx`, `StepKatagal.tsx`

**Interfaces:**
- Consumes: `/api/commute` (body `{ originLat, originLng, destinationLat, destinationLng, facilityName }`, response `{ totalTime, totalFare, legs, routeGeometry?: { coordinates: [lng,lat][] } }`), `buildChecklist` (Task 4), `REALITY_ESTIMATES` (moved), `LeafletMap`
- Produces: Katagal's "Pumunta na" → `updateVisit({status:'konsulta'})` then `go({stage:'konsulta',tab:'karapatan'})`

- [ ] **Step 1: StepPaano.** Fetch the commute once per (location, facility) pair and save it to `visit.commute`, with geometry converted to `[lat,lng]`. Show the legs, the total fare (₱) and time, and the map with the route. On fetch error show a retry button.
- [ ] **Step 2: StepDadalhin.** Checklist from `buildChecklist`; ticks saved in `visit.checklist`; counter "3/6 handa na".
- [ ] **Step 3: StepKatagal.** Estimates whose `facilityId` matches the chosen facility (or `'all'` for hospitals, `'bhc'` for BHCs). If there are none: "Wala pang datos para sa pasilidad na ito." Never show placeholder numbers.
- [ ] **Step 4:** Check in the browser: PGH shows a route, fare and estimates; a BHC shows the no-data text; Back goes through every step keeping its data.
- [ ] **Step 5:** Build passes. Commit: `Rebuild Paghahanda steps 3-5`.

### Task 11: Sa Konsulta (Karapatan Mo, Ano ang Sinabi ng Doktor, Ipaliwanag ang Resulta)

**Files:**
- Create: `components/visit/konsulta/Konsulta.tsx` (tab bar), `TabKarapatan.tsx`, `TabSinabi.tsx`, `TabResulta.tsx`

**Interfaces:**
- Consumes: `/api/gemini/rights`, `/api/gemini/recall` (request bodies unchanged; recall response `{ instructions: {category, instruction, confidence}[], flagged: string[], referral: {targetSpecialty, reason} | null }`), `/api/gemini/scan` (Task 5), `ConsentNotice` (Task 6), `blobToBase64`, `getSupportedMimeType` (lib/audioHelpers.ts)

- [ ] **Step 1: TabKarapatan.** Only when `visit.rights` is null, fetch with `{ symptoms: need.text, facilityLevel: facility.type, philHealth: user.philHealth, language: user.language }` and save. Show cards (right, how, article). A "Kunin ulit" button refetches.
- [ ] **Step 2: TabSinabi.** `ConsentNotice` with storageKey `gabai-voice-consent` (same key as today, so existing consent carries over). Record with MediaRecorder plus live Web Speech transcript (`(window as any).SpeechRecognition || webkitSpeechRecognition`, lang `fil-PH`), or type. Submit → recall → review list grouped by category with confidence badges. **"I-save"** maps the result to `Instruction[]` and writes `visit.instructions`, plus `visit.referral = { specialty: targetSpecialty, reason }` when there's a referral. It then shows "Na-save sa visit mo." inline. No `alert()`.
- [ ] **Step 3: TabResulta.** `ConsentNotice` with storageKey `gabai-scan-consent` and message "Ipapadala ang larawan sa Google Gemini para maipaliwanag. Hindi namin ito itatago." File input `accept="image/*" capture="environment"`. Downscale to a max 1600 px long edge as JPEG 0.85 through a canvas before base64. POST to scan → show the explanation, the flags list, and a "Basahin nang malakas" button (speechSynthesis, lang `fil-PH`). Append to `visit.scans`. On error show the API's error text and an "Subukan ulit" button. **Never a canned result.**
- [ ] **Step 4:** A button at the bottom of every tab, "Tapos na ang konsulta", sets `status:'pag-uwi'` and goes to `{stage:'pag-uwi'}`.
- [ ] **Step 5:** Check in the browser: rights load once (reload doesn't refetch — check network); typed recall saves and Pag-uwi shows the instructions; scan a real lab photo → real explanation; scan a non-lab photo → Gemini's explanation says it isn't a lab result (no crash).
- [ ] **Step 6:** Build passes. Commit: `Rebuild Sa Konsulta with real save and real lab scan`.

### Task 12: Pag-uwi

**Files:**
- Create: `components/visit/pag-uwi/{PagUwi,Buod,SusunodNaHakbang,KumustaKaNa,IbahagiAngKaranasan}.tsx`

**Interfaces:**
- Consumes: `/api/gemini/followup` (body `{ followUpStatus, userMessage, symptoms, toRemember, language }`, response `{ message, recommendedAction, urgency }`), `finishVisit`, `startVisit`, `updateVisit`
- Produces: `Buod({ visit })` is reused read-only by `/alaala/[id]` (Task 13)

- [ ] **Step 1: Buod.** Facility, date (`Intl.DateTimeFormat('fil-PH')`), need and result, instructions grouped by category, scan explanations, and a referral alert when there's a referral.
- [ ] **Step 2: SusunodNaHakbang** (only when there's a referral). It shows the specialty and reason. "Simulan ang bagong bisita" calls `finishVisit(current)`, then `startVisit()`, then saves `need = { type:'service', text: specialty, result: null }` on the new visit and goes to step `kailangan`.
- [ ] **Step 3: KumustaKaNa.** Three choices plus an optional note; calls followup and saves `visit.followUp`. Urgency `high` also shows `EmergencyBanner`.
- [ ] **Step 4: IbahagiAngKaranasan.** Wait time, doctor helpful, turned away and rating 1–5; submit is disabled until the rating and doctor-helpful are set; saves `visit.feedback` and shows "Salamat!" inline.
- [ ] **Step 5:** "Tapusin ang Bisita" → `finishVisit` → `router.push('/alaala')`.
- [ ] **Step 6:** Check in the browser that one full visit runs from start to finish.
- [ ] **Step 7:** Build passes. Commit: `Rebuild Pag-uwi`.

### Task 13: Alaala, landing, onboarding, emergency, about

**Files:**
- Create: `app/alaala/page.tsx`, `app/alaala/[id]/page.tsx`
- Modify (rewrite): `app/page.tsx`, `app/onboarding/page.tsx`, `app/emergency/page.tsx`, `app/about/page.tsx`

**Interfaces:**
- Consumes: store, `Buod` (Task 12), the BlurText React Bits component (Task 6)

- [ ] **Step 1: Alaala Ko.** Profile card (city, PhilHealth, language, editable inline). Stats (total visits; active = visits not `'tapos'`). A list sorted newest first with a search box that matches need text, facility name and instruction text. Each row → `/alaala/[id]`, which renders `Buod` plus followUp/feedback when present and a "Burahin" button with a confirm dialog. Unknown id → "Hindi makita ang bisitang ito." with a link back.
- [ ] **Step 2: Landing.** BlurText headline "Abot-kamay na Alagang Tunay.", one "Simulan" button → `/onboarding` when `user?.onboardingComplete` is false, else `/visit`; the partner logo strip is kept. The about link is in the footer.
- [ ] **Step 3: Onboarding.** Step 1 city (current list), step 2 PhilHealth (Oo / Hindi / Hindi sigurado), language defaults to `'taglish'`; on finish → `/visit`.
- [ ] **Step 4: Emergency.** Tap-to-call cards `tel:911`, `tel:143`, `tel:1555`, kept from the current page and restyled.
- [ ] **Step 5:** Check in the browser at 375×812 and on desktop; a v1 visit seeded in localStorage (copy from Task 3's test) shows in Alaala with its facility (**Review Focus 1**).
- [ ] **Step 6:** Build passes. Commit: `Rebuild Alaala, landing, onboarding, emergency`.

### Task 14: Remove the old app and final check

**Files:**
- Delete: `app/navigator/**`, `app/history/`, `app/components/` (Sidebar, LegalNotice if unused, LogoLoop if the landing no longer uses it), `lib/legacyStore.ts`, `fix_fac.js`
- Modify: `app/globals.css` (delete every rule no longer referenced; keep `@theme`, base and Leaflet tooltip tweaks)

- [ ] **Step 1:** Delete the files; `grep -rn "navigator/\|legacyStore\|alert(" app components lib` returns nothing.
- [ ] **Step 2:** `npm test` passes; `npm run build` passes.
- [ ] **Step 3:** Run the full check in the browser at 375×812: onboarding → Paghahanda 1–5 → Sa Konsulta (rights, typed recall saved, real lab photo) → Pag-uwi (followup, feedback) → Tapusin → it shows in Alaala with the right facility. `/navigator/before` redirects. No console errors.
- [ ] **Step 4:** Commit: `Remove old navigator screens`.
