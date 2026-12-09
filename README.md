# Khoi Cao — Portfolio (MVP)

Single-page portfolio: React + TypeScript + Vite, deployed to GitHub Pages.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

## Content
- `src/data/site.ts` — email, LinkedIn, CV path, contact-form endpoint (**TODOs before launch**).
- `src/data/projects.ts` — project list (tech, links, grid size). Add a project here, plus its copy in both locale files.
- `src/i18n/en.ts`, `src/i18n/vi.ts` — all visible text, EN / VI.
- CV PDF lives at `public/Khoi-Cao-CV.pdf` (replace the file to update the download).
- SEO: `index.html` holds the title, description, Open Graph/Twitter tags, JSON-LD (Person/WebSite) and a crawler fallback; `public/og-image.png`, `sitemap.xml` (bump `lastmod` on releases), `robots.txt` and `llms.txt` sit alongside it. If you change the domain, update the URLs in all of them.

## Deploy
Push to `main` of a repo named `KH-915.github.io`, then set **Settings → Pages → Source: GitHub Actions**.
`.github/workflows/deploy.yml` installs, type-checks, builds and publishes `dist/`.
For a project repo instead, change `base` in `vite.config.ts` to `"/<repo-name>/"`.

### First deploy checklist
2. Create the repo `KH-915/KH-915.github.io` on GitHub (public).
3. `git init && git add . && git commit -m "Initial portfolio" && git branch -M main`
4. `git remote add origin https://github.com/KH-915/KH-915.github.io.git && git push -u origin main`
5. Repo **Settings → Pages → Source: GitHub Actions**; wait for the "Deploy to GitHub Pages" run.
6. Open https://kh-915.github.io/, then add it in Google Search Console and submit `sitemap.xml`.
7. Check the share preview (e.g. the LinkedIn Post Inspector) and run PageSpeed Insights.
Before going public, confirm you have the rights to the hero track in `public/audio/afternoon-lullaby.mp3`.
