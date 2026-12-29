// Chope: reserve the table before the aunties do. Your thumb flicks.
import { start, step, flick, lob, pilot, HAND } from './rules.js';
import { paint, WORLD } from './art.js';
import { beep } from '../kit.js';

const toWorld = ({ w, h }, x, y) => { const s = Math.min(w / 100, h / WORLD); return { s, x: (x - (w - 100 * s) / 2) / s, y: (y - (h - WORLD * s)) / s }; };

export default {
  id: 'chope', font: '"Bowlby One"', unit: 'points', goal: 40,
  start: ({ seed } = {}) => start(seed),
  pilot: (g) => ({ throws: pilot(g) }),
  step(g, input, dt, view) {
    const throws = input.throws ?? [];
    if (input.flick) {
      const { x, y, vx, vy, moved } = input.flick, at = toWorld(view, x, y);
      if (moved < 12) { if (at.y < HAND.y - 14) throws.push(lob(at.x, at.y)); }
      else { const f = flick(g, vx / at.s, vy / at.s); if (f) throws.push(f); }
    }
    if (input.tap) { // arrow keys choose a table, space throws
      if (input.tap === 'throw') { if (g.aim != null) throws.push(lob(g.tables[g.aim].x, g.tables[g.aim].y)); else g.aim = 1; }
      else g.aim = ((g.aim ?? 0) + input.tap + g.tables.length) % g.tables.length;
    }
    return step(g, throws, dt);
  },
  noise: { throw: () => beep(700, 300, 0.09, 'triangle', 0.05), chope: () => beep(480, 900, 0.14), hot: () => beep(600, 1700, 0.22), miss: () => beep(200, 90, 0.2), lost: () => beep(330, 160, 0.22, 'sawtooth', 0.03) },
  over: (g) => g.left <= 0,
  score: (g) => g.score,
  hud: (g) => ({ you: g.score, left: Math.max(0, g.left), note: g.streak >= 4 ? `${g.streak} in a row` : '' }),
  result: (g) => ({
    won: g.score >= 40, title: `${g.score} points.`, line: `${g.won} table${g.won === 1 ? '' : 's'} choped, ${g.lost} lost to aunties.`,
    nudge: g.score >= 90 ? 'your whole office can eat now.' : g.score >= 40 ? 'four in a row and every table is worth one more.' : 'flick as soon as people stand up. the far tables are worth three.',
  }),
  paint,
  mini: (c, view, g, look) => paint(c, { ...view, live: true }, g, look),
};
