let activeCase = null;
let listenersBound = false;

export function isCompactLayout() {
  return window.matchMedia('(max-width: 800px)').matches;
}

export function getActiveCase() {
  return activeCase;
}

export function setActiveCase(caseEl) {
  activeCase = caseEl;
}

function overlayEls() {
  return {
    backdrop: document.querySelector('.case-backdrop'),
    closeBtn: document.querySelector('.case-close')
  };
}

export function syncOverlay(open) {
  const { backdrop, closeBtn } = overlayEls();
  if (backdrop) backdrop.hidden = !open;
  if (closeBtn) closeBtn.hidden = !open;
}

export function bindCaseListeners() {
  if (listenersBound) return;
  listenersBound = true;

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeActiveCase();
    }
  });

  document.addEventListener('click', (event) => {
    if (event.target.closest('.case-backdrop') || event.target.closest('.case-close')) {
      closeActiveCase();
    }
  });

  window.addEventListener('resize', () => {
    if (isCompactLayout()) {
      closeActiveCase();
    }
  });
}

function closeActiveCase() {
  if (activeCase) {
    activeCase.setOpen(false);
  }
}

export function parkCase(el) {
  if (el._home) {
    return;
  }
  el._home = { parent: el.parentElement, next: el.nextSibling };
  document.body.appendChild(el);
}

export function restoreCase(el) {
  if (!el._home) {
    return;
  }
  const { parent, next } = el._home;
  el._home = null;
  if (!parent) {
    return;
  }
  if (next && next.parentElement === parent) {
    parent.insertBefore(el, next);
  } else {
    parent.appendChild(el);
  }
}

export function restartLidOpen(el) {
  const lid = el.querySelector('.case-lid');
  if (!lid) {
    return;
  }
  lid.style.transition = 'none';
  lid.style.transform = 'none';
  void lid.offsetWidth;
  lid.style.removeProperty('transition');
  lid.style.removeProperty('transform');
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function shelfRotation(el) {
  const styles = getComputedStyle(el);
  const tilt = styles.getPropertyValue('--case_x').trim() || '0deg';
  const turn = styles.getPropertyValue('--case_y').trim() || '0deg';
  return `rotateX(${tilt}) rotateY(${turn})`;
}

export function playShelfFlip(el, applyChange, endTransform) {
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
      { transform: `translate(${dx}px, ${dy}px) scale(${scale}) ${endTransform}` },
      { transform: endTransform }
    ],
    { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  );

  animation.addEventListener('finish', () => el.classList.remove('is-flipping'));
  animation.addEventListener('cancel', () => el.classList.remove('is-flipping'));
  return animation;
}
