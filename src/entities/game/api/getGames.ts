import games from '@entities/game/model/games.json';
import { gfx } from '@shared/gfx';

import type { Game } from '@entities/game/model/types';

function getGames(): Game[] {
  return games.map((game) => ({
    ...game,
    img: gfx(game.img),
  }));
}

export { getGames };
