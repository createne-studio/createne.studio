// /services/3d-product-viewers/: the visitor's label on a can, a bottle, a box and a bubble tea.
import * as brand from './brand.js';
import { calm } from './run.js';
import { tub as flatTub } from './tub.js';
import { badge, bright, clamp, lerp, mix, onTop, TAU } from '../games/kit.js';

const $ = (q) => document.querySelector(q), canvas = $('#shelf'), button = $('#open'), SANS = '"Gabarito Variable", sans-serif';
const verbs = { can: ['open it', 'close it'], bottle: ['take the cap off', 'put the cap back'], box: ['open it', 'close it'], boba: ['poke the straw in', 'take it out'] };

const bold = (c, text, x, y, room, size, color) => { c.font = `800 ${size}px ${SANS}`; const w = c.measureText(text).width; if (w > room) c.font = `800 ${size * room / w}px ${SANS}`; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); };
// Label artwork, drawn fresh every time the brand changes: rays, a plate in the middle, and a strip along the bottom.
function art(look, w, h, faces) {
  const el = document.createElement('canvas'); el.width = w; el.height = h; const c = el.getContext('2d'), fw = w / faces, ink = bright(look.main) > 0.6 ? '#111111' : mix(look.main, '#000000', 0.72);
  c.fillStyle = look.main; c.fillRect(0, 0, w, h);
  for (let f = 0; f < faces; f++) {
    const x = fw * (f + 0.5), y = h * 0.44, R = Math.min(fw * 0.4, h * 0.34);
    c.save(); c.beginPath(); c.rect(fw * f, 0, fw, h); c.clip(); c.fillStyle = look.a; for (let i = 0; i < 24; i += 2) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, w, i / 24 * TAU, (i + 1) / 24 * TAU); c.fill(); }
    c.beginPath(); c.arc(x, y, R * 1.12, 0, TAU); c.fillStyle = ink; c.fill(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = look.logo?.plate ?? '#ffffff'; c.fill();
    if (look.logo) { const k = Math.min(R * 1.5 / look.logo.width, R * 1.1 / look.logo.height); c.drawImage(look.logo, x - look.logo.width * k / 2, y - look.logo.height * k / 2, look.logo.width * k, look.logo.height * k); }
    else if (look.name.includes(' ')) { const [a, ...b] = look.name.split(' '); bold(c, a, x, y - R * 0.26, R * 1.55, R * 0.6, ink); bold(c, b.join(' '), x, y + R * 0.32, R * 1.55, R * 0.6, ink); }
    else if (look.name) bold(c, look.name, x, y, R * 1.65, R * 0.7, ink);
    else badge(c, look, x, y, R * 1.6, R * 0.8, SANS, ink);
    c.fillStyle = ink; c.fillRect(fw * f, h * 0.87, fw, h * 0.13); bold(c, 'a label we made up', x, h * 0.937, fw * 0.8, h * 0.05, onTop(ink)); c.restore();
  }
  return el;
}
function edge(look) { const el = document.createElement('canvas'); el.width = 300; el.height = 1016; const c = el.getContext('2d'); c.fillStyle = look.main; c.fillRect(0, 0, 300, 1016); c.translate(150, 508); c.rotate(-Math.PI / 2); if (look.name) bold(c, look.name, 0, 0, 820, 140, look.on); else badge(c, null, 0, 0, 300, 160, SANS, look.on); return el; }

