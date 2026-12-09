---
name: Khoi Cao Portfolio
description: A flat, ink-and-paper portfolio with a single red, Bauhaus blocks and a playable turntable.
colors:
  red: "#d92332"
  red-dark-mode: "#ef3b4a"
  ink: "#171717"
  paper: "#f8f8f8"
  surface: "#ffffff"
  muted: "#6b6b6b"
  hairline: "#e5e5e5"
  tone: "#dcdcdc"
  on-red: "#ffffff"
  cover: "#171717"
typography:
  display:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(44px, 7vw, 96px)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(36px, 4.6vw, 64px)"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Manrope Variable, system-ui, sans-serif"
    fontSize: "clamp(20px, 1.7vw, 24px)"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "clamp(16px, 1.1vw, 18px)"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Oswald Variable, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    letterSpacing: "0.08em"
rounded:
  sm: "4px"
  md: "10px"
  pill: "999px"
spacing:
  gutter: "clamp(20px, 5vw, 80px)"
  section: "clamp(88px, 11vw, 160px)"
components:
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.on-red}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  card:
    backgroundColor: "{colors.cover}"
    rounded: "{rounded.md}"
---

# Design System: Khoi Cao Portfolio

## Overview

**Creative North Star: "The Listening Room"**

A quiet room with one record playing: clean paper, black vinyl, and a single red like the label at the centre of a disc. The page is flat and typographic; objects (the turntable) are the only things allowed to feel physical. Bauhaus blocks (circle, half-disc, triangle, square) and small 8-bit touches give it play without noise.

Hierarchy comes from weight and scale, not decoration: heavy Manrope headlines, plain Inter body, and uppercase Oswald labels. Red marks what to look at or press; everything else is ink, paper and grey.

**Key Characteristics:**
- One red on a neutral ink/paper scale; ink inverts in dark mode, so ink blocks flip automatically.
- Flat surfaces; soft gradient shading only on the turntable.
- Geometric Bauhaus clusters behind content, never behind body text without a solid block.
- Interactive pieces are real buttons drawn as objects (tonearm, speed dial).
- Content reveals on scroll; the hero has its own entrance.

## Colors

A restrained neutral scale with one accent.

### Primary
- **Label Red** (#d92332; #ef3b4a in dark mode): CTAs, emphasised words, selection, focus ring, the record label, the stylus and the counterweight band. Its rarity is the point.

### Neutral
- **Pressed-Vinyl Ink** (#171717): text, borders, ink blocks, the turntable's black. Becomes #f2f2f2 in dark mode.
- **Sleeve Paper** (#f8f8f8): page background (#121212 in dark mode).
- **Cover White** (#ffffff): raised surfaces (#1c1c1c in dark).
- **Liner-Note Grey** (#6b6b6b): secondary text (#a3a3a3 in dark).
- **Groove Hairline** (#e5e5e5): dividers. **Tone Grey** (#dcdcdc): Bauhaus tone blocks.
- **Project cover** (#171717): project cards stay dark in both themes.

### Named Rules
**The One Voice Rule.** Red is the only chroma in the UI.
**The Fixed-Part Rule.** Hard-coded colours are allowed only where a part must not theme (turntable body, covers).

## Typography

**Display Font:** Manrope Variable (system-ui fallback)
**Body Font:** Inter Variable
**Label Font:** Oswald Variable (`--font-label`, applied through `.mono`); JetBrains Mono only for diagram text.

**Character:** Geometric, tightly tracked display against a neutral body, with condensed uppercase Oswald Bold as the signage layer.

### Hierarchy
- **Display** (700, clamp 44–96px, 1.02): hero headline.
- **Headline** (700, clamp 36–64px, 1.06): section titles.
- **Title** (700, clamp 20–24px, 1.25): cards.
- **Body** (400, clamp 16–18px, 1.65): copy; lead paragraphs max 56ch.
- **Label** (Oswald 700, 13px, 0.08em, uppercase): section tags, nav, hints, record text.

### Named Rules
**The Signage Rule.** All uppercase labels use Oswald Bold; never uppercase Manrope or Inter.

## Layout

Single page, fixed order: Hero, Work, About, Capabilities, Education, Contact. Container max 1440px with a fluid gutter (20–80px) and section padding of 88–160px. Work is a 12-column grid with alternating wide (7) and narrow (5) cards, even cards offset 96px. The hero turntable sits right on desktop and under the headline on phones (≤767px). Breakpoints in use: 374, 767, 1023, 1100px. Touch targets are at least 40px.

## Elevation & Depth

Flat by default: depth comes from contrast, ink blocks and layered Bauhaus shapes, not shadows. The exception is the turntable, an object: diagonal gradients, soft blurred drop shadows under the platter, dial, cap and tonearm, and a fixed gloss over the record.

### Named Rules
**The Object-Only Shadow Rule.** Soft offset-and-blur shadows only on the turntable. No hard offset shadows anywhere.

## Shapes

Pill buttons and chips (999px), 10px cards, 4px focus corners. Section decoration is flat Bauhaus geometry (circles, half-discs, triangles, squares) in red, ink and tone. The vinyl (circles, microgrooves) is the signature silhouette; the 8-bit pointer hand is pixelated with sharp edges.

## Components

### Buttons
- **Shape:** pill (999px), 48px min height, 56px for large.
- **Primary:** red fill, white text; hover inverts to ink fill with paper text; arrow icon nudges 3px right.
- **Ghost:** ink outline; hover turns border and text red.

### Chips
- Pill chips in the label font with hover feedback; an icon-only variant for controls.

### Cards / Containers
- 10px radius, dark cover with diagram art that responds on hover; wide/narrow rhythm.

### Navigation
- Fixed translucent bar: wordmark, EN/VI and theme toggles, Menu drawer; active section underlined via scroll-spy.

### Turntable (signature)
- Interactive SVG: black vinyl with microgrooves and a red label with circular text; the tonearm toggles play/pause and drops onto the record; cream speed dial with black numerals, white cap and a fixed triangle pointer; a muted hint and an 8-bit "try this" hand with an Oswald label.

## Do's and Don'ts

### Do:
- **Do** use red only for emphasis, action and the record label.
- **Do** set uppercase labels in Oswald Bold.
- **Do** keep decorative shapes `aria-hidden` and put a solid block behind any text they would sit under.
- **Do** respect `prefers-reduced-motion` and keep content visible without JS.
- **Do** keep both locale files in sync when adding copy.

### Don't:
- **Don't** add a second accent colour or gradient text.
- **Don't** use hard offset (neo-brutalist) shadows, or shadows on flat page surfaces.
- **Don't** clip the 3D model: camera distance must track its bounding radius.
- **Don't** let shapes cover body copy or the turntable controls.
