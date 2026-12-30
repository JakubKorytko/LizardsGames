import games from '@entities/game/model/games.json';
import type { Game } from '@entities/game/model/types';

function getGames(): Game[] {
  return games;
}

export default getGames;
