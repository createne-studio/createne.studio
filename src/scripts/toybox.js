// Puts one of the campaign toys on a canvas and handles fingers, sound and finishing.
import { fit, run } from './run.js';
import { TOYS } from './toys.js';
import { beep, wakeSound, setLoud } from '../games/kit.js';

export function toybox(canvas, onDone) {
  let toy, told = false; const sound = (s) => { if (s) beep(s[0], s[0] * 0.8, s[1], 'sine', 0.16); };
  const paint = () => { const { c, w, h } = fit(canvas); if (!w || !h) return; toy.size(w, h); c.clearRect(0, 0, w, h); toy.paint(c); };
  canvas.addEventListener('pointerdown', (e) => {
    wakeSound(); setLoud(true); const at = (m) => { const b = canvas.getBoundingClientRect(); return [m.clientX - b.left, m.clientY - b.top]; }; let last = at(e); canvas.setPointerCapture(e.pointerId); sound(toy.tap(...last));
    const move = (m) => { for (const p of m.getCoalescedEvents?.() ?? [m]) { const now = at(p); sound(toy.drag(...now, ...last)); last = now; } }, drop = () => { canvas.removeEventListener('pointermove', move); canvas.removeEventListener('lostpointercapture', drop); };
    canvas.addEventListener('pointermove', move); canvas.addEventListener('lostpointercapture', drop);
  });
  const me = { open(id) { toy = TOYS[id](); told = false; paint(); return toy; } };
  me.open('cny');
  run(canvas, (dt) => { toy.step(dt); if (toy.done && !told) { told = true; [520, 660, 880].forEach((f, i) => setTimeout(() => beep(f, f, 0.12, 'triangle', 0.14), i * 90)); onDone(toy); } }, paint);
  return me;
}
