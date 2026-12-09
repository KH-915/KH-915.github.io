# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Hiring managers and engineering/design leads who skim quickly to judge whether Khoi Cao is worth contacting; clients and studios looking for a creative web partner; and peers in the design and developer community who judge craft. Bilingual audience (English and Vietnamese). *Confirmed by the owner: all of the above.*

## Product Purpose
A single-page personal portfolio for Khoi Cao, a creative software engineer (B.Eng. Computer Science, Ho Chi Minh City University of Technology). It presents selected work, background, capabilities, education/experience and a way to get in touch. Success is a visitor who understands what Khoi builds and contacts them or downloads the CV.

## Positioning
Engineering and creative technology in one person: the page itself is the proof of craft (interactive turntable hero with real audio, Three.js scene, scroll reveals), not a template with project cards.

## Operating Context
Static site on GitHub Pages (`KH-915.github.io`), deployed from `main` via GitHub Actions. Content lives in data files (`src/i18n/en.ts`, `vi.ts`, `src/data/projects.ts`, `src/data/site.ts`).

## Capabilities and Constraints
- React 19 + TypeScript + Vite, single global stylesheet; EN/VI language switch and light/dark theme, both persisted.
- Fixed section order: Hero, Work, About, Capabilities, Education, Contact.
- Contact links and the form endpoint in `src/data/site.ts` are still TODO placeholders; an empty value hides its UI.
- CV path is `public/Khoi-Cao-CV.pdf` (file must be supplied).
- Hero audio `public/audio/jazz-noir.mp3` is a 4-minute cut of a longer track; licensing is unresolved and must be cleared before a public deploy.
- Undecided: final contact email/LinkedIn values, form provider.

## Brand Commitments
Name "Khoi Cao". Existing identity the owner asked to keep: red `#d92332` / ink `#171717` / grays / white, Bauhaus shapes, 8-bit touches, Oswald Bold uppercase labels.

## Evidence on Hand
Project entries in `src/data/projects.ts`; education and internship copy in the locale files. No testimonials or metrics exist; none should be invented.

## Product Principles
1. The page demonstrates the skill: interaction and craft over description.
2. Content stays in data and both languages stay in sync.
3. Motion and sound are opt-in and respect `prefers-reduced-motion`; nothing hides content without JS.
4. Never fabricate claims, clients or numbers.

## Accessibility & Inclusion
Real buttons for interactive parts, decorative shapes `aria-hidden`, custom cursor disabled on coarse pointers, reduced-motion respected, EN/VI parity.
