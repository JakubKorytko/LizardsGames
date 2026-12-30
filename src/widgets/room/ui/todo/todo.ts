import { $, $$ } from '@widgets/room/lib/dom';
import { beep, party } from '@widgets/room/lib/sound';

interface Day {
  day: string;
  done: string[];
}

const KEY = 'lizards-todo';
const today = new Date().toDateString();
const rows = $$('#todo li');

function load(): Day {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Day | null;
    if (saved?.day === today && Array.isArray(saved.done)) return saved;
  } catch {
    // storage can be blocked or hold something else, the list then starts empty
  }
  return { day: today, done: [] };
}

const list = load();

function paint(): void {
  rows.forEach((row) =>
    row.classList.toggle('done', list.done.includes(row.dataset.t ?? '')),
  );
  $('#todo-n').textContent = `${list.done.length}/${rows.length}`;
}

function initTodo(): void {
  $('#todo-tab').addEventListener('click', () => {
    const open = $('#todo').classList.toggle('open');
    $('#todo-tab').setAttribute('aria-expanded', String(open));
  });
  paint();
}

function todo(id: string): void {
  if (list.done.includes(id)) return;
  list.done.push(id);
  try {
    // found stickers do not outlast a reload, so neither does their tick
    const done = list.done.filter((item) => item !== 'secrets');
    localStorage.setItem(KEY, JSON.stringify({ day: list.day, done }));
  } catch {
    // without storage the tick lasts until reload
  }
  paint();
  beep(880, { duration: 0.18, volume: 0.08, endFrequency: 1320 });
  if (list.done.length === rows.length) party(2600);
}

export { initTodo };
export default todo;
