import {
  OPEN_TRANSFORM,
  isCompactLayout,
  parkCase,
  playShelfFlip,
  prefersReducedMotion,
  restartLidOpen,
  restoreCase,
  shelfRotation,
  syncOverlay,
} from '@features/open-case/model/caseStage';

const controllers = new WeakMap<HTMLElement, GameCase>();
let activeRoot: HTMLElement | null = null;
let listenersBound = false;

function activeCase(): GameCase | undefined {
  if (!activeRoot) {
    return undefined;
  }
  return controllers.get(activeRoot);
}

class GameCase {
  private isOpen = false;
  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private flip: Animation | null = null;

  constructor(private readonly root: HTMLElement) {
    controllers.set(root, this);
    this.root.addEventListener('click', (event) => {
      if (isCompactLayout()) {
        this.openCompactLink(event);
        return;
      }
      if (this.isOpen) {
        return;
      }
      this.setOpen(true);
    });

    this.root.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') {
        return;
      }
      event.preventDefault();
      if (isCompactLayout()) {
        this.openCompactLink(event);
        return;
      }
      if (this.isOpen) {
        return;
      }
      this.setOpen(true);
    });

    this.root.querySelectorAll('a.game-play').forEach((play) => {
      play.addEventListener('click', (event) => {
        event.stopPropagation();
      });
    });
  }

  setOpen(open: boolean, immediate = false): void {
    if (open && isCompactLayout()) {
      return;
    }

    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }

    if (this.flip) {
      this.flip.cancel();
      this.flip = null;
    }

    if (!open) {
      this.close(immediate);
      return;
    }

    const openCase = activeCase();
    if (openCase && openCase !== this) {
      openCase.setOpen(false, true);
    }

    this.root.classList.remove('is-closing');
    this.flip = playShelfFlip(
      this.root,
      () => {
        this.isOpen = true;
        parkCase(this.root);
        this.root.classList.add('active');
        restartLidOpen(this.root);
        this.root.setAttribute('aria-expanded', 'true');
        document.body.classList.add('case-open');
        activeRoot = this.root;
        syncOverlay(true);
      },
      OPEN_TRANSFORM,
    );
  }

  private close(immediate: boolean): void {
    if (!this.isOpen && !this.root.classList.contains('active')) {
      return;
    }
    if (this.root.classList.contains('is-closing') && !immediate) {
      return;
    }
    if (immediate || prefersReducedMotion()) {
      this.snapClosed();
      return;
    }
    this.root.classList.add('is-closing');
    this.closeTimer = setTimeout(() => {
      this.finishClose();
    }, 520);
  }

  private openCompactLink(event: Event): void {
    if (event.target instanceof Element && event.target.closest('a')) {
      return;
    }
    const play = this.root.querySelector('a.game-play:not(.is-disabled)');
    if (!(play instanceof HTMLAnchorElement) || !play.href) {
      return;
    }
    window.open(play.href, play.target || '_blank', 'noopener,noreferrer');
  }

  private snapClosed(): void {
    this.root.classList.remove('is-closing', 'active', 'is-flipping');
    this.isOpen = false;
    this.root.setAttribute('aria-expanded', 'false');
    restoreCase(this.root);
    if (activeRoot === this.root) {
      activeRoot = null;
    }
    if (!activeRoot) {
      document.body.classList.remove('case-open');
      syncOverlay(false);
    }
  }

  private finishClose(): void {
    this.closeTimer = null;
    this.root.classList.remove('is-closing');
    this.flip = playShelfFlip(
      this.root,
      () => {
        this.isOpen = false;
        this.root.classList.remove('active');
        this.root.setAttribute('aria-expanded', 'false');
        restoreCase(this.root);
        if (activeRoot === this.root) {
          activeRoot = null;
        }
        document.body.classList.remove('case-open');
        syncOverlay(false);
      },
      shelfRotation(this.root),
    );
  }
}

function closeActive(): void {
  activeCase()?.setOpen(false);
}

function bindListeners(): void {
  if (listenersBound) {
    return;
  }
  listenersBound = true;

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeActive();
    }
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    if (
      event.target.closest('.case-backdrop') ||
      event.target.closest('.case-close')
    ) {
      closeActive();
    }
  });

  window.addEventListener('resize', () => {
    if (isCompactLayout()) {
      closeActive();
    }
  });
}

function initCases(): void {
  document.querySelectorAll('game-div').forEach((el) => {
    if (el instanceof HTMLElement) {
      void new GameCase(el);
    }
  });
  bindListeners();
}

export { initCases };
