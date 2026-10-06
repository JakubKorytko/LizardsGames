const STORAGE_KEY = 'lizards-lamp-on';

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStored(on: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
  } catch {
    return;
  }
}

function setLamp(on: boolean, lamp: HTMLElement): void {
  document.body.classList.toggle('lamp-off', !on);
  lamp.setAttribute('aria-pressed', String(on));
  lamp.setAttribute('aria-label', on ? 'Turn lamp off' : 'Turn lamp on');
  writeStored(on);
}

function placeGlow(lamp: HTMLElement, glow: HTMLElement | null): void {
  if (!glow) {
    return;
  }
  const box = lamp.getBoundingClientRect();
  const narrow = window.matchMedia('(max-width: 800px)').matches;
  const fx = narrow ? 0.35 : 0.16;
  const fy = narrow ? 0.39 : 0.48;
  glow.style.setProperty('--lamp-x', `${box.left + box.width * fx}px`);
  glow.style.setProperty('--lamp-y', `${box.top + box.height * fy}px`);
}

function initLamp(): void {
  const lamp = document.querySelector('.shelf-lamp');
  const glow = document.querySelector('.lamp-glow');
  if (!(lamp instanceof HTMLElement)) {
    return;
  }

  const glowEl = glow instanceof HTMLElement ? glow : null;
  const query = new URLSearchParams(window.location.search).get('lamp');
  let on = readStored() !== '0';
  if (query === 'off') {
    on = false;
  } else if (query === 'on') {
    on = true;
  }
  setLamp(on, lamp);
  placeGlow(lamp, glowEl);

  lamp.addEventListener('click', () => {
    setLamp(document.body.classList.contains('lamp-off'), lamp);
  });

  const syncGlow = (): void => {
    placeGlow(lamp, glowEl);
  };
  window.addEventListener('resize', syncGlow);
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(syncGlow).observe(lamp);
  }
}

export { initLamp };
