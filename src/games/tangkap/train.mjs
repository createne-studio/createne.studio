// Teaches the bot by practice: make many versions, play, keep the best, make more like them.
// Run with: node train.mjs
import { writeFileSync } from 'node:fs';
import { drops, start, step, see, think, random, SIZE, LENGTH } from './sim.js';
const r = random(7), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());
const play = (brain, seed) => { const w = start(drops(seed)); while (w.t < LENGTH) step(w, think(brain, see(w)), 1 / 30); return w.score; };
const TESTS = Array.from({ length: 60 }, (_, i) => 900000 + i);
const grade = (b) => TESTS.reduce((s, x) => s + play(b, x), 0) / TESTS.length;
const POP = 80, KEEP = 12, GAMES = 5, GENS = 110;
let mean = Float64Array.from({ length: SIZE }, () => gauss() * 0.3), dev = new Float64Array(SIZE).fill(0.8), rounds = 0;
const curve = [[0, grade(mean)]], saved = [[0, Array.from(mean)]];
for (let g = 1; g <= GENS; g++) {
  const seeds = Array.from({ length: GAMES }, () => (r() * 800000) | 0);
  const pop = Array.from({ length: POP }, () => { const b = mean.map((m, i) => m + dev[i] * gauss()); return { b, s: seeds.reduce((s, x) => s + play(b, x), 0) }; });
  rounds += POP * GAMES;
  pop.sort((a, b) => b.s - a.s);
  const best = pop.slice(0, KEEP);
  mean = mean.map((_, i) => best.reduce((s, p) => s + p.b[i], 0) / KEEP);
  dev = dev.map((_, i) => Math.sqrt(best.reduce((s, p) => s + (p.b[i] - mean[i]) ** 2, 0) / KEEP) + 0.12 * Math.max(0, 1 - g / 80));
  curve.push([rounds, grade(mean)]); saved.push([rounds, Array.from(mean)]);
}
const top = Math.max(...curve.map((c) => c[1]));
const last = curve.findIndex((c) => c[1] === top);
const mid = curve.findIndex((c) => c[1] >= top * 0.62);
const pick = (i, name) => ({ name, rounds: curve[i][0], average: +curve[i][1].toFixed(1), brain: saved[i][1].map((v) => +v.toFixed(3)) });
const bots = [pick(0, 'newborn'), pick(mid, 'student'), pick(last, 'champion')];
writeFileSync('bot.js', `// Written by train.mjs. Average score is over 60 rounds the bot never practised on.\nexport const bots = ${JSON.stringify(bots)};\nexport const curve = ${JSON.stringify(curve.slice(0, last + 1).map(([a, b]) => [a, +b.toFixed(1)]))};\n`);
const max = TESTS.reduce((s, x) => s + drops(x).reduce((a, d) => a + (d.kind === 'ketupat' ? 1 : d.kind === 'duit' ? 3 : 0), 0), 0) / TESTS.length;
console.log('perfect score', max.toFixed(1)); bots.forEach((b) => console.log(b.name, b.rounds, 'rounds', b.average));
console.log(curve.filter((_, i) => i % 10 === 0).map((c) => c[1].toFixed(0)).join(' '));
