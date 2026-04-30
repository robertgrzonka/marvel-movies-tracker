# Road to Doomsday

Polished **MCU watch-path tracker** for the road to **Avengers: Doomsday** (target release messaging: December 18, 2026). Designed for **`doomsday.theguys.dev`** deployment.

Fan-made and unofficial — not affiliated with Marvel or Disney.

## What changed from the legacy project

The original repo was a **plain HTML/CSS/JS** checklist (Font Awesome icons, phase + chronological sort). Data lived inline in `script.js`; progress used **`localStorage` keys** like ``movie-${title}``.

This version is a **Vite + React 19 + TypeScript** SPA with Tailwind CSS v4 (`@tailwindcss/vite`), reusable components, a typed catalog (`src/data/mcuTitles.ts`), and a **`useWatchProgress`** hook persisting **`road-to-doomsday-progress-v1`** in `localStorage`. Legacy storage keys were **not** migrated automatically — export/import is the safest path across versions.

## Local development

```bash
npm install
npm run dev
```

Open the URL Vite prints (typically `http://localhost:5173`).

Production build preview:

```bash
npm run build
npm run preview
```

## Product surface

- Cinematic hero, live countdown to the configured Doomsday date, summary progress.
- **Watch path**: cards with watched / favorite / rewatch toggles (`aria-pressed` on toggle-style buttons), badges, phase, tags.
- Filters: watch status, format, importance, multiverse-only, curated **recommended path**, search, sort modes (release / recommended / phase).
- Stats on the entire catalog vs. filtered card list.
- **Export / import** JSON backups, “Unwatch Doomsday spine”, full reset — all with confirmations where destructive.

Dataset comments and editorial tags live in **`src/data/mcuTitles.ts`** so you can adjust the roadmap without touching UI logic. That file is the **single source of truth** for curated fields such as **`recommendedOrder`**, **`importance`**, **`isEssentialForDoomsday`**, **`doomsdayRelevance`**, **`tags`**, **`notes`**, and optional **`mcuApiMovieId` / `mcuApiTvShowId`** so scripts/enrichment line up cleanly with [MCUAPI](https://github.com/AugustoMarcelo/mcuapi).

Derived numbers (completion %, time estimates, etc.) live in **`src/utils/progress.ts`**.

### MCUAPI enrichment (never required)

The UI may **quietly hydrate** posters, missing runtimes, short overviews, and phase hints via `src/services/mcuApi.ts` + `mcuApi.mapper.ts` (`useMcuCatalogEnrichment` in **`App.tsx`**). Rendering **never waits** on the remote API — if MCUAPI (`https://mcuapi.up.railway.app`) is unavailable, posters simply stay blank and your curated metadata remains visible.

Maintainers can run:

```bash
npm run sync:mcu-api
```

This writes **`src/data/mcuApi.snapshot.local.json`** and **`src/data/mcu.enrichment.preview.local.json`** for manual review (`*.local.json` is gitignored). Set `MCU_API_FULL_SNAPSHOT=1` before the command to embed full payloads inside the snapshot for deeper diffs against their database.

## Vercel

1. Root directory: repo root (`vite.config.ts` + `package.json`).
2. **Build command:** `npm run build`.
3. **Output directory:** `dist`.
4. **Install command:** default `npm install`.
5. **Framework preset:** Vite (optional; static output works too).

`vercel.json` includes SPA-style rewrites to `index.html` for future optional client routing — safe for a single-route app.

6. Domain: add **`doomsday.theguys.dev`** in the project’s Domains UI and apply DNS instructions Vercel provides.

No secrets or backend required for this build.
