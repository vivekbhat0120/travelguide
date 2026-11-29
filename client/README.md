# Travel Guide — Client (Frontend)

React frontend for the Travel Guide Platform, built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Current flow

1. **`/`** — landing page with a "Scan QR code" call to action.
2. **`/scan`** — camera QR scanner (`jsQR`) with two fallbacks: a demo scan and manual link entry.
3. **`/options`** — select one of four travel actions: Explore destinations, Find a resort, Plan my trip, Set my preferences.
4. **`/planner`** (also `/continue/planner`) — interactive trip planner. It asks for high-accuracy GPS the moment a scan finishes or "Plan my trip" is clicked, then uses your starting point, a chosen number of days **or hours**, saved preferences and places to build a plan. The **Preferences** button opens a modal for travel group, interests, budget and trip length.
5. **`/planner/results`** — full-screen smart trip results. Each place card shows a photo, slot, approximate visit time, distance from the start and from the previous stop, plus **Download**, **Directions** (Google Maps) and **Remove** actions. Removing a place recalculates the route distance, travel time and time at places instantly, and the change is saved on the device. **Edit plan** returns to the form; **Restore all places** undoes removals.
6. **`/continue/[option]`** — confirmation screen for the remaining actions. **Set my preferences** opens an interactive form for travel group, interests, budget, and trip length.

The platform is part of **TREC** ([treccompany.com](https://treccompany.com)), a digital marketing company for resorts, hotels and homestays in India. The home page opens with a prominent, translated **TREC spotlight** that highlights the company's experience, services, values, booking-growth results, location and contact details. A footer credit links to TREC as well.

The scan result is kept in `sessionStorage` for the current tab. Travel preferences, the last GPS result, and the last planner inputs are saved in `localStorage` so they persist across visits without an account. `src/services/location.ts` requests `{ enableHighAccuracy: true }` and deduplicates simultaneous prompts; coordinates never leave the browser. `src/services/qr.ts` normalizes plain codes, deep links, and JSON QR payloads. `src/services/api.ts` is the single place where future Django REST API calls will live.

## Interface preferences

The interface supports three languages — English, Kannada, and Hindi — plus a clear light/dark segmented control.

- On a first visit, the theme follows the device setting. Choosing Light or Dark saves an explicit choice that overrides the device from then on.
- Language and theme are stored in cookies (`tg-locale`, `tg-theme`). A pre-paint script in the root layout applies the saved theme before the page renders.
- All visible copy, including page metadata, comes from `src/lib/i18n.ts`.
- Theme tokens and reusable UI classes live in `src/app/globals.css`.
- Switching language or theme updates the page immediately and persists across reloads and navigation.

## Run locally

Requires Node.js 20.9+ (Node 26 was used during setup). Next.js 16 is used with the App Router.

```bash
cd client
npm install
cp .env.example .env.local   # optional: point at the Django API
npm run dev
```

Open http://localhost:3000

Camera scanning and GPS require `localhost` or HTTPS. Use "Try a demo scan" if camera access is unavailable; the planner also accepts a manually entered starting point if location access is blocked.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | Run TypeScript checks |

## Structure

```text
client/
├── src/
│   ├── app/                 # App Router pages
│   │   ├── page.tsx         # Landing
│   │   ├── scan/            # QR scanner
│   │   ├── options/         # Option selection
│   │   ├── planner/         # Trip planner + results screens
│   │   └── continue/        # Selected-option screen
│   ├── components/          # Shared UI (header, footer, scanner, preferences, steps)
│   ├── features/            # Flow-specific components and option config
│   ├── lib/                 # Dictionaries and preference helpers
│   ├── services/            # QR parsing, session, API client
│   └── types/               # Shared TypeScript types
└── public/                  # Static assets (added when needed)
```
