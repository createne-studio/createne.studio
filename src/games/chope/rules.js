// The rules of Chope, with no drawing.
// A table frees up at the food court. Flick a packet of tissue onto it before an auntie sits down.
import { random, clamp } from '../kit.js';

export const LENGTH = 40, HAND = { x: 50, y: 143 }, ROOM = 11.5;
const PLACES = [[17, 34, 3], [50, 31, 3], [83, 34, 3], [32, 62, 2], [68, 62, 2], [17, 91, 1], [50, 93, 1], [83, 91, 1]];

export function start(seed = (Math.random() * 1e9) | 0) {
  const r = random(seed);
  const tables = PLACES.map(([x, y, worth], id) => ({ id, x, y, worth, state: 'busy', t: 0, look: (r() * 6) | 0, seats: 2 + ((r() * 3) | 0) }));
  return { r, tables, aunties: [], packets: [], pops: [], t: 0, left: LENGTH, score: 0, streak: 0, best: 0, won: 0, lost: 0, next: 0.5, ready: 0, id: 0 };
}

const wants = (g, t) => g.packets.some((p) => p.table === t.id);

export function step(g, throws, dt) {
  const out = []; g.t += dt; g.left = LENGTH - g.t; g.ready = Math.max(0, g.ready - dt);
  const pace = g.t / LENGTH;

  // someone finishes their noodles
  g.next -= dt;
  if (g.next <= 0 && g.left > 1.5) {
    const busy = g.tables.filter((t) => t.state === 'busy' && t.t > 1), open = g.tables.filter((t) => t.state === 'leaving' || t.state === 'free').length;
    if (busy.length && open < 4) { const t = busy[(g.r() * busy.length) | 0]; t.state = 'leaving'; t.t = 0; }
    g.next = 1.15 - 0.5 * pace + g.r() * 0.35;
  }
  for (const t of g.tables) {
    t.t += dt;
    if (t.state === 'leaving' && t.t > 0.75) { t.state = 'free'; t.t = 0; call(g, t, pace); }
    if ((t.state === 'yours' && t.t > 2.4) || (t.state === 'theirs' && t.t > 0.4)) { t.state = 'busy'; t.t = 0; t.look = (g.r() * 6) | 0; t.seats = 2 + ((g.r() * 3) | 0); }
  }

  // aunties walk to the table they've spotted
  for (const a of g.aunties) {
    a.t += dt;
    const t = g.tables[a.table];
    if (a.mood === 'walk') {
      if (t.state === 'yours') { a.mood = 'cross'; a.t = 0; g.pops.push({ x: a.x, y: a.y - 9, text: ['aiyo!', 'eh!', 'wah!', 'alamak!'][(g.r() * 4) | 0], age: 0, theirs: true }); continue; }
      const dx = t.x - a.x, dy = t.y - a.y, d = Math.hypot(dx, dy);
      if (d < 9) { a.gone = true; if (t.state === 'free') { t.state = 'theirs'; t.t = 0; g.lost++; g.streak = 0; out.push('lost'); } }
      else { a.x += (dx / d) * a.v * dt; a.y += (dy / d) * a.v * dt; }
    } else if (a.t > 0.55) { a.x += (a.x < 50 ? -1 : 1) * 46 * dt; if (a.x < -16 || a.x > 116) a.gone = true; }
  }
  g.aunties = g.aunties.filter((a) => !a.gone);

  // your packets
  for (const f of throws) if (g.ready <= 0) { g.packets.push({ ...f, x0: HAND.x, y0: HAND.y, t: 0, id: g.id++ }); g.ready = 0.22; out.push('throw'); }
  for (const p of g.packets) {
    p.t += dt;
    if (p.t < p.air) continue;
    p.gone = true;
    const t = g.tables.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < ROOM);
    const say = (text, more) => g.pops.push({ x: p.x, y: p.y, text, age: 0, ...more });
    if (t && (t.state === 'free' || t.state === 'leaving')) {
      g.streak++; g.best = Math.max(g.best, g.streak); const more = g.streak >= 4 ? 1 : 0;
      t.state = 'yours'; t.t = 0; g.score += t.worth + more; g.won++; say(`+${t.worth + more}`, { good: true, hot: more > 0 }); out.push(more ? 'hot' : 'chope');
    } else { g.streak = 0; say(!t ? 'litter!' : t.state === 'yours' ? 'already yours' : 'got people!', { drop: true }); out.push('miss'); }
  }
  g.packets = g.packets.filter((p) => !p.gone);
  g.pops = g.pops.filter((p) => (p.age += dt) < 0.9);
  return out;
}

function call(g, t, pace) {
  const side = t.x < 34 ? 0 : t.x > 66 ? 1 : g.r() < 0.5 ? 0 : 1, x = side ? 112 : -12, y = clamp(t.y + (g.r() - 0.5) * 40, 26, 112);
  g.aunties.push({ table: t.id, x, y, v: Math.hypot(t.x - x, t.y - y) / (2.45 - 1.05 * pace + g.r() * 0.5), t: 0, mood: 'walk', hair: (g.r() * 4) | 0, side });
}

// How far a flick goes. Real thumbs are fast, so speed counts for less and less the harder you flick.
export const reach = (speed) => 118 * (1 - Math.exp(-speed / 330));
export const speedFor = (far) => -330 * Math.log(1 - far / 118);

// Turn a flick (world units per second) into a landing spot. It leans towards the table you probably meant.
export function flick(g, vx, vy) {
  const speed = Math.hypot(vx, vy); if (vy > -40 || speed < 90) return null;
  const far = Math.max(34, reach(speed)), a = Math.atan2(vy, vx); let x = HAND.x + Math.cos(a) * far, y = HAND.y + Math.sin(a) * far, pick = null, low = 1;
  for (const t of g.tables) {
    if (t.state !== 'free' && t.state !== 'leaving') continue;
    const ta = Math.atan2(t.y - HAND.y, t.x - HAND.x), td = Math.hypot(t.x - HAND.x, t.y - HAND.y), off = Math.abs(ta - a) / 0.26 + Math.abs(td - far) / 95;
    if (off < low) { low = off; pick = t; }
  }
  if (pick) { x += (pick.x - x) * 0.86; y += (pick.y - y) * 0.86; }
  return { x: clamp(x, 4, 96), y: clamp(y, 20, 122), air: 0.36 };
}
// Tapping a table also works. It's a slower, lazier throw.
export const lob = (x, y) => ({ x: clamp(x, 4, 96), y: clamp(y, 20, 122), air: 0.62 });

export function pilot(g) {
  g.think = (g.think ?? 0.6) - 1 / 60;
  if (g.think > 0) return [];
  const open = g.tables.filter((t) => (t.state === 'free' || t.state === 'leaving') && !wants(g, t)).sort((a, b) => b.worth - a.worth)[0];
  if (!open) return [];
  g.think = 0.55 + g.r() * 0.5; const slip = g.r() < 0.12 ? 16 : 3;
  return [{ x: open.x + (g.r() - 0.5) * slip, y: open.y + (g.r() - 0.5) * slip, air: 0.36 }];
}
