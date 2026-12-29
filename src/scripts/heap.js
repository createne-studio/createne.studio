// The lime band: everything the big C makes lands here, and you can throw it around.
import { createPile } from '../../packages/timbun/index.js';
import { draw } from './things.js';
import { calm } from './run.js';

export function heap(band, layer) {
  const pile = createPile();
  let r = 50, most = 24, running = false, last = 0, owed = 0;
  const paint = () => { for (const b of pile.bodies) b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.a}rad) scale(${b.size})`; };
  const frame = (now) => {
    owed += Math.min(0.05, (now - last) / 1000); last = now;
    while (owed >= pile.DT) { pile.step(); owed -= pile.DT; }
    paint();
    if (pile.asleep()) running = false; else requestAnimationFrame(frame);
  };
  const wake = () => {
    pile.wake();
    if (calm) { pile.settle(); paint(); return; }
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  };
  const measure = () => {
    r = Math.min(66, Math.max(34, band.clientWidth * 0.045)); most = band.clientWidth < 600 ? 14 : 26;
    layer.style.setProperty('--r', `${r}px`); pile.resize(band.clientWidth, band.clientHeight, [], r); wake();
  };
  const add = (thing, where = {}) => {
    const el = document.createElement('div'); el.className = 'thing'; el.innerHTML = draw(thing); layer.append(el);
    el.body = pile.add({ r, x: r + Math.random() * (band.clientWidth - r * 2), y: -r, vx: (Math.random() - 0.5) * 700, w: (Math.random() - 0.5) * 10, ...where, el });
    if (pile.bodies.length > most) { const old = pile.bodies[0]; pile.remove(old); old.el.remove(); }
    wake();
  };
  const settle = () => { pile.settle(); paint(); };

  // Mouse: pick up and throw. Touch: tap to make it hop, so scrolling still works.
  layer.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.thing'); if (!el) return;
    const b = el.body;
    if (e.pointerType !== 'mouse') { if (!calm) { b.vy = -900; b.vx = (Math.random() - 0.5) * 500; wake(); } return; }
    e.preventDefault();
    const at = (m) => { const box = band.getBoundingClientRect(); return [m.clientX - box.left, m.clientY - box.top]; };
    const [sx, sy] = at(e), ox = sx - b.x, oy = sy - b.y; let seen = [b.x, b.y, e.timeStamp];
    b.held = true; b.vx = b.vy = 0; el.setPointerCapture(e.pointerId); if (!calm) wake();
    const move = (m) => { const [x, y] = at(m), dt = Math.max(8, m.timeStamp - seen[2]) / 1000; b.x = x - ox; b.y = y - oy; b.vx = (b.vx + (b.x - seen[0]) / dt) / 2; b.vy = (b.vy + (b.y - seen[1]) / dt) / 2; seen = [b.x, b.y, m.timeStamp]; if (calm) paint(); };
    const drop = () => { b.held = false; el.removeEventListener('pointermove', move); el.removeEventListener('lostpointercapture', drop); wake(); };
    el.addEventListener('pointermove', move); el.addEventListener('lostpointercapture', drop);
  });
  measure(); new ResizeObserver(measure).observe(band);
  return { add, settle };
}
