// /open-source/: one toy per piece, each running the real file.
import { createPile } from '../../packages/timbun/index.js';
import { wrap, shine, drum } from '../../packages/balut/index.js';
import { brain, school } from '../../packages/latih/index.js';
import { calm, fit, run } from './run.js';
import { box, clamp, dot, line, path, TAU } from '../games/kit.js';

const $ = (q) => document.querySelector(q), SANS = '"Gabarito Variable", sans-serif', COLORS = ['#baf300', '#000', '#fff', '#baf300', '#d9d9d9'];

{ // timbun
  const canvas = $('#timbun canvas'), pile = createPile(); let W = 0, H = 0, owed = 0, n = 0;
  const add = (x, y) => { pile.add({ x, y, r: 16 + (n * 7) % 26, vx: (Math.random() - 0.5) * 300, color: COLORS[n++ % 5] }); if (pile.bodies.length > 46) pile.remove(pile.bodies[0]); };
  run(canvas, (dt) => { owed = Math.min(0.05, owed + dt); while (owed >= pile.DT) { pile.step(); owed -= pile.DT; } }, () => {
    const { c, w, h } = fit(canvas); if (!w) return; if (w !== W || h !== H) { W = w; H = h; pile.resize(w, h); if (!n) { for (let i = 0; i < 16; i++) add(w * (0.1 + 0.8 * Math.random()), h * Math.random() * 0.5); if (calm) pile.settle(); } } c.clearRect(0, 0, w, h);
    for (const b of pile.bodies) { const r = b.r * b.size - 1.5; dot(c, b.x, b.y, r, b.color, 3, '#000'); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + Math.cos(b.a) * r, b.y + Math.sin(b.a) * r); line(c, 3, b.color === '#000' ? '#fff' : '#000'); }
  });
  canvas.addEventListener('pointerdown', (e) => { const b = canvas.getBoundingClientRect(); for (let i = 0; i < 3; i++) add(e.clientX - b.left + i * 12 - 12, e.clientY - b.top); if (calm) pile.settle(); });
  $('#gravity').addEventListener('input', (e) => { pile.set.gravity = +e.target.value; pile.wake(); }); $('#bounce').addEventListener('input', (e) => { pile.set.bounce = +e.target.value; pile.wake(); for (const b of pile.bodies) b.vy = -700; });
}
{ // balut
  const canvas = $('#balut canvas'), text = $('#words'); let label, turn = -0.5, tilt = 0.17, held = false;
  const print = () => { label = document.createElement('canvas'); label.width = 1600; label.height = 420; const c = label.getContext('2d'); c.fillStyle = '#baf300'; c.fillRect(0, 0, 1600, 420); c.fillStyle = '#000'; for (let i = 0; i < 40; i++) c.fillRect(i * 40, 0, 20, 34), c.fillRect(i * 40 + 20, 386, 20, 34); const t = text.value || 'your label'; for (const x of [400, 1200]) { c.font = `800 150px ${SANS}`; const w = c.measureText(t).width; c.font = `800 ${Math.min(150, 150 * 600 / w)}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, 215); } };
  print(); document.fonts?.load(`800 150px ${SANS}`).catch(() => {}).then(print); text.addEventListener('input', print); $('#tilt').addEventListener('input', (e) => { tilt = +e.target.value; });
  run(canvas, (dt) => { if (!held && !calm) turn += dt * 0.5; }, () => {
    const { c, w, h } = fit(canvas), r = Math.min(w * 0.3, h * 0.31), can = { x: w / 2, y: h * 0.5 - r * 0.62, r, tall: r * 1.3, turn: turn + Math.PI / 2, tilt }; c.clearRect(0, 0, w, h);
    c.beginPath(); c.ellipse(can.x, can.y + can.tall + r * tilt, r * 1.15, r * (tilt + 0.05), 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.14)'; c.fill();
    wrap(c, label, can); shine(c, can, 0.8); c.beginPath(); c.ellipse(can.x, can.y, r, r * tilt, 0, 0, TAU); c.fillStyle = '#e8e8e8'; c.fill(); c.lineJoin = 'round'; line(c, 4, '#000'); drum(c, can); line(c, 4, '#000');
  });
  canvas.addEventListener('pointerdown', (e) => { let from = e.clientX; held = true; canvas.setPointerCapture(e.pointerId); const move = (m) => { turn += (m.clientX - from) / 110; from = m.clientX; }, drop = () => { held = false; canvas.removeEventListener('pointermove', move); canvas.removeEventListener('lostpointercapture', drop); }; canvas.addEventListener('pointermove', move); canvas.addEventListener('lostpointercapture', drop); });
}
{ // latih: forty waiters, each balancing a glass on a stick
  const canvas = $('#latih canvas'), says = $('#lesson'), mind = brain(4, 5), PEOPLE = 40, LONG = 8, T = 1 / 60; let lessons, all, t, log, fast = false, rest = 0;
  const seat = () => { const lean = (Math.random() < 0.5 ? -1 : 1) * (0.1 + Math.random() * 0.1); all = lessons.next().map((b) => ({ b, x: 0, v: 0, a: lean, w: 0, up: 0, down: 0 })); t = 0; };
  const reset = () => { lessons = school({ size: mind.size, people: PEOPLE, keep: 8, shake: 0.1, calm: 12 }); log = []; seat(); says.textContent = 'round 1. nobody knows anything.'; };
  const move = (p) => {
    if (p.down) { p.down = Math.min(1, p.down + T * 3); return; }
    const push = 14 * mind.think(p.b, [p.x / 2, p.v / 2, p.a * 4, p.w]), s = Math.sin(p.a), k = Math.cos(p.a), pull = (push + 0.05 * p.w * p.w * s) / 1.1, aa = (9.8 * s - k * pull) / (0.5 * (4 / 3 - 0.1 * k * k / 1.1));
    p.v += (pull - 0.05 * aa * k / 1.1) * T; p.x += p.v * T; p.w += aa * T; p.a += p.w * T; p.up += T - Math.abs(p.x) * T * 0.1; if (Math.abs(p.a) > 1 || Math.abs(p.x) > 2.4) p.down = 0.01;
  };
  const tick = () => {
    if (rest > 0) { rest -= T; if (rest <= 0) seat(); return; }
    all.forEach(move); t += T; const left = all.filter((p) => !p.down).length;
    if (t > LONG || (!left && all.every((p) => p.down >= 1))) { lessons.learn(all.map((p) => p.up)); log.push(left); rest = 0.5; says.textContent = left ? `round ${log.length}: ${left} of ${PEOPLE} still standing after ${LONG} seconds.${left > 34 ? ' you can hire them now.' : ''}` : `round ${log.length}: everyone dropped it. the best ones teach the next round.`; }
  };
  reset(); $('#fast').addEventListener('change', (e) => { fast = e.target.checked; }); $('#restart').addEventListener('click', reset);
  run(canvas, () => { for (let i = 0; i < (fast ? 6 : 1); i++) tick(); }, () => {
    const { c, w, h } = fit(canvas), u = w / 5.2, floor = h * 0.72, L = Math.min(h * 0.42, u * 1.5); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, floor + 17); c.lineTo(w, floor + 17); line(c, 4, '#000');
    for (const p of [...all].sort((a, b) => b.down - a.down)) {
      const x = w / 2 + p.x * u, a = p.down ? Math.sign(p.a) * Math.min(1.5, Math.abs(p.a) + p.down) : p.a, tx = x + Math.sin(a) * L, ty = floor - Math.cos(a) * L; c.globalAlpha = p.down ? 0.14 : 0.85;
      box(c, x - 19, floor, 38, 14, 5, p.down ? '#000' : '#baf300', 3, '#000'); c.beginPath(); c.moveTo(x, floor); c.lineTo(tx, ty); line(c, 4, '#000'); c.save(); c.translate(tx, ty); c.rotate(a); path(c, [[-10, -26], [10, -26], [7, 0], [-7, 0]]); c.fillStyle = '#e8955a'; c.fill(); line(c, 3, '#000'); c.restore();
    }
    c.globalAlpha = 1; const bw = Math.min(18, (w - 32) / Math.max(20, log.length)); log.slice(-60).forEach((n, i) => { const q = n / PEOPLE * h * 0.16; c.fillStyle = n ? '#baf300' : '#000'; c.fillRect(16 + i * bw, h - 12 - Math.max(3, q), bw - 3, Math.max(3, q)); if (n) { c.strokeStyle = '#000'; c.lineWidth = 2; c.strokeRect(16 + i * bw, h - 12 - q, bw - 3, q); } });
  });
}
document.querySelectorAll('.copy').forEach((b) => b.addEventListener('click', async () => { const old = b.textContent; try { await navigator.clipboard.writeText(await (await fetch(b.dataset.file)).text()); b.textContent = 'copied'; } catch { b.textContent = 'open it and copy from there'; } setTimeout(() => { b.textContent = old; }, 1800); }));
