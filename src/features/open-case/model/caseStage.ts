const OPEN_TRANSFORM = 'translateX(46%) rotateX(-5deg) rotateY(-30deg)';
const markerMap = new WeakMap<HTMLElement, Comment>();

function isCompactLayout(): boolean {
  return window.matchMedia('(max-width: 800px)').matches;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function syncOverlay(open: boolean): void {
  const backdrop = document.querySelector('.case-backdrop');
  const closeBtn = document.querySelector('.case-close');
  if (backdrop instanceof HTMLElement) {
    backdrop.hidden = !open;
  }
  if (closeBtn instanceof HTMLElement) {
    closeBtn.hidden = !open;
  }
}

function parkCase(el: HTMLElement): void {
  if (el.dataset.homeParent === 'parked') {
    return;
  }
  const parent = el.parentElement;
  if (!parent) {
    return;
  }
  const next = el.nextSibling;
  const marker = document.createComment('case-home');
  if (next) {
    parent.insertBefore(marker, next);
  } else {
    parent.appendChild(marker);
  }
  el.dataset.homeParent = 'parked';
  markerMap.set(el, marker);
  document.body.appendChild(el);
}

function restoreCase(el: HTMLElement): void {
  const marker = markerMap.get(el);
  if (!marker) {
    return;
  }
  markerMap.delete(el);
  delete el.dataset.homeParent;
  const parent = marker.parentElement;
  if (!parent) {
    return;
  }
  parent.insertBefore(el, marker);
  marker.remove();
}

function restartLidOpen(el: HTMLElement): void {
  const lid = el.querySelector('.case-lid');
  if (!(lid instanceof HTMLElement)) {
    return;
  }
  lid.style.transition = 'none';
  lid.style.transform = 'none';
  void lid.offsetWidth;
  lid.style.removeProperty('transition');
  lid.style.removeProperty('transform');
}

function shelfRotation(el: HTMLElement): string {
  const styles = getComputedStyle(el);
  const tilt = styles.getPropertyValue('--case_x').trim() || '0deg';
  const turn = styles.getPropertyValue('--case_y').trim() || '0deg';
  return `rotateX(${tilt}) rotateY(${turn})`;
}

function playShelfFlip(
  el: HTMLElement,
  applyChange: () => void,
  endTransform: string,
): Animation | null {
  if (prefersReducedMotion() || typeof el.animate !== 'function') {
    applyChange();
    return null;
  }

  const first = el.getBoundingClientRect();
  applyChange();
  const last = el.getBoundingClientRect();

  const dx = first.left + first.width / 2 - (last.left + last.width / 2);
  const dy = first.top + first.height / 2 - (last.top + last.height / 2);
  const scale = first.width && last.width ? first.width / last.width : 1;

  if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(scale - 1) < 0.02) {
    return null;
  }

  el.classList.add('is-flipping');
  const animation = el.animate(
    [
      {
        transform: `translate(${dx}px, ${dy}px) scale(${scale}) ${endTransform}`,
      },
      { transform: endTransform },
    ],
    { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );

  const clear = (): void => {
    el.classList.remove('is-flipping');
  };
  animation.addEventListener('finish', clear);
  animation.addEventListener('cancel', clear);
  return animation;
}

export {
  OPEN_TRANSFORM,
  isCompactLayout,
  parkCase,
  playShelfFlip,
  prefersReducedMotion,
  restartLidOpen,
  restoreCase,
  shelfRotation,
  syncOverlay,
};
