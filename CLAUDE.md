# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Single-page portfolio (React 19 + TypeScript + Vite), deployed to GitHub Pages from `main` via `.github/workflows/deploy.yml`. No test runner or linter is configured.

## Commands

```bash
npm run dev        # Vite dev server, http://localhost:5173
npm run typecheck  # tsc --noEmit (the only static check; run it after edits)
npm run build      # typecheck + vite build into dist/
npm run preview    # serve dist/
```

`vite.config.ts` sets `base: "/"` (root Pages repo `KH-915.github.io`); a project repo needs `"/<repo>/"`. Asset URLs that bypass Vite (e.g. the audio track) must go through `import.meta.env.BASE_URL`.

## Architecture

- **Content lives in data, not JSX.** All visible copy is in `src/i18n/en.ts`; `vi.ts` must match its shape (`Dict = typeof en`), so adding a key to `en.ts` forces the same key in `vi.ts`. Project data is `src/data/projects.ts`; contact links and the form endpoint are `src/data/site.ts` (empty values hide their UI; several are still TODO placeholders).
- **Preferences** (`src/providers/Preferences.tsx`): theme (`data-theme` on `<html>`, set before paint by an inline script in `index.html`) and language, both persisted in localStorage. Components read `t` via `usePrefs()`.
- **Page** (`src/App.tsx`): fixed order Hero → Work → About → Capabilities → Education → Contact. Section ids come from `sections` in `site.ts` and drive the navbar's active state (`useActiveSection` in `src/hooks.ts`).
- **Styling** is one global `src/styles.css` (no CSS modules/Tailwind). Palette is CSS variables on `:root` with a `[data-theme="dark"]` override: ink/paper neutrals plus a single red. `--ink` inverts in dark mode, so "ink blocks" (section labels, About panel, Bauhaus shapes) automatically flip; hard-coded colors are used only where a part must stay fixed (the turntable body, covers).
- **Fonts** are self-hosted via `@fontsource*`: Manrope (display), Inter (body), Oswald (`--font-label`, used by the `.mono` utility class for all uppercase labels despite its name), JetBrains Mono (diagram text only).

### Scroll reveal
`useReveal` (called once in `App`) adds `reveal-ready` to `<html>` and an `is-visible` class to any `[data-reveal]` element entering the viewport (also catches elements mounted later). Content is hidden only under `.reveal-ready`, so no-JS stays visible. Set `--i` inline for sibling stagger. The hero has its own CSS entrance and is not revealed this way.

### Hero turntable (`src/components/Turntable.tsx`)
Interactive SVG record player; hero visual on desktop, placed under the headline on phones (`.hero-copy { display: contents }` + `order` in the ≤767px media query).
- Record spin is driven by a `requestAnimationFrame` loop that integrates an angle and eases velocity (so it spins up/coasts down), not a CSS animation. The loop is guarded by `spin.raf`; the unmount cleanup must reset it to 0 or React StrictMode's double-mount leaves it permanently blocked.
- Play/pause starts audio inside the click handler (browser autoplay rule); tonearm defaults to parked. `<audio>` track is `public/audio/afternoon-lullaby.mp3` (about 5 MB; confirm its licence before public deploy).
- The speed dial prints classic marks (33/45/78/91) but the real playback rates are `RATES = [1, 1.25, 1.5, 1.75]` in the same order; the dial ring rotates by a monotonically increasing click count so it never unwinds.
- Controls are real `<button>`s absolutely positioned over the drawn parts (percent coords tied to the SVG viewBox `0 24 400 352`); change the viewBox and these `left/top` percentages in `styles.css` (`.tt-arm`, `.tt-knob`) together.

### Three.js scene
`HeroScene.tsx` (wireframe icosahedron + orbiting red cube) is lazy-loaded and now mounted only at the end of the page by `ContactScene.tsx` (IntersectionObserver gate). Camera distance is recomputed on resize from `BOUNDING_RADIUS` so the model never clips the canvas; keep that when changing geometry.

### Decorative shapes
`Shapes.tsx` holds the per-section Bauhaus clusters (flat SVG using palette tokens, absolutely positioned behind content via `.has-shapes`). They are `aria-hidden` and must never sit under body text without a solid block behind it.

## Conventions worth knowing

- Accessibility-minded: custom pixel cursor (`CustomCursor.tsx`) is disabled for coarse pointers; `prefers-reduced-motion` is handled in CSS and in `Turntable` (no spin, no looping hand animation).
- `.impeccable/` and design notes from the Impeccable design skill may exist locally; the repo has no PRODUCT.md/DESIGN.md.
- README's Content/Deploy sections are accurate for adding projects (`projects.ts` + both locale files), the CV (`public/Khoi-Cao-CV.pdf` + `site.cv`), and GitHub Pages setup.
