// Four small things to do, one per date. Each has: reset, tap, drag, step, paint and done.
import { createPile } from '../../packages/timbun/index.js';
import { box, clamp, dot, fill, lerp, line, mix, oval, path, stamp, TAU } from '../games/kit.js';

/* chinese new year: a pile of mandarin oranges ----------------------------- */
function oranges() {
  const pile = createPile(); let w = 0, h = 0, r = 40, owed = 0, dropped = 0, left = 0, wide = 0;
  const fruit = (c) => { dot(c, 0, 0, 44, '#ff9318', 5, '#4a0712'); c.beginPath(); c.arc(-4, -5, 30, 3.5, 4.6); line(c, 6, '#ffc065'); for (const [x, y] of [[14, 12], [-10, 20], [22, -8], [2, 28]]) dot(c, x, y, 2.4, '#d96a00'); c.save(); c.translate(3, -38); c.rotate(-0.4); oval(c, 13, -3, 16, 8, '#3f9b3a', 4, '#4a0712'); c.restore(); box(c, -3, -48, 7, 12, 2, '#4a0712'); };
  const add = (x, y) => { dropped++; pile.add({ r, x: clamp(x - left, r, wide - r), y, vx: (Math.random() - 0.5) * 120, w: (Math.random() - 0.5) * 6, size: 1, ghost: 1 }); if (pile.bodies.length > 34) pile.remove(pile.bodies[0]); };
  return {
    ground: '#d3202f', ink: '#ffffff', head: 'stack the oranges.', hint: 'tap anywhere to drop one.', won: 'eight oranges. very lucky.',
    size(W, H) { if (W === w && H === h) return; w = W; h = H; r = clamp(W * 0.085, 30, 50); wide = r * 6.4; left = W > 700 ? W * 0.62 - wide / 2 : (W - wide) / 2; pile.resize(wide, h - 40, [], r); if (!dropped) { for (let i = 0; i < 2; i++) add(left + wide * (0.3 + i * 0.4), h - 40 - r); dropped = 0; } },
    tap(x, y) { add(x, Math.min(y, h * 0.42)); return [520, 0.09]; }, drag() {},
    step(dt) { owed = Math.min(0.06, owed + dt); while (owed >= pile.DT) { pile.step(); owed -= pile.DT; } },
    paint(c) { for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(w * 0.86, h * 0.24, 40 + i * 46, 0, TAU); line(c, 10, i % 2 ? '#c01626' : '#de3a45'); } for (const b of pile.bodies) { c.save(); c.translate(b.x + left, b.y); c.rotate(b.a); c.scale(b.r / 47, b.r / 47); stamp(c, 'orange', 60, fruit); c.restore(); }
      c.lineJoin = 'round'; path(c, [[left - 16, h - 40 - r * 1.1], [left + wide + 16, h - 40 - r * 1.1], [left + wide - 4, h - 34], [left + 4, h - 34]]); fill(c, '#ffc93c'); line(c, 5, '#4a0712'); box(c, left + wide * 0.18, h - 36, wide * 0.64, 22, 4, '#ffc93c', 5, '#4a0712'); c.fillStyle = '#4a0712'; for (let i = 1; i < 8; i++) { c.beginPath(); c.arc(left + wide * i / 8, h - 40 - r * 0.52, r * 0.13, 0, TAU); c.fill(); } },
    get done() { return dropped >= 8; },
  };
}

