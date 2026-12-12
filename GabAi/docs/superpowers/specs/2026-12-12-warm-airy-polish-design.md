# "Warm & airy" visual polish — design

## Intent and why
The rebuilt app works, but every screen looks plain and flat: cream cards on a cream background, no depth, a bland top bar, and layouts that waste width (on "Saan pupunta" the map and the hospital list have unrelated fixed heights and leave empty space). The team wants one consistent, polished look across the whole app before the landing page is redone, because the landing page will show real screenshots of these screens. Audience: patients first, hackathon judges second.

## Goals
- One visual language on every screen, picked in the mockup viewer: **A · Warm & airy**.
- Pages use the available width; the "Saan pupunta" map and list are the same height and fill the screen on desktop.
- No visible inner scrollbars for chip rows and lists; hidden-scrollbar horizontal rows with fade edges instead.
- A redesigned top bar and bottom tab bar.

## Non-goals
- No behaviour, flow, routing or data changes; no new features; Filipino copy stays as is (only layout/visual wrappers may change).
- The landing page (`app/page.tsx`) — it has its own held plan (`docs/superpowers/plans/2026-12-12-landing-redesign.md`), which runs after this and adopts this look.

## Anti-goals
- Lower contrast or smaller tap targets than today (keep ≥ 44px targets, text contrast ≥ WCAG AA).
- Motion for people who turn it off; heavy effects that slow cheap phones (no large blurs on scrolling content, no new image assets).
- A different style per screen — everything goes through shared pieces.

## Approaches considered
- **A · Warm & airy (picked)** — white cards with soft maroon-tinted shadows on the cream background, light glassy top bar with a pill switch, Emergency as a red outline button.
- B · Bold maroon — maroon top bar and page header, gold highlights. Stronger brand, heavier, and the maroon header fights the red emergency cues.
- C · Map-first floating panels — great for the map step, awkward for text-heavy screens (Konsulta, Alaala).

How it gets built (builder's call, stated): **shared pieces first, then screens.** Most screens already use `Card`, `Button`, `Chip`, `StepShell`, `StageProgress` and the nav components, so restyling those carries most of the change; each screen then gets a layout pass. Seven files still hand-roll card styles (`AlaalaList`, `LeafletMap`, `ConsentNotice`, `StepKailangan`, `StepPupunta`, `app/emergency/page.tsx`, plus `Card` itself) and move onto the shared pieces.

## The look (as shown in mockup A)
- **Surfaces:** page background stays cream `#f2ecdc`; cards become white (`#ffffff`), radius 16–20px, no border, soft shadow `0 4px 14px rgba(81,4,0,.08)`; nested items inside a white card use cream fill. Selected items: white with a 1.5px maroon outline and maroon title.
- **Colour roles:** maroon `#510400` for primary actions, active states and headings; gold `#b07c39` for highlights and the "you are here" accents; red `#b3261e` only for emergency/urgent.
- **Type:** Outfit headings (existing), slightly larger page titles; small uppercase labels for section names (existing `SectionLabel`).
- **Top bar (desktop):** logo mark + "GabAI" left; centred pill switch "Bisita | Alaala" (white thumb on a light-maroon track for the active item); right side "Emergency" as a red outline pill with a phone icon. Light, slightly translucent background with a hairline bottom border; same height as now.
- **Bottom tab bar (phones):** white bar with a soft top shadow; active tab gets a maroon pill behind its icon; Emergency icon in red (no solid red block).
- **Segmented controls:** sort options ("Pinakaangkop / Pinakamalapit / Libre o mura") and the Konsulta tabs become one pill track with a sliding white thumb; horizontal overflow scrolls with hidden scrollbar and edge fades.
- **Progress:** visit stage bar and "Hakbang x sa y" shown as short rounded segments above the page title (as in the mockup).
- **Motion:** keep `stepIn`; add hover lift (`translateY(-1px)` + stronger shadow) on clickable cards; thumb slide on segmented controls; all disabled under `prefers-reduced-motion`.

## Screen layouts
- **App width:** visit flow and Alaala widen from `max-w-5xl` to `max-w-7xl` with the same side padding.
- **Saan pupunta (desktop ≥ lg):** two columns, map `1fr` and list panel ~400px. Both share one height: `calc(100dvh - header - page title area)`, min 480px. The list is a white panel with the segmented sort at the top, the count, a scrolling list (hidden scrollbar, fade at bottom), and the "Susunod" button pinned at the panel's bottom. The location bar sits in the title row on the right as a white pill. Phones: map (~300px) above the list; unchanged order.
- **Other Paghahanda steps, Konsulta tabs, Pag-uwi, Alaala list/detail, Onboarding, Emergency, About:** apply the shared pieces; text-heavy content keeps a readable max width (~70ch) inside the wider page; card grids use the extra width (e.g. Alaala stats and visit list in two columns on desktop).

## Calls I made (check these)
- White cards instead of tinted ones, and no card borders (shadow only).
- Emergency stays in the top bar but as an outline button, not a solid red block; the red solid style stays for the in-flow urgent banner.
- `max-w-7xl` as the new width; map/list height tied to the viewport on desktop only.
- No new dependencies; Tailwind tokens added to `@theme` for card white and shadow.

## Left to the builder
Exact shadows/spacing within the values above, icon choices (lucide), fade-edge implementation, per-screen arrangement details consistent with this doc.

## Done means
Every screen listed above uses the new pieces; no hand-rolled card styles remain; tests and build pass; browser check at 375×812 and desktop shows no horizontal overflow, no visible inner scrollbars, map and list equal height on desktop, and nothing changed in behaviour.
