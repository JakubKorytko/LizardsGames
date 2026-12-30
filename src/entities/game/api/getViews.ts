import getGames from '@entities/game/api/getGames';

const OVERVIEW = 'https://gamejolt.com/site-api/web/discover/games/overview';
const HOUR = 60 * 60 * 1000;

const views: Record<string, number> = {};
let fetchedAt = 0;

async function refresh(): Promise<void> {
  await Promise.all(
    getGames().map(async ({ id, gameJoltId }) => {
      if (!gameJoltId) return;
      try {
        const response = await fetch(`${OVERVIEW}/${gameJoltId}`, {
          signal: AbortSignal.timeout(4000),
        });
        const json = (await response.json()) as {
          payload?: { profileCount?: number };
        };
        const count = json.payload?.profileCount;
        if (count) views[id] = count;
      } catch {
        // the last known number stays when Game Jolt does not answer
      }
    }),
  );
}

// page views of each game, asked from Game Jolt at most once an hour
async function getViews(): Promise<Record<string, number>> {
  if (Date.now() - fetchedAt > HOUR) {
    fetchedAt = Date.now();
    await refresh();
  }
  return views;
}

export default getViews;
