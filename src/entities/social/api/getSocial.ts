import site from '@entities/social/model/site.json';
import type { SocialProfile } from '@entities/social/model/types';
import { GAME_JOLT_PROFILE } from '@shared/config/links';

function getSocial(): SocialProfile {
  const links = site.links.map((link) =>
    link.id === 'gamejolt' ? { ...link, link: GAME_JOLT_PROFILE } : link,
  );
  return { ...site, links };
}

export default getSocial;
