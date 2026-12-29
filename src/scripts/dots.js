// Tiny pictures for the wall: a font, four sprites, and a game small enough to run on it.
import { bright, mix } from '../games/kit.js';

export const paint = (main) => { const dark = bright(main) > 0.12; return { '#': dark ? '#080808' : '#ffffff', o: dark ? '#ffffff' : '#101010', '+': mix(main, dark ? '#ffffff' : '#ffffff', 0.62), '-': mix(main, '#000000', 0.38) }; };
const S = (s) => s.trim().split('\n').map((r) => r.trim());
export const SPRITES = {
  ketupat: S(`
    ....#....
    ...#o#...
    ..#o#o#..
    .#o#+#o#.
    #o#+o+#o#
    .#o#+#o#.
    ..#o#o#..
    ...#o#...
    ....#....
    ...#.#...
    ..#...#..
    ..#....#.`),
  duit: S(`
    #########
    ##ooooo##
    #o#ooo#o#
    #oo###oo#
    #oo#+#oo#
    #ooo#ooo#
    #ooooooo#
    #ooooooo#
    #########`),
  mercun: S(`
    ....o
    ...#.
    ..#..
    .###.
    #---#
    #ooo#
    #---#
    #---#
    #ooo#
    #---#
    .###.`),
  cat: S(`
    ###################
    #ooooooooooooooooo#
    .#################.
    ....#.........#....
    ....##.......##....
    ....#+#######+#....
    ....#+++++++++#....
    ....#+##+++##+#....
    ....#++++#++++#....
    ....#+++++++++#....
    .....#########.....`),
  ouch: S(`
    ###################
    #ooooooooooooooooo#
    .#################.
    ....#.........#....
    ....##.......##....
    ....#+#######+#....
    ....#+#+#+#+#+#....
    ....#++#+++#++#....
    ....#+#+#+#+#+#....
    ....#+++++++++#....
    .....#########.....`),
};
export function sprite(c, name, x, y, ink) { const rows = SPRITES[name]; x = Math.round(x - rows[0].length / 2); y = Math.round(y); for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const k = rows[j][i]; if (k !== '.') { c.fillStyle = ink[k]; c.fillRect(x + i, y + j, 1, 1); } } }

// Words, drawn with a real pixel font and then cut to hard edges
const cache = new Map(); let ready = false;
export const loadFont = () => document.fonts?.load('8px Silkscreen').then(() => { ready = true; cache.clear(); }).catch(() => {});
export function word(text, scale = 1) {
  const key = `${text}|${scale}`; if (cache.has(key)) return cache.get(key);
  const a = document.createElement('canvas'), q = a.getContext('2d', { willReadFrequently: true }), F = '8px Silkscreen, monospace'; q.font = F; a.width = Math.ceil(q.measureText(text).width) + 1; a.height = 9; q.font = F; q.textBaseline = 'alphabetic'; q.fillText(text, 0, 7);
  const px = q.getImageData(0, 0, a.width, a.height).data, dots = []; let w = 0, top = 9, low = 0; for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) if (px[(y * a.width + x) * 4 + 3] > 110) { dots.push([x, y]); w = Math.max(w, x + 1); top = Math.min(top, y); low = Math.max(low, y); }
  const out = { w: w * scale, h: (low - top + 1) * scale, dots: dots.map(([x, y]) => [x * scale, (y - top) * scale]), scale }; if (ready) cache.set(key, out); return out;
}
export function write(c, w, x, y, color, only = 1) { c.fillStyle = color; const n = w.dots.length * only; for (let i = 0; i < n; i++) c.fillRect(Math.round(x) + w.dots[i][0], Math.round(y) + w.dots[i][1], w.scale, w.scale); }

// The game on the wall. No start button: it plays itself until your pointer moves, then it's yours.
export function wallGame({ onCatch, onScore } = {}) {
  const g = { x: 0.5, aim: 0.5, items: [], next: 0.4, score: 0, mine: 0, sore: 0, pops: [], quiet: [], lift: 0 };
  const KINDS = [['ketupat', 1], ['ketupat', 1], ['ketupat', 1], ['duit', 3], ['mercun', -2]];
  g.steer = (x) => { g.aim = x; if (!g.mine) { g.score = 0; onScore?.(0, true); } g.mine = 5; };
  g.draw = (c, cols, rows, dt, me) => {
    const ink = paint(me.color), floor = rows - 12 - g.lift, live = me.front > cols * 0.55; g.mine = Math.max(0, g.mine - dt); g.sore = Math.max(0, g.sore - dt); if (!live) return;
    if (!g.mine) { const t = g.items.filter((i) => i.worth > 0 && i.y < floor).sort((a, b) => b.y - a.y)[0]; if (t) g.aim = t.x + Math.sin(me.time * 2) * 0.02; }
    const speed = g.mine ? 14 : 2.6; g.x += (g.aim - g.x) * Math.min(1, dt * speed); const half = 9.5 / cols; g.x = Math.min(1 - half, Math.max(half, g.x));
    if ((g.next -= dt) < 0) { const [name, worth] = KINDS[(Math.random() * 5) | 0]; g.items.push({ name, worth, x: 0.08 + Math.random() * 0.84, y: -12, v: rows * (0.3 + Math.random() * 0.1) }); g.next = cols > 60 ? 0.62 : 0.95; }
    for (const i of g.items) {
      i.y += i.v * dt; const low = i.y + 8;
      if (!i.gone && low > floor && low < floor + 6 && Math.abs(i.x - g.x) * cols < 11) { i.gone = true; g.score = Math.max(0, g.score + i.worth); if (i.worth < 0) g.sore = 0.7; g.pops.push({ x: i.x, y: floor - 4, t: 0, text: i.worth > 0 ? `+${i.worth}` : 'boom' }); me.ring(i.x * cols, floor, i.worth < 0 ? 1.4 : 0.8); onCatch?.(i.worth, !!g.mine); onScore?.(g.score, !!g.mine); }
    }
    g.items = g.items.filter((i) => !i.gone && i.y < rows + 2);
    for (const i of g.items) sprite(c, i.name, i.x * cols, i.y, ink);
    sprite(c, g.sore ? 'ouch' : 'cat', g.x * cols, floor, ink);
    g.pops = g.pops.filter((p) => (p.t += dt) < 0.7); for (const p of g.pops) { const w = word(p.text, 1); write(c, w, p.x * cols - w.w / 2, p.y - 6 - p.t * 14, ink['#']); }
    // Behind the words the wall keeps quiet, so the words stay easy to read
    c.save(); c.globalAlpha = 0.93; c.fillStyle = me.color; for (const [x0, y0, x1, y1] of g.quiet) c.fillRect(Math.floor(x0 * cols), Math.floor(y0 * rows), Math.ceil((x1 - x0) * cols), Math.ceil((y1 - y0) * rows)); c.restore();
  };
  return g;
}

// Words only, for the bottom of every page
export function wallWords(text) {
  let made = 0;
  return (c, cols, rows, dt, me) => { made = Math.min(1, made + dt * 0.8); const lines = [text]; let s = 14; while (s > 1 && word(text, s).w > cols - 4) s--; const w = word(text, s), ink = paint(me.color); lines.forEach(() => write(c, w, (cols - w.w) / 2, (rows - w.h) / 2, ink['#'], made)); };
}
