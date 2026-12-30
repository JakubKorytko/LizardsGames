import { $$ } from '@widgets/room/lib/dom';
import { wear } from './chameleon';

function initColors(): void {
  // the chameleon takes the color of whatever is pointed at
  $$('.case, .fig').forEach((el) => {
    const on = () => wear(el.dataset.id);
    const off = () => wear();
    el.addEventListener('pointerenter', on);
    el.addEventListener('pointerleave', off);
    el.addEventListener('focus', on);
    el.addEventListener('blur', off);
  });
}

export default initColors;
