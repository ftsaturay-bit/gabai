# Landing page redesign — short design

## Intent
The current landing page (`app/page.tsx`) is one plain screen: a washed-out photo, the headline, a paragraph, Simulan and a logo strip. It feels boring and never shows what GabAI does. The page has two audiences:
- **Patients** must reach Simulan (and the emergency hotlines) on the first screen, without scrolling.
- **Hackathon judges** scroll for the pitch: how a visit works, the features, why it matters.

## Goals / non-goals / anti-goals
- Goals: a first screen that looks like a real product launch; a scrolling pitch below it; real app screens, not illustrations.
- Non-goals: changing the brand colours, fonts or headline; changing any other page; new features.
- Anti-goals: unsourced statistics; anything that delays a patient getting to Simulan; motion for people who turned motion off; a slow page on a cheap phone.

## Approaches (picked in the mockup viewer)
- **A · App showcase (picked)** — text left, tilted phone showing the real "Saan pupunta" map right. Shows the product instantly.
- B · Cinematic photo — staff photo full strength under a maroon wash, stage cards along the bottom. More emotional, shows less of the product.
- C · Bento grid — headline tile plus feature tiles. Scannable, but busier and less distinctive.

## The design
1. **Hero** (first screen). Left: small gold chip "Para sa pasyente ng pampublikong ospital"; the existing BlurText headline "Abot-kamay na / Alagang Tunay." (gold second line); one-line promise; Simulan (same onboarding/visit routing as today) and "Paano ito gumagana" (scrolls to section 2); hotlines 911 · 143 · 1555 as `tel:` links. Right: a CSS phone frame holding a real screenshot of "Saan pupunta" with PGH pinned, tilted ~-4°, soft gold glow behind; tilt eases toward 0° as you scroll. Phones: text and buttons first, phone mockup smaller below.
2. **"Ang bisita mo, hakbang-hakbang"** — Paghahanda → Sa Konsulta → Pag-uwi as a connected 3-step timeline, an icon and one example line each.
3. **Features** — alternating image/text rows, each with a real phone screenshot: Saan pupunta (map, fare, route), Bilin ng doktor (record → clear list), Basahin ang lab result (photo → explanation), Alaala Ko (every visit saved on the device).
4. **Bakit ito mahalaga** — two sourced figures, each with its source under it:
   - **44.4%** of the country's health spending in 2023 came out of households' own pockets — PSA, Philippine National Health Accounts 2023.
   - **51.5%** of Filipinos have limited health literacy — First National Health Literacy Survey (Health Literacy Research and Practice, 2022).
5. **Partners** — the existing logo loop.
6. **Closing** — short line plus Simulan again.

## Calls I made (builder's)
- Screenshots are captured from the running app at phone size and saved to `public/landing/`; the phone frame is CSS so it stays sharp.
- Scroll fade-up and the hero tilt use the `motion` package already installed; all motion is off under `prefers-reduced-motion`.
- Images use `next/image` with sizes set so phones download small versions; the hero screenshot is `priority`.
- The washed-out background photo is removed from the hero.

## Left to the builder
Exact spacing, icon choice (lucide, already installed), copy polish within the lines above.
