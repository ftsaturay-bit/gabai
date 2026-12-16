# GabAI metrics: results (16 December 2026)

Method, setup and limits are in [README.md](README.md). "Before" = commit `52f4a2b`; "after" = with the fixes listed under each section.

## 1. Frontend speed (Lighthouse, 8 pages × 3 runs, medians)

| | Before | After | Change |
|---|---|---|---|
| Mobile LCP (slow 4G, mid-range phone) | 21.5 s | **3.7 s** | −83% |
| Mobile first paint (FCP) | 2.7 s | **0.8 s** | −70% |
| Mobile performance score | 56 | **73** | +17 |
| Desktop LCP | 3.6 s | **0.8 s** | −78% |
| Desktop performance score | 80 | **100** (6 of 8 pages 100, the rest 99) | +20 |
| Accessibility score | 96 | **100** on all 8 pages | |
| Best practices | 96 | 100 (96 on Konsulta when the Gemini rights call fails) | |
| SEO | 100 | 100 | |

Cause: the PWA manifest pointed at the original 4096 × 4096 px, 3.6 MB logo, which every page downloaded and decoded.
Fixes: 192/512 px icons (10 KB / 45 KB), header logo from a 144 px file, fonts self-hosted with `next/font` (no request to Google Fonts), favicon added.
Not improved: mobile main-thread blocking (TBT, median about 0.6–0.7 s before and after). Mobile LCP 3.7 s is still above Google's 2.5 s "good" line.

Files: `frontend/before.txt`, `frontend/after.txt`, `frontend/summary-*.json`, raw runs in `frontend/lighthouse-before|after/`.

## 2. Accessibility (axe-core, WCAG 2.0–2.2 A/AA, 8 pages × desktop and phone)

| | Before | After |
|---|---|---|
| Page views with violations | 15 of 16 | **0 of 16** |
| Elements failing | 43 (all colour contrast) | **0** |

Fix: faint grey text raised from about 3.5:1 to 5.4:1 contrast; inactive tab labels darkened. Files: `frontend/axe-before.json`, `frontend/axe-after.json`.

## 3. API robustness (56 unusual or bad inputs, all 9 routes)

| | Before | After |
|---|---|---|
| Cases handled correctly | 47 / 56 | **56 / 56** |
| Slowest response | 60 s (hung) | 29 s |
| Leaked stack traces or keys | 0 | 0 |

Before: `/api/commute` answered missing, text or impossible coordinates and broken JSON with an invented ₱13 trip and status 200;
a 4,000-character search went straight to OpenStreetMap; corrupt image/audio uploads returned 502 instead of 400; one Gemini call hung.
Fixes: coordinate validation (must be inside the Philippines), 200-character search limit, image signature check, 25 s Gemini timeout with one retry on 429/500/503, Gemini 400s returned to the user as 400.
File: `reliability/summary.json`.

## 4. Triage safety (`/api/classify`)

Dev set: 120 phrases (35 emergencies, 80 routine, 5 gibberish). Held-out set: 40 phrases (20 emergencies), written before the rule change and not used to make it.

| Engine | Set | Emergency recall | Under-triage | Over-triage | Department accuracy |
|---|---|---|---|---|---|
| Keyword rules only, before | dev | 15/35 = 42.9% (95% CI 28–59%) | 57.1% | 1.3% | 67.0% |
| Keyword rules only, before | held-out | 1/20 = 5% | 95% | 5% | 30.0% |
| Keyword rules only, after widening red flags | dev | 35/35 = 100% | 0% | 1.3% | 74.8% |
| Keyword rules only, after widening red flags | held-out | **2/20 = 10%** | 90% | 5% | 32.5% |
| Live app (Gemini, rules as fallback), after | dev | **35/35 = 100%** (95% CI 90–100%) | 0% | 8.8% | 87.8% |
| Live app (Gemini, rules as fallback), after | held-out | 16/20 = 80% | 20% | 5% | 72.5% |

- **When Gemini answered, it caught every emergency: 90 of 90** across all four live runs (before and after, dev and held-out).
- Every emergency the live app missed came back with no answer: Gemini was overloaded (503) or out of quota, and the keyword rules did not recognise the phrase.
- Keyword rules do not generalise: widening them took the dev set from 43% to 100% but the held-out set only from 5% to 10%.
- In the four live runs, 16–40% of classify calls fell back to the keyword rules because Gemini was overloaded (503 "high demand"); the free-tier daily quota (500 requests) ran out at the end.

Files: `triage/summary-*.json`, raw answers in `triage/raw/`.

## 5. Facility matching (30 need × neighbourhood cases, app's own ranking)

| | Keyword rules | Live app (Gemini) |
|---|---|---|
| Hit@1 (top result offers the service) | 92.6% (25/27) | **96.3% (26/27)** |
| Precision@3 | 85.2% | 81.5% |
| Top result is the nearest correct facility | 8 / 25 | 9 / 26 |
| Extra distance vs nearest correct facility (median) | 1.05 km | 1.05 km |

3 of 30 needs (mammogram, pap smear, HIV rapid test) have no facility listing that service in the app's data. Files: `facilities/summary-match-*.json`.

## 6. Facility data vs OpenStreetMap

- 18 of 47 facilities could be matched by name in OpenStreetMap. **Median location error: 658 m**; 4 within 250 m, 7 within 500 m, 3 over 1 km (Fabella, Paco Health Center, Mary Johnston).
- **45 of 47 facilities** store coordinates with 3 or fewer decimal places (about 50–500 m precision).
- Not fixed: correcting coordinates needs a check against each facility's official address.

File: `facilities/summary-geo.json`.

## 7. Fares vs LTFRB (fares in effect since 19 March 2026), 36 real road routes

| | Before | After |
|---|---|---|
| Jeepney trips priced exactly right | 0 / 30 | 30 / 30 |
| Mean error | ₱1.77 under (10.4% below official) | ₱0 |
| Ordinary bus, 30 km | ₱70 (official ₱77.25) | ₱77.25 |

The app still used the old ₱13 + ₱1.80/km jeepney rate. Fixed in `lib/fares.ts`: ₱14 first 4 km + ₱2.00/km, bus ₱15 first 5 km + ₱2.49/km, partial km counted as a full km, rounded to 25 centavos.
The "after" match is by construction (same formula as the reference). Rail fares are still estimates. File: `fares/summary-fares-*.json`.

## 8. Lab-report reading (`/api/gemini/scan`, 15 synthetic reports + 1 receipt)

12 reports answered (3 hit Gemini outages, HTTP 502):

| Metric | Result |
|---|---|
| Out-of-range values flagged (recall) | **27 / 27 = 100%** |
| Flags that were truly out of range (precision) | **27 / 27 = 100%** |
| Flagged values copied correctly | 27 / 27 |
| Invented values (not on the report) | **0** |
| Reminder to ask a doctor | 12 / 12 |
| Receipt recognised as not medical (0 flags) | 1 / 1 |

Files: `ai/summary-scan.json`, reports in `ai/reports/`, answer key `ai/truth.json`.

## 9. Language consistency (AI routes)

Only 11 of 21 calls were answered before Gemini's quota ran out. Filipino 6/6 and Taglish 4/4 answered in Filipino/Taglish.
The single English answer (rights route) came back in Filipino. Too small a sample to quote; re-run `ai/run-language.mjs` when the quota resets.

## 10. Automated tests

282 → **305 passing** (23 new tests covering the fixes above).