/* hari raya: light seven lamps at dusk -------------------------------------- */
function lamps() {
  let w = 0, h = 0, t = 0; const lit = Array(7).fill(0), on = Array(7).fill(false), at = (i) => [w * (0.08 + 0.84 * i / 6), h * (0.7 - 0.055 * Math.sin(i / 6 * Math.PI))];
  const light = (x, y) => { let hit = false; for (let i = 0; i < 7; i++) { const [a, b] = at(i); if (!on[i] && Math.hypot(x - a, (y - b) * 0.6) < Math.max(34, w * 0.065)) { on[i] = true; hit = [300 + i * 60, 0.16]; } } return hit; };
  return {
    ground: '#10393c', ink: '#ffffff', head: 'light the pelita.', hint: 'run your finger along the lamps.', won: 'all seven. now the kuih.',
    size(W, H) { w = W; h = H; }, tap: light, drag: light,
    step(dt) { t += dt; for (let i = 0; i < 7; i++) lit[i] = lerp(lit[i], on[i] ? 1 : 0, 1 - Math.exp(-dt * 7)); },
    paint(c) {
      const k = lit.reduce((a, b) => a + b, 0) / 7, sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, mix('#0d2f36', '#0c3f43', k)); sky.addColorStop(0.62, mix('#1d5a55', '#d9803a', k)); sky.addColorStop(1, mix('#133f3d', '#7a3318', k)); c.fillStyle = sky; c.fillRect(0, 0, w, h);
      c.save(); c.translate(w * 0.86, h * (w > 700 ? 0.2 : 0.4)); c.rotate(-0.5); c.beginPath(); c.arc(0, 0, 30, 0.5, TAU - 0.5); c.arc(13, 0, 24, TAU - 0.75, 0.75, true); fill(c, '#ffe9a8'); c.restore();
      for (let i = 0; i < 3; i++) { const x = w * (0.16 + i * 0.36), y = h * (0.86 - (i % 2) * 0.03), s = Math.min(w, 900) * 0.00125; c.save(); c.translate(x, y); c.scale(s, s); path(c, [[-130, -30], [0, -150], [130, -30]]); fill(c, '#0b2425'); box(c, -100, -34, 200, 100, 0, '#0b2425'); for (const q of [-60, 20]) box(c, q, -14, 40, 46, 2, mix('#173f3e', '#ffd470', k)); c.restore(); }
      c.fillStyle = '#0a1d1e'; c.fillRect(0, h * 0.9, w, h * 0.1);
      c.beginPath(); for (let i = 0; i < 7; i++) { const [x, y] = at(i); i ? c.lineTo(x, y + 34) : c.moveTo(x, y + 34); } line(c, 9, '#6f4a22'); for (const i of [0, 3, 6]) { const [x, y] = at(i); c.beginPath(); c.moveTo(x, y + 34); c.lineTo(x, h); line(c, 11, '#6f4a22'); }
      const s = clamp(w / 640, 0.62, 1.25);
      for (let i = 0; i < 7; i++) {
        const [x, y] = at(i), flick = 1 + Math.sin(t * 11 + i * 2) * 0.06 + Math.sin(t * 17 + i) * 0.04; c.save(); c.translate(x, y); c.scale(s, s);
        if (lit[i] > 0.02) { const g = c.createRadialGradient(0, -26, 4, 0, -26, 150); g.addColorStop(0, `rgba(255,196,84,${0.62 * lit[i]})`); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(-150, -176, 300, 300); }
        box(c, -19, 4, 38, 32, 7, '#d8b04a', 4, '#2a1606'); box(c, -7, -10, 14, 16, 3, '#b98d2f', 4, '#2a1606');
        if (lit[i] > 0.02) { c.save(); c.translate(0, -12); c.scale(lit[i] * flick, lit[i] * flick); c.beginPath(); c.moveTo(0, -48); c.bezierCurveTo(26, -16, 14, 2, 0, 2); c.bezierCurveTo(-14, 2, -26, -16, 0, -48); fill(c, '#ffb52e'); c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(11, -10, 7, 0, 0, 0); c.bezierCurveTo(-7, 0, -11, -10, 0, -26); fill(c, '#fff3c4'); c.restore(); } else dot(c, 0, -13, 4, '#2a1606');
        c.restore();
      }
    },
    get done() { return on.every(Boolean); },
  };
}

