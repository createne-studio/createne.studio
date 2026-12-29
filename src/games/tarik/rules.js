// The rules of Tarik, with no drawing.
// Hold to pull the tea higher. It climbs faster and faster, and the stream starts to swing.
// Slide to keep the glass under it. Let go before the jug runs dry. Three glasses, best total wins.
import { random, clamp } from '../kit.js';

export const PULLS = 3, GLASS = 1, REACH = 3.1;
const LONG = 7, DRY = 12; // seconds: when the jug starts to empty by itself, and when it's gone
export const climb = (m) => Math.log(1 + m / 1.5); // big heights, squeezed into something you can draw

export function start(seed = (Math.random() * 1e9) | 0) {
  const r = random(seed);
  return { r, mode: 'ready', pull: 0, m: 0, tea: 1, off: 0, swing: r() * 6, glass: 0, wait: 0, held: 0, cups: [], miss: 0, t: 0, drop: 0, idle: 0 };
}

export function step(g, hold, aim, dt) {
  const out = [];
  g.t += dt;
  g.glass += (clamp(aim, -REACH, REACH) - g.glass) * Math.min(1, dt * 22);
  if (g.mode === 'ready') {
    g.idle += dt;
    if (hold) { g.mode = 'pull'; g.m = 0; g.tea = 1; g.held = 0; g.swing = g.r() * 6; out.push('pull'); }
  } else if (g.mode === 'pull') {
    g.held += dt;
    g.m += (1.4 + g.m * 0.6) * dt;
    const k = climb(g.m), wide = 0.15 + 0.3 * k;
    g.swing += (1.5 + 0.5 * k) * dt;
    g.off = wide * (0.78 * Math.sin(g.swing) + 0.3 * Math.sin(g.swing * 1.7 + 1));
    const gap = Math.abs(g.off - g.glass);
    g.miss = gap > GLASS ? Math.min(1, g.miss + dt * 6) : Math.max(0, g.miss - dt * 8);
    if (gap > GLASS) { g.tea -= (0.3 + 0.12 * (gap - GLASS)) * dt; if (((g.t * 8) | 0) !== (((g.t - dt) * 8) | 0)) out.push('splash'); }
    if (g.held > LONG) g.tea -= 2 * (g.held - LONG) / (DRY - LONG) ** 2 * dt; // a jug only holds so much, even if you never spill
    if (g.tea <= 0) land(g, out, 0);
    else if (!hold) land(g, out, gap);
  } else if (g.mode === 'land') {
    g.wait -= dt; g.drop = Math.max(0, g.wait / 1.5); g.miss = Math.max(0, g.miss - dt * 3);
    if (g.wait <= 0) { g.mode = g.cups.length >= PULLS ? 'done' : 'ready'; g.idle = 0; g.m = 0; }
  }
  return out;
}

function land(g, out, gap) {
  const dry = g.tea <= 0, clean = !dry && gap < 0.42, spill = !dry && gap > GLASS;
  const got = dry ? 0 : Math.round(g.m * g.tea * (clean ? 1.2 : spill ? 0.5 : 1));
  g.cups.push({ m: g.m, got, note: dry ? 'dry!' : clean ? 'perfect' : spill ? 'spilt half' : 'nice' });
  g.mode = 'land'; g.wait = 1.5; g.drop = 1; g.top = g.m;
  out.push(dry ? 'dry' : clean ? 'perfect' : spill ? 'spill' : 'nice');
}

export const total = (g) => g.cups.reduce((s, c) => s + c.got, 0);

// Plays by itself for the little windows. Good, not great.
export function pilot(g) {
  if (g.mode === 'ready') return { down: g.idle > 0.5, aim: 0 };
  g.plan ??= [6.2, 7.6, 8.6];
  const lag = Math.sin(g.t * 3.1) * 0.3;
  return { down: g.mode === 'pull' && !(g.held > g.plan[g.cups.length] && Math.abs(g.off - g.glass) < 0.5) && g.held < 11, aim: g.off + lag };
}
