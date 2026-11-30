# Travel Guide — Frontend

A minimal, modern React client for the QR-based resort travel guide. Built with **Vite + React JSX + SCSS** — no UI framework, no CSS utility library, no component kit.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

```bash
npm run build     # production bundle in dist/
npm run preview   # serve the production bundle locally
```

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Landing page: scan, explore, plan |
| `/scan` | Camera QR scanner with manual-code and demo fallbacks |
| `/options` | One clear choice after a scan |
| `/r/:slug` | Resort guide with tabs for dining, activities and services |
| `/preferences` | Travel style, group and budget |
| `/planner` | Build a day plan from duration, location and interests |
| `/planner/results` | Editable itinerary with directions, copy and download |

Routing uses the browser History API via `src/hooks/useRoute.js`, so deep links such as `/r/sirsi-retreat` work with the existing QR strategy. When deploying, configure the host to serve `index.html` for unknown paths.

## Design system

- `src/styles/_tokens.scss` — colours, type scale, spacing, radii, shadows, breakpoints.
- `src/styles/_mixins.scss` — responsive, focus-ring and card helpers.
- `src/styles/_base.scss` — reset, layout primitives, motion preferences.
- `src/styles/_components.scss` — reusable UI classes (`button`, `option-card`, `timeline`, …).
- `src/styles/_pages.scss` — page-level layout classes.

Class names use descriptive, BEM-style names (`block__element--modifier`) so the markup stays readable. The interface is mobile-first, uses a single accent colour, large touch targets, visible focus states and reduced-motion support.

## Architecture

```
src/
  components/   Reusable UI pieces (Button, Icon, Chip, StepProgress, …)
  pages/        One file per route
  hooks/        Routing and geolocation
  data/         Local resort, place and preference catalogue
  lib/          Itinerary engine, formatting, storage and QR helpers
  styles/       SCSS design system
```

All data is local in this version. The itinerary engine ranks nearby places by selected interests and estimated travel time, then recalculates legs when stops are added or removed. No account or backend is required for the core flow.
