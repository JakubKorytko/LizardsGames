const STORAGE_KEY = 'lizards-lamp-on';

export function initLamp() {
  const lamp = document.querySelector('.shelf-lamp');
  const glow = document.querySelector('.lamp-glow');
  if (!lamp) return;

  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }

  const query = new URLSearchParams(window.location.search).get('lamp');
  let on = stored !== '0';
  if (query === 'off') on = false;
  else if (query === 'on') on = true;
  setLamp(on, lamp);
  placeGlow(lamp, glow);

  lamp.addEventListener('click', () => {
    setLamp(document.body.classList.contains('lamp-off'), lamp);
  });

  const syncGlow = () => placeGlow(lamp, glow);
  window.addEventListener('resize', syncGlow);
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(syncGlow).observe(lamp);
  }
}

function setLamp(on, lamp) {
  document.body.classList.toggle('lamp-off', !on);
  lamp.setAttribute('aria-pressed', String(on));
  lamp.setAttribute('aria-label', on ? 'Turn lamp off' : 'Turn lamp on');
  try {
    localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
  } catch {}
}

function placeGlow(lamp, glow) {
  if (!glow) return;
  const box = lamp.getBoundingClientRect();
  const narrow = window.matchMedia('(max-width: 800px)').matches;
  const fx = narrow ? 0.35 : 0.16;
  const fy = narrow ? 0.39 : 0.48;
  glow.style.setProperty('--lamp-x', `${box.left + box.width * fx}px`);
  glow.style.setProperty('--lamp-y', `${box.top + box.height * fy}px`);
}
