// Tangkap playing itself, and a look inside the bot's brain while it does.
import { W, H, LENGTH, IN, MID, SIZE, POINTS, drops, start, step, see, think } from '../games/tangkap/sim.js';
import { bots } from '../games/tangkap/bot.js';
import { scene } from '../games/tangkap/art.js';
import { fit, run, calm } from './run.js';

const deal = () => start(drops((Math.random() * 1e9) | 0));
const VOLT = '#baf300';

function player(brain) {
  const p = { world: deal(), pops: [], t: 0, brain };
  p.reset = () => { p.world = deal(); p.pops = []; };
  p.tick = (dt) => {
    p.t += dt;
    for (const got of step(p.world, think(brain, see(p.world)), dt)) p.pops.push({ x: got.x, age: 0, text: POINTS[got.kind] > 0 ? `+${POINTS[got.kind]}` : 'boom' });
    p.pops.forEach((o) => { o.age += dt; });
    p.pops = p.pops.filter((o) => o.age < 0.8);
    if (p.world.t > LENGTH) p.reset();
  };
  if (calm) for (let i = 0; i < 260; i++) p.tick(1 / 60); // a still picture, mid-game
  return p;
}

const zoom = (w, h) => Math.max(h / H, (w * 0.62) / W);

// One bot in a small window. Returns the player so the brain can be drawn beside it.
export function solo(canvas) {
  const p = player(bots[2].brain);
  run(canvas, p.tick, () => { const { c, w, h } = fit(canvas); scene(c, { x: 0, y: 0, w, h, s: zoom(w, h) }, 'bot', p.world, p.t, p.pops); });
  return p;
}

// The student and the champion, side by side, on the same drops.
export function duel(canvas) {
  const a = player(bots[1].brain), b = player(bots[2].brain);
  const together = () => { a.reset(); b.world = start(a.world.list); b.pops = []; };
  if (!calm) together();
  run(canvas, (dt) => { if (a.world.t + dt > LENGTH) together(); a.tick(dt); b.tick(dt); }, () => {
    const { c, w, h } = fit(canvas), s = Math.min(h / H, w / 2 / W);
    scene(c, { x: 0, y: 0, w: w / 2, h, s }, 'you', a.world, a.t, a.pops);
    scene(c, { x: w / 2, y: 0, w: w / 2, h, s }, 'bot', b.world, b.t, b.pops);
  });
}

// Every line is one of the 217 numbers. Bright means it matters right now.
export function brain(canvas, p) {
  run(canvas, () => {}, () => {
    const { c, w, h } = fit(canvas), b = p.brain, input = see(p.world);
    const x = [w * 0.1, w * 0.5, w * 0.86], yi = (n) => h * (0.08 + (0.84 * n) / (IN - 1)), ym = (m) => h * (0.12 + (0.76 * m) / (MID - 1));
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    const wire = (x1, y1, x2, y2, v) => { c.globalAlpha = Math.min(1, 0.07 + Math.abs(v) * 0.55); c.strokeStyle = v > 0 ? VOLT : '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    const cell = (cx, cy, v) => { c.globalAlpha = 1; c.fillStyle = v > 0 ? VOLT : '#fff'; c.beginPath(); c.arc(cx, cy, 1.6 + Math.min(1, Math.abs(v)) * 2.6, 0, 7); c.fill(); };
    let out = b[SIZE - 1];
    for (let m = 0; m < MID; m++) {
      const k = m * (IN + 1);
      let sum = b[k];
      for (let n = 0; n < IN; n++) { const v = b[k + 1 + n] * input[n]; sum += v; wire(x[0], yi(n), x[1], ym(m), v); }
      const mid = Math.tanh(sum), v = mid * b[MID * (IN + 1) + m];
      out += v; wire(x[1], ym(m), x[2], h / 2, v); cell(x[1], ym(m), mid);
    }
    for (let n = 0; n < IN; n++) cell(x[0], yi(n), input[n]);
    out = Math.tanh(out);
    c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(x[2] - w * 0.06, h / 2 - 1, w * 0.12, 2); // where it wants the tray to go
    c.fillStyle = VOLT; c.beginPath(); c.arc(x[2] + out * w * 0.06, h / 2, 6, 0, 7); c.fill();
  });
}
