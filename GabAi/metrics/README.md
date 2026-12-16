# GabAI metrics

Benchmarks for GabAI, run on 16 December 2026 against a local production build (`next build` + `next start` on port 3001).
Every number in `RESULTS.md` comes from a script in this folder. The raw outputs are kept next to each script.

"Before" means commit `52f4a2b` (the code as it was). "After" means the fixes made because of these measurements.

## Setup

```powershell
cd metrics
npm install
cd ..
npm run build
npm run start -- -p 3001
```

The AI benchmarks need `GABAI_GEMINI_KEY` in `.env.local`. Scripts that import the app's TypeScript run with
`node --import ../ts-register.mjs <script>` (Node 24 strips the types; `ts-hooks.mjs` resolves the `@/` alias).

## What is measured

| Folder | Benchmark | Script |
|---|---|---|
| `frontend/` | Lighthouse (8 pages × mobile/desktop × 3 runs, medians) and axe-core WCAG 2.2 AA (8 pages × 2 screen sizes) | `run-lighthouse.mjs`, `summarize.mjs`, `run-axe.mjs` |
| `reliability/` | 56 unusual or bad inputs to all 9 API routes: status codes, crashes, leaked internals, made-up answers | `robustness.mjs` |
| `triage/` | Emergency recall, under-triage, department accuracy on 120 labelled phrases (Filipino, Taglish, English) plus a 40-phrase held-out set | `run.mjs`, `score.mjs` |
| `facilities/` | Facility ranking (hit@1, precision@3) on 30 need × location cases; facility coordinates vs OpenStreetMap | `match.mjs`, `geo-check.mjs`, `analyze-geo.mjs` |
| `fares/` | App fares vs LTFRB fares in effect since 19 March 2026, on 36 real road routes (OSRM) | `fares.mjs` |
| `ai/` | Lab-report reading (15 synthetic reports + 1 receipt): flag recall/precision, value accuracy, invented values; language consistency of the AI routes | `make-reports.mjs`, `run-scan.mjs`, `score-scan.mjs`, `run-language.mjs` |

## Limits

- These are lab benchmarks on a local build, not data from real patients.
- Triage labels and the facility-match answer key were written by Claude from standard emergency red flags and the app's own
  facility data. They are not clinically validated; have them reviewed before quoting the results as anything more than a benchmark.
- The held-out triage set was written by the same author before the rule change, so it is not fully independent.
- Lab reports are synthetic (fictional patient and lab), not real scans or phone photos.
- Gemini results vary from run to run and depend on Gemini's load that day.
- Automated accessibility checks catch roughly half of WCAG issues: "0 automated violations" is not "fully accessible".
