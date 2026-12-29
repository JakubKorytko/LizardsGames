interface Game {
  id: string;
  name: string;
  img: string;
  link?: string;
  desc: string;
  disabled?: boolean;
  tba?: boolean;
  gameJoltId?: number;
}

export type { Game };