let shelf = null, flat = null, which = 'can', opened = 0, want = 0, yaw = -0.35, push = 0, up = 0.22, hop = 0, stir = true, front = null;
function dress() {
  const l = brand.look(); if (!l) return; $('.stagebox').style.setProperty('--case', mix(l.main, '#ffffff', bright(l.main) > 0.7 ? 0.1 : 0.72)); stir = true;
  shelf?.dress(art(l, 2048, 960, 2), art(l, 760, 1064, 1), edge(l), art(l, 1200, 640, 1), l.main); flat?.dress(l);
}
brand.bar($('.brandbar')); brand.onChange(dress);
document.querySelectorAll('[name=pack]').forEach((r) => r.addEventListener('change', () => { which = r.value; shelf?.show(which); want = opened = 0; hop = calm ? 0 : 0.5; front = null; push = calm ? 0 : 5; button.textContent = verbs[which][0]; stir = true; }));
document.querySelectorAll('[name=finish]').forEach((r) => r.addEventListener('change', () => { shelf?.finish(r.value); push = calm ? 0 : 3; stir = true; }));
button.addEventListener('click', () => { want = 1 - want; if (want) { push = 0; front = Math.round(yaw / TAU) * TAU + 0.3; } button.textContent = verbs[which][want]; stir = true; });
canvas.addEventListener('pointerdown', (e) => {
  let x = e.clientX, y = e.clientY; canvas.setPointerCapture(e.pointerId); push = 0; front = null;
  const move = (m) => { const d = (m.clientX - x) / 130; yaw += d; push = clamp(d * 60, -12, 12); if (m.pointerType === 'mouse') up = clamp(up + (m.clientY - y) / 260, 0.02, 1.1); x = m.clientX; y = m.clientY; stir = true; };
  const drop = () => { canvas.removeEventListener('pointermove', move); canvas.removeEventListener('lostpointercapture', drop); };
  canvas.addEventListener('pointermove', move); canvas.addEventListener('lostpointercapture', drop);
});
canvas.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (d) { e.preventDefault(); yaw += d[0]; up = clamp(up + d[1], 0.02, 1.1); stir = true; } });

async function start() {
  const probe = document.createElement('canvas').getContext('webgl2'); if (!probe || new URLSearchParams(location.search).has('flat')) throw new Error('no 3d here'); probe.getExtension('WEBGL_lose_context')?.loseContext();
  const { makeShelf } = await import('./shelf3d.js'); await document.fonts?.load(`100px ${SANS}`);
  shelf = makeShelf(canvas); shelf.finish('shiny'); shelf.show(which); dress();
  let last = performance.now(), on = true, slow = 0, idle = !calm; new IntersectionObserver(([e]) => { on = e.isIntersecting; last = performance.now(); stir = true; }).observe(canvas); new ResizeObserver(() => { stir = true; }).observe(canvas);
  const frame = (time) => {
    requestAnimationFrame(frame); const gap = time - last, dt = Math.min(0.05, gap / 1000); last = time; if (!on) return;
    slow = gap > 26 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24) { if (shelf.sharp > 1) shelf.sharp = Math.max(1, shelf.sharp - 0.5); else idle = false; slow = 0; }
    const before = opened; opened = calm ? want : Math.abs(want - opened) < 0.002 ? want : lerp(opened, want, 1 - Math.exp(-dt * 6)); push *= Math.exp(-dt * 2.4); if (front !== null) { yaw = calm ? front : lerp(yaw, front, 1 - Math.exp(-dt * 5)); if (!want && Math.abs(yaw - front) < 0.01) front = null; } else yaw += (push + (idle && Math.abs(push) < 0.4 ? 0.22 : 0)) * dt; hop = Math.max(0, hop - dt * 2.4);
    if (!idle && !stir && before === opened && front === null && Math.abs(push) < 0.01 && !hop) return; stir = false; shelf.draw(yaw, Math.min(1.1, up + opened * (which === 'can' ? 0.42 : which === 'box' ? 0.2 : 0)), opened, hop * hop);
  };
  requestAnimationFrame(frame);
}
start().catch(() => { flat = flatTub(canvas); dress(); button.hidden = true; document.querySelectorAll('.only3d').forEach((el) => { el.hidden = true; }); $('#sorry').hidden = false; });
if (!(await brand.wake())) brand.set(brand.PRETEND[0], { keep: false });
