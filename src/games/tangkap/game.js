// Tangkap: catch more ketupat than the bot. Your thumb drags the tray.
import { W, H, TRAY_W, SPEED, LENGTH, POINTS, drops, start, step, see, think } from './sim.js';
import { bots } from './bot.js';
import { scene } from './art.js';
import { beep, clamp } from '../kit.js';

export const boxesFor = ({ w, h }, top = 0) => {
  if (w > h * 1.05) { const s = Math.min(w / 2 / (W + 8), (h - 64) / H); return { wide: true, you: { x: 0, y: 0, w: w / 2, h, s }, bot: { x: w / 2, y: 0, w: w / 2, h, s } }; }
  const s = Math.min(w / W, (h * 0.64) / H), cut = h - H * s;
  return { bot: { x: 0, y: 0, w, h: cut, s: Math.max(0.2, (cut - top) / H) }, you: { x: 0, y: cut, w, h: H * s, s } };
};

export default {
  id: 'tangkap', font: '"Bagel Fat One"', unit: 'points', levels: bots,
  start({ seed = (Math.random() * 1e9) | 0, level = 1 } = {}) {
    const list = drops(seed);
    return { you: start(list), bot: start(list), rival: bots[level], pops: { you: [], bot: [] }, t: 0, left: LENGTH };
  },
  pilot: (g) => ({ move: think(bots[1].brain, see(g.you)) }),
  step(g, input, dt, view) {
    g.t += dt; g.left = LENGTH - g.you.t;
    let move = input.move ?? input.keys ?? 0;
    if (input.move == null && !input.keys && input.x != null) {
      const b = boxesFor(view, 58).you, aim = clamp((input.x - b.x - (b.w - W * b.s) / 2) / b.s, TRAY_W / 2, W - TRAY_W / 2);
      move = (aim - g.you.x) / (SPEED * dt);
    }
    const out = [];
    for (const [who, m] of [['you', move], ['bot', think(g.rival.brain, see(g.bot))]]) {
      for (const got of step(g[who], m, dt)) {
        const p = POINTS[got.kind]; g.pops[who].push({ x: got.x, age: 0, text: p > 0 ? `+${p}` : 'boom' });
        if (who === 'you') out.push(got.kind);
      }
      g.pops[who] = g.pops[who].filter((p) => (p.age += dt) < 0.8);
    }
    return out;
  },
  noise: { ketupat: () => beep(520, 780, 0.09), duit: () => beep(620, 1400, 0.2), mercun: () => beep(160, 40, 0.35, 'sawtooth') },
  over: (g) => g.you.t >= LENGTH,
  score: (g) => g.you.score,
  hud: (g) => ({ you: g.you.score, them: g.bot.score, left: g.left }),
  result(g) {
    const you = g.you.score, bot = g.bot.score, won = you > bot, next = bots[bots.indexOf(g.rival) + 1];
    return {
      won, title: won ? 'you win!' : you === bot ? 'a tie.' : 'the bot wins.', line: `you ${you}, ${g.rival.name} ${bot}`,
      nudge: won ? (next ? `now try the ${next.name}. it's had ${next.rounds.toLocaleString('en')} rounds of practice.` : 'that was the champion. nobody trained you for this.')
        : g.rival.rounds ? `it's had ${g.rival.rounds.toLocaleString('en')} rounds of practice. you've had fewer.` : 'and it had never played before.',
      level: won && next ? bots.indexOf(next) : null,
    };
  },
  paint(c, view, g, look) {
    const b = boxesFor(view, view.live ? 0 : 58);
    scene(c, b.bot, 'bot', g.bot, g.t, g.pops.bot, look); scene(c, b.you, 'you', g.you, g.t, g.pops.you, look);
  },
  // Just your side, for small windows.
  mini(c, { w, h, side = 'you' }, g, look) {
    const s = h > w * 0.9 ? w / W : Math.max(h / H, (w * 0.62) / W);
    scene(c, { x: 0, y: 0, w, h, s, alone: true }, side, g[side], g.t, g.pops[side], look);
  },
};
