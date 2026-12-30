import getGames from '@entities/game/api/getGames';
import redirectTo from '@shared/api/redirect';
import { GAME_JOLT_PROFILE } from '@shared/config/links';

function redirectToGame(id: string): Response {
  const link = getGames().find((game) => game.id === id)?.link;
  return redirectTo(link ?? `${GAME_JOLT_PROFILE}/games`);
}

export default redirectToGame;
