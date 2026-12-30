import getGames from '@entities/game/api/getGames';
import redirectTo from '@shared/api/redirect';

function redirectToGame(id: string): Response {
  const link = getGames().find((game) => game.id === id)?.link;
  return redirectTo(link ?? 'https://gamejolt.com/@LizardsGames/games');
}

export default redirectToGame;
