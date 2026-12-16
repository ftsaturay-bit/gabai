<h1 align="center">GabAI</h1>

<p align="center">
  <em>"Gabay ng pasyente sa paghahanda, konsulta, at pag-uwi"</em>: a patient companion for Filipinos using public health care.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Gemini-2.5_Flash-4285F4?logo=googlegemini" alt="Gemini 2.5 Flash" />
  <img src="https://img.shields.io/badge/tests-305_passing-2e7d32" alt="305 tests passing" />
</p>

---

## What is GabAI?

GabAI is a Progressive Web App that guides **Filipino patients through a visit to a public health facility**, in Filipino or Taglish. The public health system is there, but it is hard to find your way through. GabAI helps with each part of a visit:

- **Before:** what you need, where to go, how to get there and what it costs, what to bring, and how long it takes
- **During:** your rights as a patient, what the doctor said, and what your lab results mean
- **After:** a summary of the visit, referrals, how you are feeling, and your visit history

GabAI was built for **InnOlympics 2026** (Track B: Pangarap sa Kalusugan).

### At a glance

| | |
|---|---|
| **Pages** | 7 (landing, onboarding, visit, history, visit detail, emergency, about) |
| **API routes** | 8 |
| **Source files** | 84 TypeScript files, about 6,300 lines |
| **Facility data** | 48 facilities in the City of Manila: 28 barangay health centers, 17 hospitals, 3 clinics |
| **Tests** | 305 passing (Vitest) |
| **Accounts or database** | None. Your visits stay in your browser |

---

## Features

A visit moves through three stages, shown at the top of the visit page: **Paghahanda** (before), **Konsulta** (during) and **Pag-uwi** (after).

### 🧭 Paghahanda: before the visit
Five short steps, one question each:

1. **Ano ang kailangan mo?** Describe a symptom or a service in your own words. Gemini works out how urgent it is and which department you need. If Gemini is unavailable, a local rule-based classifier answers instead, and red-flag symptoms show an emergency banner.
2. **Saan pupunta.** Facilities ranked by whether they offer what you need and how far they are, with filters for PhilHealth, walk-in, 24 hours, Malasakit Center and senior or PWD lanes. Shown on a map.
3. **Paano pumunta.** A commute plan (walk, tricycle, jeepney, LRT/MRT, bus) with road distances from OSRM and fares at **LTFRB's March 2026 rates**.
4. **Ano ang dadalhin.** A checklist of what to bring (PhilHealth ID, valid ID, referral slip), based on the facility and your reason for going.
5. **Gaano katagal.** Expected waiting time, including estimates for Philippine General Hospital departments.

### 🩺 Konsulta: during the visit
Three tabs:

- **Karapatan Mo:** your rights as a patient, matched to the facility and your PhilHealth status.
- **Ano ang Sinabi ng Doktor:** record or type what the doctor said, after a consent notice. Gemini sorts it into medicines, things to avoid, activities and follow-ups, and spots referrals.
- **Ipaliwanag ang Resulta:** take a photo of a lab report. Gemini explains it in plain Filipino, flags values outside the normal range and reminds you to ask your doctor. A button reads it aloud.

### 🏠 Pag-uwi: after the visit
- **Buod ng Bisita:** one summary of the facility, the reason, medicines, lab findings and referrals
- **Susunod na Hakbang:** when there is a referral, starts the next visit with the details filled in
- **Kumusta Ka Na?:** tell GabAI if you are better, the same or worse, and get advice on what to do next
- **Ibahagi ang Karanasan:** rate the visit, the waiting time and whether you were helped

### 📒 Alaala: your visit history
Every visit, searchable by symptom, facility or medicine, with a detail page for each. Your profile (city, language, PhilHealth status) is kept here too.

### 🚨 Emergency
Always in the navigation bar: 911, the Philippine Red Cross (143) and the DOH hotline (1555), with call buttons.

---

## Getting started

### Requirements

