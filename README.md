# Maison Riviera — Demo Website

A showpiece website for a fictional lakeside retreat, built to demonstrate
what a top-tier finish looks like in the browser: **a place you walk
through, not a page you read.** There is no video anywhere on the page —
every effect is live code.

**Live:** https://mmeeeeet.github.io/demo-website/

## Techniques on display

| Technique | How it works |
| --- | --- |
| **Layered hero** | One photograph is stacked twice — sky layer behind, shoreline layer in front — with the word RIVIERA and its blurred, flipped reflection sandwiched between them. Scroll and pointer drift move the layers at different rates. |
| **Portal zoom** | The glowing lantern on the house is a door. Clicking it scales the whole hero stage 6× toward the lantern and lands you inside the walkthrough. |
| **Scroll camera** | A 520vh section with a sticky stage. GSAP ScrollTrigger scrubs scroll progress; each room dollies in from a deep zoom, holds while its title is readable (≈70% travel / 30% hold), then the next room travels over it. A side rail jumps between rooms. |
| **Scene counter** | A fixed `Scène NNN / 640` readout and gold progress line track overall page progress. |
| **Levels explorer** | Hover/tap Le Lac, La Forêt or Le Ciel and the photograph, facts and nightly price crossfade — the same data also drives the booking estimate. |
| **Live booking estimate** | Nights × level rate, updated as you type; submitting opens a pre-filled email to the concierge. |

The design system is a royal palette — deep royal purple `#0d0521`, royal
blue `#2e3fa3`, gold `#d4af37` on lavender-tinted ivory — set in Bodoni Moda
(headlines), Cinzel (labels, buttons, nav) and Cormorant Garamond (body).
All tokens live as CSS custom properties in `src/styles/base.css`.
Reduced-motion preferences are respected throughout.

## Stack

- **TypeScript** (strict) + **Vite 6**
- **GSAP 3 + ScrollTrigger** for the scroll camera — the one place an
  animation library genuinely earns its weight. There is deliberately no
  WebGL here: the walk is photographic crossfade-and-dolly, not 3D
  geometry, so Three.js would be dead weight.
- **Modular vanilla CSS** — tokens, components, chrome, hero, walk and
  section styles in separate files, imported in cascade order.
- No framework, no backend: content is typed data in `src/data/content.ts`.

## Project structure

```
index.html            Vite entry — semantic markup for every section
public/assets/        Photographs at their real resolutions
src/
  main.ts             Entry point — wires the feature modules
  data/content.ts     Levels and menus as typed data
  lib/                Typed DOM helpers, math, shared scroll bus
  modules/            One module per feature: chrome, hero, walk,
                      levels, menu, booking, reveal
  styles/             Split stylesheet (tokens → components → sections)
docs/                 Production build, committed for GitHub Pages
```

## Run it

```bash
npm install
npm run dev        # local dev server
npm run build      # type-check (tsc --noEmit) + build into docs/
npm run preview    # preview the production build
```

## Deployment

GitHub Pages serves the committed production build from `docs/` on the
`main` branch. To ship a change: edit `src/`, run `npm run build`, commit
the source and the refreshed `docs/` together.
