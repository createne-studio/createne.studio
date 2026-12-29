import test from 'node:test';
import assert from 'node:assert/strict';
import { createPile } from '../packages/timbun/index.js';
import { wrap } from '../packages/balut/index.js';
import { brain, school } from '../packages/latih/index.js';
import { random } from '../src/games/tangkap/sim.js';

test('timbun: circles stay in the room, don\'t overlap much, and go to sleep', () => {
  const p = createPile(); p.resize(300, 300); for (let i = 0; i < 12; i++) p.add({ x: 40 + i * 20, y: 20 + (i % 3) * 30, r: 24, size: 1 }); p.settle(); assert.ok(p.asleep());
  for (const b of p.bodies) assert.ok(b.x >= 23 && b.x <= 277 && b.y <= 277);
  for (const a of p.bodies) for (const b of p.bodies) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 44);
});
test('balut: the middle of the label lands in the middle, and turning moves it', () => {
  const at = (turn) => { const calls = []; wrap({ drawImage: (...a) => calls.push(a) }, { width: 1000, height: 200 }, { x: 100, y: 0, r: 50, tall: 80, turn }); return calls.find((c) => c[5] >= 100)[1]; };
  assert.ok(Math.abs(at(0) - 500) < 5); assert.ok(at(1) < 400); assert.ok(at(-1) > 600);
});
test('latih: learns something simple, and the same seed gives the same brain', () => {
  const mind = brain(1, 3), grade = (b) => -[-1, -0.5, 0.5, 1].reduce((s, x) => s + (mind.think(b, [x]) - Math.sign(x) * 0.8) ** 2, 0);
  const run = () => { const s = school({ size: mind.size, people: 40, keep: 8, calm: 20, random: random(3) }), before = grade(s.best); for (let i = 0; i < 40; i++) s.learn(s.next().map(grade)); return [before, grade(s.best)]; };
  const [before, after] = run(); assert.ok(after > before && after > -0.05, `${before} ${after}`); assert.deepEqual(run(), [before, after]);
});
