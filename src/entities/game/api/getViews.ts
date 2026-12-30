import getGames from '@entities/game/api/getGames';
import type { Game } from '@entities/game/model/types';

const OVERVIEW = 'https://gamejolt.com/site-api/web/discover/games/overview';
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const views: Record<string, number> = {};
let expiresAt = 0;
let pending: Promise<void> | null = null;

// false when Game Jolt did not give a number
async function ask({ id, gameJoltId }: Game): Promise<boolean> {
  if (!gameJoltId) return true;
  try {
    const response = await fetch(`${OVERVIEW}/${gameJoltId}`, {
      signal: AbortSignal.timeout(4000),
    });
    const json = (await response.json()) as {
      payload?: { profileCount?: number };
    };
    const count = json.payload?.profileCount;
    if (!count) return false;
    views[id] = count;
    return true;
  } catch {
    // the last known number stays
    return false;
  }
}

async function refresh(): Promise<void> {
  const answered = await Promise.all(getGames().map(ask));
  // a failed round is asked again soon
  expiresAt = Date.now() + (answered.every(Boolean) ? HOUR : MINUTE);
}

// page views of each game, asked from Game Jolt at most once an hour
async function getViews(): Promise<Record<string, number>> {
  if (Date.now() > expiresAt) {
    // requests arriving together share one round
    pending ||= refresh().finally(() => (pending = null));
    await pending;
  }
  return views;
}

export default getViews;
