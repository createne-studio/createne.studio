// Teaches the bot by practice: make many versions, play, keep the best, make more like them.
// Run with: node train.mjs
import { writeFileSync } from 'node:fs';
import { school } from '../../../packages/latih/index.js';
import { drops, start, step, see, think, random, SIZE, LENGTH } from './sim.js';
const r = random(7);
const play = (brain, seed) => { const w = start(drops(seed)); while (w.t < LENGTH) step(w, think(brain, see(w)), 1 / 30); return w.score; };
const TESTS = Array.from({ length: 60 }, (_, i) => 900000 + i);
const grade = (b) => TESTS.reduce((s, x) => s + play(b, x), 0) / TESTS.length;
const GAMES = 5, GENS = 110, people = 80;
const lessons = school({ size: SIZE, people, keep: 12, random: r });
const curve = [[0, grade(lessons.best)]], saved = [[0, lessons.best]];
for (let g = 1; g <= GENS; g++) {
  const seeds = Array.from({ length: GAMES }, () => (r() * 800000) | 0);
  lessons.learn(lessons.next().map((b) => seeds.reduce((s, x) => s + play(b, x), 0)));
  const rounds = g * people * GAMES;
  curve.push([rounds, grade(lessons.best)]); saved.push([rounds, lessons.best]);
}
const top = Math.max(...curve.map((c) => c[1]));
const last = curve.findIndex((c) => c[1] === top);
const mid = curve.findIndex((c) => c[1] >= top * 0.62);
const pick = (i, name) => ({ name, rounds: curve[i][0], average: +curve[i][1].toFixed(1), brain: saved[i][1].map((v) => +v.toFixed(3)) });
const bots = [pick(0, 'newborn'), pick(mid, 'student'), pick(last, 'champion')];
writeFileSync(new URL('bot.js', import.meta.url), `// Written by train.mjs. Average score is over 60 rounds the bot never practised on.\nexport const bots = ${JSON.stringify(bots)};\nexport const curve = ${JSON.stringify(curve.slice(0, last + 1).map(([a, b]) => [a, +b.toFixed(1)]))};\n`);
const max = TESTS.reduce((s, x) => s + drops(x).reduce((a, d) => a + (d.kind === 'ketupat' ? 1 : d.kind === 'duit' ? 3 : 0), 0), 0) / TESTS.length;
console.log('perfect score', max.toFixed(1)); bots.forEach((b) => console.log(b.name, b.rounds, 'rounds', b.average));
console.log(curve.filter((_, i) => i % 10 === 0).map((c) => c[1].toFixed(0)).join(' '));
