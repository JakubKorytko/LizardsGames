import { GAMES, SOCIAL } from './config';
import { $, $$ } from './dom';

$('#cases').innerHTML = GAMES.map(
  (
    g,
    i,
  ) => `<button class="o case" data-i="${i}" data-id="${g.id}" aria-pressed="false" aria-label="${g.name}: put the disc in the TV">
    <span class="box"><span class="shadowbox"></span><span class="back"></span><span class="tray"></span><span class="cd"></span><span class="top"></span><span class="spine"></span><span class="side"></span>
    <span class="lid"><span class="front"><span class="hdr"></span><span class="art" style="background-image:url(${g.img})"></span><span class="ttl"><b>${g.name}</b></span></span>
    <span class="inside"><b>${g.name}</b><span>${g.desc}</span></span></span></span><span class="pip"></span></button>`,
).join('');

$('#figs').innerHTML = SOCIAL.map((s) => {
  const external = s.link.startsWith('http')
    ? 'target="_blank" rel="noopener noreferrer"'
    : '';
  return `<a class="fig" data-id="${s.id}" href="${s.link}" ${external}><img src="${s.img}" alt=""><span>${s.label}</span></a>`;
}).join('');

const cases = $$<HTMLButtonElement>('.case');

export default cases;
