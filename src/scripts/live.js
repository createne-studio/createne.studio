// Games that play themselves in small windows, and a look inside the bot's brain.
import { IN, MID, SIZE, see } from '../games/tangkap/sim.js';
import { bots } from '../games/tangkap/bot.js';
import { fit, run, calm } from './run.js';

const VOLT = '#baf300';

// Returns a handle: change .look to rebrand it on the spot.
export function live(canvas, first, { look = null, level = 2, skip = 0, side = 'you' } = {}) {
  let game = first;
  const me = { look, state: game.start({ level }), rest: 0 };
  const view = () => ({ w: canvas.clientWidth || 300, h: canvas.clientHeight || 400, live: true });
  const tick = (dt) => {
    if (game.over(me.state)) { if ((me.rest += dt) > 1.2) { me.rest = 0; me.state = game.start({ level }); } return; }
    game.step(me.state, game.pilot(me.state), dt, view());
  };
  const paint = () => { const { c, w, h } = fit(canvas); if (w && h) game.mini(c, { w, h, side }, me.state, me.look); };
  for (let i = 0; i < (calm ? 330 : skip); i++) tick(1 / 60);
  me.swap = (next, ahead = 0) => { game = next; me.state = game.start({ level }); for (let i = 0; i < ahead; i++) tick(1 / 60); document.fonts?.load(`20px ${game.font}`).catch(() => {}).then(paint); paint(); };
  me.paint = paint; me.reset = () => { me.state = game.start({ level }); };
  run(canvas, tick, paint);
  document.fonts?.load(`20px ${game.font}`).catch(() => {}).then(paint);
  return me;
}

// Every line is one of the 217 numbers. Bright means it matters right now.
export function brain(canvas, who) {
  run(canvas, () => {}, () => {
    const { c, w, h } = fit(canvas), b = bots[2].brain, input = see(who.state.bot);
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
    c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(x[2] - w * 0.06, h / 2 - 1, w * 0.12, 2); // where it wants the tray to go
    c.fillStyle = VOLT; c.beginPath(); c.arc(x[2] + Math.tanh(out) * w * 0.06, h / 2, 6, 0, 7); c.fill();
  });
}
