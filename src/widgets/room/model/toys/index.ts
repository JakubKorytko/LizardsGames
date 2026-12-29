// Small TV toys built from the cover art. They are not the games, only a taste of each one.
import { catcher } from './catcher';
import { cow } from './cow';
import { dark } from './dark';
import { fnaf } from './fnaf';
import { noDisc } from './idle';

// keyed by game id
const gameToys: Record<string, () => ReturnType<typeof noDisc>> = {
  fnaf,
  cow,
  dark,
};

export { catcher as secretToy, gameToys, noDisc };
export { images as toyImages } from './common';
export type { Pointer, Toy } from './common';
