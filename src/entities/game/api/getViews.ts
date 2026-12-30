import getGames from '@entities/game/api/getGames';
import type { Game } from '@entities/game/model/types';
import { GAME_JOLT_OVERVIEW } from '@shared/config/links';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

const views: Record<string, number> = {};
let expiresAt = 0;
let pending: Promise<void> | null = null;

interface Overview {
  payload?: { profileCount?: unknown };
}

function profileCount(json: unknown): number | undefined {
  const count = (json as Overview | null)?.payload?.profileCount;
  return typeof count === 'number' ? count : undefined;
}

// false when Game Jolt did not give a number
async function ask({ id, gameJoltId }: Game): Promise<boolean> {
  if (!gameJoltId) return true;
  try {
    const response = await fetch(`${GAME_JOLT_OVERVIEW}/${gameJoltId}`, {
      signal: AbortSignal.timeout(4000),
    });
    const count = profileCount(await response.json());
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

// page views of each game, asked from Game Jolt again once the last answer expires
async function getViews(): Promise<Record<string, number>> {
  if (Date.now() > expiresAt) {
    // requests arriving together share one round
    pending ||= refresh().finally(() => (pending = null));
    await pending;
  }
  return views;
}

export default getViews;
