const SOLID_FACES = ['front', 'back', 'right', 'left', 'top', 'bottom'];
const LID_PLASTIC = ['left', 'right', 'top', 'bottom'];
const BASE_PLASTIC = ['left', 'top', 'bottom', 'right', 'back'];

export function buildCase(root, { image, link, title, price, text, disabled, tba }) {
  root.classList.add('game');
  root.dataset.title = title || '';
  root.setAttribute('role', 'button');
  root.setAttribute('tabindex', '0');
  root.setAttribute('aria-expanded', 'false');
  root.setAttribute('aria-label', title || 'Game');

  const lid = document.createElement('div');
  lid.className = 'case-lid';

  const front = document.createElement('div');
  front.className = 'face -front';
  front.appendChild(createFront({ image, link, title, price, text, disabled, tba }));
  lid.appendChild(front);

  lid.appendChild(createLidInside({ image, link, title, text, disabled, tba }));
  lid.appendChild(createBox('plastic-shell plastic-lid', LID_PLASTIC));
  root.appendChild(lid);

  root.appendChild(createBox('inner-solid', SOLID_FACES));
  root.appendChild(createBox('plastic-shell plastic-base', BASE_PLASTIC, title));

  const disk = document.createElement('div');
  disk.className = 'face -disk';
  root.appendChild(disk);
}

function createBox(className, faces, spineTitle) {
  const box = document.createElement('div');
  box.className = className;
  box.setAttribute('aria-hidden', 'true');

  faces.forEach((side) => {
    const face = document.createElement('div');
    face.className = `box-face box-${side}`;

    if (className === 'inner-solid' && side === 'front') {
      const well = document.createElement('div');
      well.className = 'disc-well';
      face.appendChild(well);
    }

    if (spineTitle && side === 'right') {
      const spine = document.createElement('span');
      spine.className = 'spine-title';
      spine.textContent = spineTitle;
      face.appendChild(spine);
    }

    box.appendChild(face);
  });

  return box;
}

function createFront({ image, link, title, price, text, disabled, tba }) {
  const front = document.createElement('div');
  front.className = 'front-inner';

  const header = document.createElement('div');
  header.className = 'front-header';
  header.setAttribute('aria-hidden', 'true');

  const art = document.createElement('div');
  art.className = 'front-bg';
  if (image) {
    art.style.backgroundImage = `url(${image})`;
  }

  const badge = document.createElement('span');
  badge.className = 'game-info';
  badge.textContent = tba ? 'TBA' : (price || '');
  if (badge.textContent) {
    art.appendChild(badge);
  }

  const bottom = document.createElement('div');
  bottom.className = 'front-bottom';

  const heading = document.createElement('h3');
  heading.className = 'game-title';
  heading.textContent = title || '';

  const desc = document.createElement('p');
  desc.className = 'game-desc';
  desc.textContent = text;

  bottom.appendChild(heading);
  if (text) {
    bottom.appendChild(desc);
  }

  bottom.appendChild(createPlayLink({ link, disabled, tba }));
  front.append(header, art, bottom);
  return front;
}

function createPlayLink({ link, disabled, tba }) {
  const play = document.createElement('a');
  play.className = 'game-play';
  play.addEventListener('click', (event) => event.stopPropagation());

  if (disabled || tba || !link) {
    play.classList.add('is-disabled');
    play.setAttribute('aria-disabled', 'true');
    play.textContent = tba ? 'Coming soon' : 'Unavailable';
  } else {
    play.href = link;
    play.target = '_blank';
    play.rel = 'noopener noreferrer';
    play.textContent = 'Play';
  }

  return play;
}

function createLidInside({ image, link, title, text, disabled, tba }) {
  const panel = document.createElement('div');
  panel.className = 'face lid-inside';

  const art = document.createElement('div');
  art.className = 'lid-art';
  if (image) {
    art.style.backgroundImage = `url(${image})`;
  }

  const copy = document.createElement('div');
  copy.className = 'lid-copy';

  const heading = document.createElement('h3');
  heading.className = 'game-title';
  heading.textContent = title || '';

  const desc = document.createElement('p');
  desc.className = 'game-desc';
  desc.textContent = text;

  copy.appendChild(heading);
  if (text) {
    copy.appendChild(desc);
  }
  copy.appendChild(createPlayLink({ link, disabled, tba }));

  panel.append(art, copy);
  return panel;
}