- [Node.js](https://nodejs.org) **20.9 or later** (required by Next.js 16)
- A free **Gemini API key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

### Installation

```bash
# Get the code. The app is in the GabAi folder.
git clone https://github.com/ftsaturay-bit/gabai.git
cd gabai/GabAi

# Install packages
npm install

# Create your settings file from the example
cp .env.example .env.local
```

Open `.env.local` and put in your Gemini key:

```env
GABAI_GEMINI_KEY=your_gemini_api_key_here
```

`.env.local` is ignored by git, so your key won't be committed. Without a key the app still runs: triage and facility matching use the local rules, and the other AI features show an error message.

### Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Voice recording needs microphone permission; live transcription works best in Chrome or Edge.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm test` | Run the unit tests with Vitest |

---

## Tech stack

| Part | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Front end** | React 19, TypeScript 5 |
| **Styling** | Tailwind CSS 4, Motion |
| **AI** | Google Gemini 2.5 Flash through its REST API (text, audio and images) |
| **State** | Zustand, saved to the browser's localStorage |
| **Maps and routes** | Leaflet with OpenStreetMap tiles, OSRM for road distances, Nominatim for place search |
| **Voice** | MediaRecorder and the Web Speech API; Speech Synthesis to read results aloud |
| **Tests** | Vitest |
| **Icons and fonts** | Lucide React; Outfit and Inter, self-hosted with `next/font` |

---

## How the AI works

Every Gemini request goes through `lib/gemini.ts`:

- **JSON answers:** every route asks Gemini for JSON and checks its shape before using it.
- **Timeout and retry:** a call stops after 25 seconds. A busy or failed call (429, 500, 503 or a timeout) is tried once more.
- **Fallback:** triage and facility matching fall back to local rules (`lib/classify.ts`) when Gemini is unavailable.
- **Bad files:** a photo or recording Gemini can't read returns a clear message instead of a server error.

| AI feature | Route |
|---|---|
| Triage: urgency and department | `/api/classify` |
| Patient rights | `/api/gemini/rights` |
| What the doctor said | `/api/gemini/recall` |
| Lab report explanation | `/api/gemini/scan` |
| Advice after the visit | `/api/gemini/followup` |
| Key check | `/api/health` |

The other two routes don't use AI: `/api/commute` (route and fares) and `/api/geocode` (place search).

---

## Benchmarks

These numbers come from repeatable scripts in [`GabAi/metrics/`](GabAi/metrics/). Full results are in [`metrics/RESULTS.md`](GabAi/metrics/RESULTS.md).

| What was measured | Result |
|---|---|
| Mobile load time (Lighthouse LCP, 8 pages) | 21.5 s → **3.7 s** |
| Desktop Lighthouse performance | 80 → **100** |
| Lighthouse accessibility | **100** on all 8 pages; 0 automated WCAG 2.2 AA violations (axe) |
| API edge cases handled correctly | 47 → **56 of 56** |
| Emergencies caught when Gemini answered | **90 of 90** (160-phrase triage benchmark) |
| Lab reports: abnormal values flagged | **27 of 27**, 0 invented values (synthetic reports) |
| Jeepney fares vs LTFRB | 10.4% too low → **exact** |

These are lab benchmarks, not results from real patients. The triage labels have not been reviewed by a clinician.

---

## Built for the Philippines

- 🗣️ **Filipino first:** the interface is in Filipino, and the AI answers in Filipino or Taglish
- 🏥 **Public facilities:** barangay health centers and public hospitals in Manila, with PhilHealth Konsulta, Malasakit Center and senior or PWD lanes marked
- 🚌 **Commute and fares:** jeepney, tricycle, bus and LRT/MRT, priced at LTFRB rates
- 📄 **Patient rights:** based on Philippine law and PhilHealth rules
- 🚨 **Local hotlines:** 911, Red Cross 143, DOH 1555

---

## Privacy

- **No accounts:** there is no sign-up or login.
- **No server database:** your visits and profile are stored in your own browser (`gabai-storage` in localStorage).
- **Consent before recording:** the app asks before using the microphone.
- **What goes to Gemini:** only the text, recording or photo you send for that feature. No name or user ID is attached.

---

## Project structure

```
GabAi/
├── app/
│   ├── page.tsx              # Landing page
│   ├── onboarding/           # City, language and PhilHealth status
│   ├── visit/                # Paghahanda, Konsulta and Pag-uwi
│   ├── alaala/               # Visit history and visit detail
│   ├── emergency/            # Hotlines
│   ├── about/                # About the project
│   └── api/                  # 8 server routes
├── components/
│   ├── visit/                # paghahanda/, konsulta/, pag-uwi/
│   ├── alaala/               # History list, detail, profile
│   ├── landing/              # Landing page sections
│   ├── map/                  # Leaflet map
│   ├── nav/                  # Header and bottom navigation
│   └── ui/                   # Buttons, cards, banners
├── lib/
│   ├── gemini.ts             # Gemini client: timeout, retry, errors
│   ├── classify.ts           # Local triage rules
│   ├── fares.ts              # LTFRB fare rules
│   ├── facilities/rank.ts    # Facility ranking
│   ├── data/                 # Facilities, conditions, services, PGH estimates, checklist
│   └── store.ts              # Zustand store
├── tests/                    # Vitest unit tests
└── metrics/                  # Benchmarks and results
```

---

## Design

| Element | Value |
|---|---|
| **Main color (deep red)** | `#510400` |
| **Text** | `#3d1b11` |
| **Background** | `#f2ecdc` |
| **Cards** | `#fbf8f1` |
| **Gold accent** | `#b07c39` |
| **Fonts** | Outfit for headings, Inter for body text |
| **Layout** | Mobile first, with a bottom navigation bar on phones |

---

## Troubleshooting

**The AI features show errors.** Open [http://localhost:3000/api/health](http://localhost:3000/api/health). It reports `ok` when Gemini answers.

- **`Missing GABAI_GEMINI_KEY`:** create `.env.local` as shown above, then restart `npm run dev`.
- **`degraded`, or messages about high demand or quota:** Gemini is busy or the free tier's daily limit is used up. GabAI retries once, and triage and facility matching keep working through the local rules. Try again later.
- **The microphone doesn't work:** allow microphone access in the browser, and open the app on `localhost` or over HTTPS.

---

## Team

Built by **Daniel, Francis, Julius and Mark** for **InnOlympics 2026**.

This project was made for academic and competition purposes. All rights reserved.
