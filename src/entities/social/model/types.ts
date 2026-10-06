interface SocialLink {
  label: string;
  img: string;
  link?: string;
}

interface SocialProfile {
  links: SocialLink[];
  contactEmail: string;
}

export type { SocialLink, SocialProfile };
