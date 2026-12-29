// /services/campaign-sites/: one small site that changes with the date.
import * as brand from './brand.js';
import { fit, run } from './run.js';
import { TOYS } from './toys.js';
import { dates } from '../data/calendar.js';
import { beep, wakeSound, setLoud } from '../games/kit.js';

const $ = (q) => document.querySelector(q), site = $('.site'), canvas = $('.site canvas'), won = $('.won'); let toy, id, shown = false;
function days(d) {
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (!d.on) { const n = (2 - now.getDay() + 7) % 7; return n ? `${n} ${n === 1 ? 'day' : 'days'} to tuesday` : "it's today. it's always today." ; }
  const n = Math.round((Date.parse(`${d.on}T00:00:00Z`) - today) / 864e5), what = d.name;
  return n > 1 ? `${n} days to ${what}` : n === 1 ? `${what} is tomorrow` : n === 0 ? `${what} is today` : `${what} is over. this page would say thanks and close.`;
}
const address = () => { const name = (brand.get()?.mine && brand.get().name || 'yourbrand').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbrand'; $('#where').textContent = `${name}.com/${id}`; };
function open(next) {
  id = next; const d = dates.find((x) => x.id === id); toy = TOYS[id](); shown = false; won.hidden = true; site.dataset.toy = id;
  site.style.setProperty('--ground', toy.ground); site.style.setProperty('--ink', toy.ink); $('#head').textContent = toy.head; $('#hint').textContent = toy.hint; $('#count').textContent = days(d) + (d.moon ? ', if the moon agrees' : ''); address(); paint();
}
const paint = () => { const { c, w, h } = fit(canvas); if (!w || !h) return; toy.size(w, h); c.clearRect(0, 0, w, h); toy.paint(c); };
const sound = (s) => { if (s) beep(s[0], s[0] * 0.8, s[1], 'sine', 0.16); };
canvas.addEventListener('pointerdown', (e) => {
  wakeSound(); setLoud(true); const at = (m) => { const b = canvas.getBoundingClientRect(); return [m.clientX - b.left, m.clientY - b.top]; }; let last = at(e); canvas.setPointerCapture(e.pointerId); sound(toy.tap(...last));
  const move = (m) => { for (const p of m.getCoalescedEvents?.() ?? [m]) { const now = at(p); sound(toy.drag(...now, ...last)); last = now; } }, drop = () => { canvas.removeEventListener('pointermove', move); canvas.removeEventListener('lostpointercapture', drop); };
  canvas.addEventListener('pointermove', move); canvas.addEventListener('lostpointercapture', drop);
});
run(canvas, (dt) => { toy.step(dt); if (toy.done && !shown) { shown = true; $('#wonhead').textContent = toy.won; won.hidden = false; [520, 660, 880].forEach((f, i) => setTimeout(() => beep(f, f, 0.12, 'triangle', 0.14), i * 90)); } }, paint);
document.querySelectorAll('[name=date]').forEach((r) => r.addEventListener('change', () => open(r.value)));
$('#again').addEventListener('click', () => open(id));
brand.onChange(address);
const near = dates.find((d) => d.on && Date.parse(d.on) > Date.now())?.id ?? 'tuesday'; $(`[name=date][value=${near}]`).checked = true; open(near); brand.wake();
