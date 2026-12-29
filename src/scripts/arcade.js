import { GAMES } from '../games/all.js';
import { live } from './live.js';
// Each window starts at a different moment, so they don't move in step.
export const windows = [...document.querySelectorAll('canvas[data-live]')].map((el, i) => live(el, GAMES[el.dataset.live], { level: 1, skip: 200 + i * 160 }));

// The cards lean towards your mouse and catch the light, because they're supposed to feel like things
if (matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) for (const card of document.querySelectorAll('.arcade a')) {
  const set = (k, v) => card.style.setProperty(k, v);
  card.addEventListener('pointermove', (e) => { const b = card.parentElement.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; card.classList.add('held'); set('--ry', `${(x - 0.5) * 9}deg`); set('--rx', `${(0.5 - y) * 6}deg`); set('--mx', `${x * 100}%`); set('--my', `${y * 100}%`); });
  card.addEventListener('pointerleave', () => { card.classList.remove('held'); set('--ry', '0deg'); set('--rx', '0deg'); });
}
