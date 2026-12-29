// The wall at the bottom of every page. It starts only when you get near it.
import { wall } from './wall.js';
import { loadFont, wallWords } from './dots.js';
import { color } from './plugged.js';
const canvas = document.querySelector('#press'), at = () => document.documentElement.style.getPropertyValue('--page').trim() || color; // the tub page has its own flavour
if (canvas) new IntersectionObserver((all, me) => {
  if (!all[0].isIntersecting) return; me.disconnect();
  const w = wall(canvas, { size: innerWidth > 860 ? 13 : 7, color: at(), draw: wallWords('createne') }); if (!w) return;
  document.addEventListener('plugged', () => { w.slot = [0.5, 1.1]; w.flood(at()); });
  loadFont(); canvas.parentElement.classList.add('on'); canvas.addEventListener('pointerdown', (e) => { const b = canvas.getBoundingClientRect(); w.ring((e.clientX - b.left) / w.cell, (e.clientY - b.top) / w.cell, 1.5); });
}, { rootMargin: '300px' }).observe(canvas);
