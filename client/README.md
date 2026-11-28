# Travel Guide — Client (Frontend)

React frontend for the Travel Guide Platform, built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Current flow

1. **`/`** — landing page with a "Scan QR code" call to action.
2. **`/scan`** — camera QR scanner (`jsQR`) with two fallbacks: a demo scan and manual code entry.
3. **`/options`** — select one of four travel actions: Explore destinations, Find a resort, Plan my trip, Set my preferences.
4. **`/continue/[option]`** — confirmation screen for the selected action.

The scan result is kept in `sessionStorage` for the current tab. `src/services/qr.ts` normalizes plain codes, deep links, and JSON QR payloads. `src/services/api.ts` is the single place where future Django REST API calls will live.

## Run locally

Requires Node.js 20.9+ (Node 26 was used during setup). Next.js 16 is used with the App Router.

```bash
cd client
npm install
cp .env.example .env.local   # optional: point at the Django API
npm run dev
```

Open http://localhost:3000

Camera scanning requires `localhost` or HTTPS. Use "Try a demo scan" if camera access is unavailable.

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
│   │   └── continue/        # Selected-option screen
│   ├── components/          # Shared UI (header, footer, scanner)
│   ├── features/            # Flow-specific components and option config
│   ├── services/            # QR parsing, session, API client
│   └── types/               # Shared TypeScript types
└── public/                  # Static assets (added when needed)
```
