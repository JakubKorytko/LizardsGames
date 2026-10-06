# LizardsGames Website

Shelf site for LizardsGames. Astro renders the lounge, TypeScript runs the case and lamp, and a Node server keeps the clicker score endpoint.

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

## Docker

```bash
./run.sh 3001
```

Port must be between 3000 and 4000.
