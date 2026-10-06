# LizardsGames Website

Shelf site for LizardsGames. Astro renders the lounge and TypeScript runs the case and lamp.

## Requirements

- Node.js >= 22.12
- npm

## Scripts

- `npm run dev` — dev server on port 3001
- `npm run build` — production server in `dist/`
- `npm start` — run the built server
- `npm run check` — typecheck
- `npm run lint` — Oxlint
- `npm run fmt` — oxfmt

`PORT` sets the server port (default 3001 in dev, and whatever `run.sh` passes in Docker). `HOST` defaults to all interfaces.

`PUBLIC_GFX_FULL_RES=true` in `.env` serves `gfx/full-res`. Leave it unset for the smaller `gfx` files. The choice is baked at build time, so set it before `npm run build` or `./run.sh`.

## Docker

```bash
./run.sh 3001
```

Port must be between 3000 and 4000.
