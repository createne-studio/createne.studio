// The rules, played by computer. No browser needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as tangkap from '../src/games/tangkap/sim.js';
import { bots } from '../src/games/tangkap/bot.js';
import * as tarik from '../src/games/tarik/rules.js';
import * as chope from '../src/games/chope/rules.js';

const STEP = 1 / 60;
test('tangkap: more practice means a better bot, and both sides get the same drops', () => {
  const score = (b) => { let sum = 0; for (let s = 1; s <= 12; s++) { const w = tangkap.start(tangkap.drops(s)); while (w.t < tangkap.LENGTH) tangkap.step(w, tangkap.think(b.brain, tangkap.see(w)), STEP); sum += w.score; } return sum / 12; };
  const [a, b, c] = bots.map(score); assert.ok(a < b && b < c, `${a} ${b} ${c}`); assert.deepEqual(tangkap.drops(9), tangkap.drops(9));
});
const pour = (hold, follow) => { const g = tarik.start(4), log = []; let t = 0; while (g.mode !== 'done' && t < 60) { tarik.step(g, g.mode === 'ready' ? g.idle > 0.3 : g.held < hold, follow ? g.off : 0, STEP); t += STEP; } return { score: tarik.total(g), t, cups: g.cups }; };
test('tarik: holding longer pays, following the stream pays, and greed runs dry', () => {
  assert.ok(pour(8, true).score > pour(4, true).score); assert.ok(pour(8, true).score > pour(8, false).score);
  assert.equal(pour(14, false).score, 0); assert.equal(pour(14, true).score, 0, 'even a perfect player runs dry'); assert.ok(pour(9, true).t < 60, 'over in under a minute');
});
test('chope: a flick at a free table claims it, a flick at nothing is litter', () => {
  const g = chope.start(3); while (!g.tables.some((t) => t.state === 'free')) chope.step(g, [], STEP);
  const t = g.tables.find((x) => x.state === 'free'), a = Math.atan2(t.y - chope.HAND.y, t.x - chope.HAND.x), v = chope.speedFor(Math.hypot(t.x - chope.HAND.x, t.y - chope.HAND.y));
  chope.step(g, [chope.flick(g, Math.cos(a + 0.08) * v, Math.sin(a + 0.08) * v * 1.05)], STEP); for (let i = 0; i < 30; i++) chope.step(g, [], STEP);
  assert.equal(g.score, t.worth); assert.equal(chope.flick(g, 0, 300), null, 'flicking down does nothing');
  chope.step(g, [chope.lob(50, 120)], STEP); for (let i = 0; i < 45; i++) chope.step(g, [], STEP); assert.equal(g.streak, 0);
  for (const speed of [700, 1500, 3000]) assert.ok(chope.flick(chope.start(1), 0, -speed).y > 24, 'a hard flick still lands on the floor, not in the kitchen');
});
test('every game ends in under a minute', () => { assert.ok(tangkap.LENGTH <= 60 && chope.LENGTH <= 60); });
