<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.png" />
  <img src="public/room/brand/logo.png" alt="LizardsGames logo" width="96" />
</picture>

# LizardsGames

**The website of a small indie studio: one room with a TV, a lamp and a hungry chameleon.**

[![CI](https://github.com/JakubKorytko/LizardsGames/actions/workflows/ci.yml/badge.svg)](https://github.com/JakubKorytko/LizardsGames/actions/workflows/ci.yml)
[![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-2f7d36)](LICENSE)
[![Astro](https://img.shields.io/badge/Astro-7-2f7d36)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-2f7d36)](tsconfig.json)

[Live site](https://lizards.games) | [Features](#features) | [Run it](#run-it) | [Project structure](#project-structure)

<img src="docs/home.png" alt="The room: game boxes on a shelf, a TV and the chameleon" width="900">

</div>

- **No framework on the client**: Astro renders the page, plain TypeScript and canvas do the rest.
- **One room, every screen**: separate layouts for desktop, tablet and phone, in both orientations.
- **Motion on request**: `prefers-reduced-motion` turns the flights and animations off.

## Features

- **Game shelf**: put a box in the TV to read about the game, open it on Game Jolt and try a small toy based on it
- **Game Jolt views**: asked from Game Jolt by the server and kept for an hour, a failed round is retried after a minute
- **Chameleon**: watches the firefly cursor, catches it (click to feed), moves house after every third meal and takes the color of what you point at
- **Lamp**: turn it off to light up the sign and play it with the firefly
- **To do list and secrets**: six small tasks and three hidden stickers that open one more channel

## Run it

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/JakubKorytko/LizardsGames.git
cd LizardsGames
npm install
npm run dev
```

The dev server listens on port 3001.

| Script          | What it does                 |
| --------------- | ---------------------------- |
| `npm run build` | Production server in `dist/` |
| `npm start`     | Run the built server         |
| `npm run check` | Type check                   |
| `npm run lint`  | Oxlint                       |
| `npm run fmt`   | Format with oxfmt            |

`PORT` sets the server port and `HOST` the interface, all of them by default.

### With Docker

```bash
./run.sh 3001
```

The port must be between 3000 and 4000.

## Project structure

```
src/
|-- app/         # Page layout
|-- entities/    # Games and social links, with their data
|-- pages/       # Routes, redirects and the views endpoint
|-- shared/      # Code shared between pages
`-- widgets/     # The room: markup, styles and scripts
```

## License

Copyright (c) 2026 Jakub Korytko.

Source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE): noncommercial use, changes and redistribution are allowed. Commercial use needs separate written permission: contact@lizards.games.

The LizardsGames name, logo, characters, game art and other graphics are not covered by the license. All rights reserved.

It also does not cover material that is not mine:

- Five Nights at Freddy's and its characters belong to Scott Cawthon. FNAF Clicker is a fan game.
- The fonts Patrick Hand and Press Start 2P are under the SIL Open Font License, see [`public/room/fonts/`](public/room/fonts/).
