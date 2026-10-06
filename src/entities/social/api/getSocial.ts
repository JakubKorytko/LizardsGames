import site from '@entities/social/model/site.json';
import { gfx } from '@shared/gfx';

import type { SocialProfile } from '@entities/social/model/types';

function getSocial(): SocialProfile {
  return {
    ...site,
    links: site.links.map((link) => ({
      ...link,
      img: gfx(link.img),
    })),
  };
}

export { getSocial };
