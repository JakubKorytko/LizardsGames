import { buildCase } from './caseMarkup.js';
import {
  bindCaseListeners,
  getActiveCase,
  isCompactLayout,
  parkCase,
  playShelfFlip,
  prefersReducedMotion,
  restartLidOpen,
  restoreCase,
  setActiveCase,
  shelfRotation,
  syncOverlay
} from './caseStage.js';

class GameDiv extends HTMLElement {
  constructor() {
    super();
    this.isOpen = false;
    this.init();
  }

  init() {
    const image = this.getAttribute('img');
    const link = this.getAttribute('link');
    const title = this.getAttribute('title');
    const price = this.getAttribute('price');
    const text = (this.textContent || '').trim();
    const disabled = this.hasAttribute('disabled');
    const tba = this.hasAttribute('tba');

    if (!image || !title) {
      console.error('game-div needs img and title');
    }

    ['src', 'img', 'height', 'width', 'title', 'price', 'link'].forEach((attr) => {
      this.removeAttribute(attr);
    });

    this.replaceChildren();
    buildCase(this, { image, link, title, price, text, disabled, tba });
    this.bindCase();
    bindCaseListeners();
  }

  bindCase() {
    this.addEventListener('click', (event) => {
      if (isCompactLayout()) {
        this.openCompactLink(event);
        return;
      }
      if (this.isOpen) {
        return;
      }
      this.setOpen(true);
    });

    this.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (isCompactLayout()) {
          this.openCompactLink(event);
          return;
        }
        if (this.isOpen) {
          return;
        }
        this.setOpen(true);
      }
    });
  }

  openCompactLink(event) {
    if (event.target.closest('a')) {
      return;
    }
    const play = this.querySelector('a.game-play:not(.is-disabled)');
    if (play?.href) {
      window.open(play.href, play.target || '_blank', 'noopener,noreferrer');
    }
  }

  setOpen(open, { immediate = false } = {}) {
    if (open && isCompactLayout()) {
      return;
    }

    if (this._closeTimer) {
      clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }

    if (this._flip) {
      this._flip.cancel();
      this._flip = null;
    }

    if (!open) {
      if (!this.isOpen && !this.classList.contains('active')) {
        return;
      }
      if (this.classList.contains('is-closing') && !immediate) {
        return;
      }
      if (immediate || prefersReducedMotion()) {
        this.snapClosed();
        return;
      }
      this.classList.add('is-closing');
      this._closeTimer = setTimeout(() => this.finishClose(), 520);
      return;
    }

    const activeCase = getActiveCase();
    if (activeCase && activeCase !== this) {
      activeCase.setOpen(false, { immediate: true });
    }

    this.classList.remove('is-closing');
    this._flip = playShelfFlip(this, () => {
      this.isOpen = true;
      parkCase(this);
      this.classList.add('active');
      restartLidOpen(this);
      this.setAttribute('aria-expanded', 'true');
      document.body.classList.add('case-open');
      setActiveCase(this);
      syncOverlay(true);
    }, 'translateX(46%) rotateX(-5deg) rotateY(-30deg)');
  }

  snapClosed() {
    this.classList.remove('is-closing', 'active', 'is-flipping');
    this.isOpen = false;
    this.setAttribute('aria-expanded', 'false');
    restoreCase(this);
    if (getActiveCase() === this) {
      setActiveCase(null);
    }
    if (!getActiveCase()) {
      document.body.classList.remove('case-open');
      syncOverlay(false);
    }
  }

  finishClose() {
    this._closeTimer = null;
    this.classList.remove('is-closing');
    this._flip = playShelfFlip(this, () => {
      this.isOpen = false;
      this.classList.remove('active');
      this.setAttribute('aria-expanded', 'false');
      restoreCase(this);
      if (getActiveCase() === this) {
        setActiveCase(null);
      }
      document.body.classList.remove('case-open');
      syncOverlay(false);
    }, shelfRotation(this));
  }
}

customElements.define('game-div', GameDiv);
