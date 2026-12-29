import { GAMES } from '../games/all.js';
import { live } from './live.js';
// Each window starts at a different moment, so they don't move in step.
export const windows = [...document.querySelectorAll('canvas[data-live]')].map((el, i) => live(el, GAMES[el.dataset.live], { level: 1, skip: 200 + i * 160 }));
