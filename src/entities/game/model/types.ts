interface Game {
  id: string;
  name: string;
  price: string;
  img: string;
  link?: string;
  desc: string;
  disabled?: boolean;
  tba?: boolean;
  playCountLink?: string;
}

export type { Game };
