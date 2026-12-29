// Tarik: pull the tea as high as you dare. Your thumb holds, then lets go.
import { start, step, pilot, total, PULLS } from './rules.js';
import { paint } from './art.js';
import { beep, clamp } from '../kit.js';

export default {
  id: 'tarik', font: '"Shrikhand"', unit: 'metres', goal: 300,
  start: ({ seed } = {}) => start(seed),
  pilot,
  step(g, input, dt, view) {
    let aim = input.aim ?? g.glass;
    if (input.aim == null) {
      if (input.down && g.grip == null) g.grip = [input.x ?? 0, g.glass];
      if (!input.down) g.grip = null;
      if (input.keys) aim = g.glass + input.keys * 0.35;
      else if (g.grip && input.x != null) aim = g.grip[1] + (input.x - g.grip[0]) / (Math.min(view.w, view.h * 0.7) * 0.095);
    }
    const out = step(g, input.down, clamp(aim, -3.1, 3.1), dt);
    if (g.mode === 'pull' && ((g.t * 12) | 0) !== (((g.t - dt) * 12) | 0)) out.push('rise');
    return out;
  },
  noise: { rise: (g) => { const p = 180 + Math.log(1 + g.m) * 110; beep(p, p * 1.03, 0.07, 'triangle', 0.04); }, splash: () => beep(300, 90, 0.08, 'sawtooth', 0.025), perfect: () => beep(500, 1500, 0.4), nice: () => beep(420, 840, 0.22), spill: () => beep(300, 120, 0.3), dry: () => beep(220, 50, 0.6, 'sawtooth') },
  over: (g) => g.mode === 'done',
  score: total,
  hud: (g) => ({ you: total(g).toLocaleString('en'), left: null, note: `glass ${Math.min(PULLS, g.cups.length + 1)} of ${PULLS}` }),
  result(g) {
    const n = total(g), best = Math.max(...g.cups.map((c) => c.got));
    return { won: n >= 300, title: `${n.toLocaleString('en')} metres.`, line: n ? `your best glass came from ${best.toLocaleString('en')} metres up.` : 'the floor enjoyed all three.',
      nudge: n >= 900 ? 'health and safety would like a word.' : n >= 300 ? 'hold longer and it climbs much faster. so does the trouble.' : 'let go while the stream is over the glass. a perfect landing is worth more.' };
  },
  paint,
  mini: (c, view, g, look) => paint(c, { ...view, live: true }, g, look),
};
