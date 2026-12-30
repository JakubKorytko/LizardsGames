import site from '@entities/social/model/site.json';
import type { SocialProfile } from '@entities/social/model/types';

function getSocial(): SocialProfile {
  return site;
}

export default getSocial;
