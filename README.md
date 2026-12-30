# bmc-website

Personal site for Blake McDowall: a canvas space-shooter on the home page and a **Garden Library** at `/garden` (plants and sections).

Stack: Next.js, React, TypeScript, Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The garden loads live data with no extra setup.

## Garden data

The connection is in [`src/config/garden.ts`](src/config/garden.ts). Table definitions are in `supabase/migrations`.

## Edit name and links

Update [`src/config/site.ts`](src/config/site.ts).

## Architecture

**Home**

- `src/app/page.tsx` — entry; mounts the game
- `src/components/TopNav.tsx` — external links nav
- `src/components/GameShell.tsx` — canvas host
- `src/components/Overlay.tsx` — idle / game over / mobile messaging
- `src/components/ScoreDisplay.tsx` — score chip
- `src/game/*` — state, loop, render, input, spawn, collision, entities

**Garden**

- `src/app/garden/*` — library home, plants, sections, export
- `src/lib/garden/*` — data fetch, types, slugs, normalization
- `src/components/garden/*` — UI shell, cards, filters, export
- `src/app/garden/error.tsx`, `not-found.tsx` — shown when data fails to load or a page does not exist

## Notes

- Desktop game: `Left`, `Right`, and `Space`.
- Mobile home: same shell and motion; preview mode by design (no full play controls).
