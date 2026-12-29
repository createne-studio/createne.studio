// The rules of the game, with no drawing. The page and the bot's training both run on this.
export const W = 100, H = 130, TRAY_Y = 112, TRAY_W = 20, SPEED = 150, LENGTH = 30;
export const POINTS = { ketupat: 1, duit: 3, mercun: -2 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One list of drops per round, so both sides get exactly the same ones.
export function drops(seed) {
  const r = random(seed), list = [];
  for (let t = 0.4; t < LENGTH - 1.7;) {
    const late = t / LENGTH, roll = r();
    const kind = roll < 0.68 ? 'ketupat' : roll < 0.8 ? 'duit' : 'mercun';
    list.push({ t, kind, x: 10 + r() * 80, v: (kind === 'duit' ? 72 : 48) + late * 36 + r() * 10 });
    t += 0.78 - 0.36 * late + r() * 0.16;
  }
  return list;
}

export const start = (list) => ({ list, next: 0, t: 0, x: 50, score: 0, stun: 0, items: [] });

// move is -1 (full speed left) to 1 (full speed right). Returns what was caught.
export function step(w, move, dt) {
  const caught = [];
  w.t += dt;
  if (w.stun > 0) { w.stun -= dt; move = 0; }
  w.x = clamp(w.x + clamp(move, -1, 1) * SPEED * dt, TRAY_W / 2, W - TRAY_W / 2);
  while (w.next < w.list.length && w.list[w.next].t <= w.t) w.items.push({ ...w.list[w.next++], y: -8 });
  for (const i of w.items) {
    const before = i.y;
    i.y += i.v * dt;
    if (before < TRAY_Y && i.y >= TRAY_Y && Math.abs(i.x - w.x) < TRAY_W / 2 + 2) {
      i.gone = true;
      w.score = Math.max(0, w.score + POINTS[i.kind]);
      if (i.kind === 'mercun') w.stun = 0.6;
      caught.push(i);
    }
  }
  w.items = w.items.filter((i) => !i.gone && i.y < H + 12);
  return caught;
}

// What the bot sees: its own position and the next three things to land. Nothing else.
export function see(w) {
  const near = w.items.filter((i) => i.y < TRAY_Y).map((i) => ({ i, eta: (TRAY_Y - i.y) / i.v })).sort((a, b) => a.eta - b.eta);
  const out = [(w.x - 50) / 50];
  for (let n = 0; n < 3; n++) {
    const s = near[n];
    if (s) out.push((s.i.x - w.x) / 50, Math.min(s.eta, 2) / 2, +(s.i.kind === 'ketupat'), +(s.i.kind === 'duit'), +(s.i.kind === 'mercun'));
    else out.push(0, 1, 0, 0, 0);
  }
  return out;
}

// The bot's whole brain: 16 inputs, 12 middle cells, 1 output.
export const IN = 16, MID = 12, SIZE = MID * (IN + 1) + MID + 1;
export function think(brain, input) {
  let k = 0, out = brain[SIZE - 1];
  for (let m = 0; m < MID; m++) {
    let sum = brain[k++];
    for (let n = 0; n < IN; n++) sum += brain[k++] * input[n];
    out += Math.tanh(sum) * brain[MID * (IN + 1) + m];
  }
  return Math.tanh(out);
}