/* deepavali: one line, copied eight times ------------------------------------ */
function kolam() {
  let w = 0, h = 0, far = 0, ink = null, k = 1, count = 0, own = 0, t = 0; const colors = ['#ffd23f', '#ff5da2', '#2ee6c5', '#ffffff', '#ff8a3c'];
  const mid = () => [w * (w > 700 ? 0.66 : 0.5), h * (w > 700 ? 0.5 : 0.6)];
  const stroke = (a, b, color) => {
    if (!ink) return; const c = ink.getContext('2d'), [mx, my] = mid(); c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = 'round';
    for (let i = 0; i < 8; i++) for (const f of [1, -1]) { c.save(); c.translate(mx, my); c.rotate(i * TAU / 8); c.scale(1, f); c.beginPath(); c.moveTo(a[0] - mx, a[1] - my); c.lineTo(b[0] - mx, b[1] - my); line(c, clamp(w / 90, 6, 11), color); c.restore(); }
  };
  const flower = () => { const [mx, my] = mid(), R = Math.min(w, h) * 0.13; for (let i = 0; i <= 24; i++) { const f = (q) => [mx + Math.cos(q / 24 * 0.78) * R * (0.7 + 0.5 * Math.sin(q / 24 * Math.PI)), my + Math.sin(q / 24 * 0.78) * R * (0.7 + 0.5 * Math.sin(q / 24 * Math.PI))]; if (i) stroke(f(i - 1), f(i), colors[0]); } };
  return {
    ground: '#5a1270', ink: '#ffffff', head: 'draw one line. get sixteen.', hint: 'draw with your finger. lift it to change colour.', won: "that's a kolam. you're an artist now.",
    size(W, H) { if (W === w && H === h) return; w = W; h = H; k = Math.min(2, devicePixelRatio || 1); ink = document.createElement('canvas'); ink.width = w * k; ink.height = h * k; flower(); },
    tap() { count++; own = 0; return false; },
    drag(x, y, px, py) { const d = Math.hypot(x - px, y - py); stroke([px, py], [x, y], colors[count % colors.length]); far += d; own += d; if (own > 60) { own = 0; return [380 + (far * 0.7) % 500, 0.035]; } return false; },
    step(dt) { t += dt; },
    paint(c) { const [mx, my] = mid(), gap = clamp(w / 26, 22, 40); c.fillStyle = 'rgba(255,255,255,.2)'; for (let y = my % gap; y < h; y += gap) for (let x = mx % gap; x < w; x += gap) c.fillRect(x - 1.5, y - 1.5, 3, 3); if (ink) c.drawImage(ink, 0, 0, w, h); },
    get done() { return far > Math.min(w, h) * 1.5; },
  };
}

/* tuesday: bubble wrap ---------------------------------------------------------- */
function bubbles() {
  let w = 0, h = 0, r = 30, list = [], popped = 0;
  const pop = (x, y) => { for (const b of list) if (!b.gone && Math.hypot(b.x - x, b.y - y) < r) { b.gone = 1; popped++; return [700 + Math.random() * 500, 0.05]; } return false; };
  return {
    ground: '#a9d3ff', ink: '#0b2140', head: "it's only tuesday. pop something.", hint: 'press, or drag across a lot of them.', won: 'twenty popped. back to work.',
    size(W, H) { if (W === w && H === h) return; w = W; h = H; r = clamp(w / 24, 22, 38); list = []; const dy = r * 1.86, dx = r * 2.14, top = h * (w > 700 ? 0.4 : 0.42); for (let j = 0, y = top; y < h + r; y += dy, j++) for (let x = (j % 2) * dx / 2; x < w + r; x += dx) list.push({ x, y, gone: 0, a: Math.random() * 6 }); },
    tap: pop, drag: pop, step(dt) { for (const b of list) if (b.gone) b.gone = Math.min(2, b.gone + dt * 6); },
    paint(c) {
      for (const b of list) { c.save(); c.translate(b.x, b.y); c.scale(r / 30, r / 30); if (!b.gone) stamp(c, 'bubble', 34, (k) => { dot(k, 0, 1, 27, '#d6ebff', 3.5, '#3f7dbb'); k.beginPath(); k.arc(0, 0, 18, 3.4, 4.5); line(k, 5, '#fff'); dot(k, 9, 10, 3.5, '#fff'); }); else { dot(c, 0, 1, 27 + (2 - b.gone) * 3, '#93c2f2', 2.5, '#6ea5db'); c.rotate(b.a); c.beginPath(); c.moveTo(-13, -4); c.lineTo(-2, 3); c.lineTo(4, -6); c.lineTo(14, 5); line(c, 3, '#6ea5db'); } c.restore(); }
    },
    get done() { return popped >= 20; },
  };
}
export const TOYS = { cny: oranges, raya: lamps, deepavali: kolam, tuesday: bubbles };
