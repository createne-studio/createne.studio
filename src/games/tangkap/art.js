// Everything on screen, drawn by hand in the game's own units (the world is 100 wide).
import { W, H, TRAY_Y } from './sim.js';
import { badge, mix } from '../kit.js';
const INK = '#3d0a26', FONT = '"Bagel Fat One", sans-serif';
export const SIDES = {
  you: ['#ff8fb8', '#ffb3d0'], // kuih lapis pink
  bot: ['#8fa8ff', '#b3c4ff'], // bunga telang blue
};
const line = (c, width, color = INK) => { c.lineWidth = width; c.strokeStyle = color; c.stroke(); };
const path = (c, points, close = true) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
const dot = (c, x, y, r, color) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); };

export const things = {
  ketupat(c) {
    c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(-1.5, -10, 0.5, -13); line(c, 0.9);
    c.beginPath(); c.moveTo(-0.5, 6); c.quadraticCurveTo(-3.5, 9, -2.6, 13); c.moveTo(0.5, 6); c.quadraticCurveTo(3, 8.5, 3.4, 12); line(c, 1.5, '#5f9a1e');
    c.save(); c.rotate(Math.PI / 4);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      c.fillStyle = (i + j) % 2 ? '#e4f06a' : '#a6cf3a';
      c.fillRect(-4.6 + i * 2.3, -4.6 + j * 2.3, 2.34, 2.34);
    }
    c.beginPath(); for (let i = 1; i < 4; i++) { const p = -4.6 + i * 2.3; c.moveTo(p, -4.6); c.lineTo(p, 4.6); c.moveTo(-4.6, p); c.lineTo(4.6, p); } line(c, 0.25, '#5f8a1c');
    c.beginPath(); c.rect(-4.6, -4.6, 9.2, 9.2); line(c, 0.9);
    c.restore();
  },
  duit(c) {
    c.save(); c.rotate(-0.16);
    path(c, [[-4.4, -6], [4.4, -6], [4.4, 6], [-4.4, 6]]); c.fillStyle = '#0f8a5b'; c.fill(); line(c, 0.9);
    path(c, [[-4.4, -6], [4.4, -6], [0, -1]]); c.fillStyle = '#0a6241'; c.fill(); line(c, 0.6);
    dot(c, 0, 1.6, 2.1, '#ffd84a'); c.beginPath(); c.arc(0, 1.6, 2.1, 0, 7); line(c, 0.5);
    c.restore();
  },
  mercun(c, t = 0) {
    c.save(); c.rotate(0.22);
    c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(0, -8, 2.6, -8.6); line(c, 0.8);
    path(c, [[-2.7, -5], [2.7, -5], [2.7, 6], [-2.7, 6]]); c.fillStyle = '#d81e2c'; c.fill();
    c.fillStyle = '#ffd84a'; c.fillRect(-2.7, -3, 5.4, 1.5); c.fillRect(-2.7, 2.6, 5.4, 1.5);
    path(c, [[-2.7, -5], [2.7, -5], [2.7, 6], [-2.7, 6]]); line(c, 0.9);
    c.translate(2.8, -8.8); c.rotate(t * 9);
    const big = 2.6 + Math.sin(t * 30) * 0.6;
    path(c, Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283, r = i % 2 ? big * 0.42 : big; return [Math.cos(a) * r, Math.sin(a) * r]; }));
    c.fillStyle = '#ffef9a'; c.fill(); line(c, 0.5);
    c.restore();
  },
};

function cat(c, hurt) {
  path(c, [[-6.6, 9.5], [-6.2, 4.6], [-2.4, 7]]); c.fillStyle = '#ff9a3d'; c.fill(); line(c, 0.9);
  path(c, [[6.6, 9.5], [6.2, 4.6], [2.4, 7]]); c.fill(); line(c, 0.9);
  c.beginPath(); c.ellipse(0, 12, 7.6, 5.9, 0, 0, 7); c.fillStyle = '#ff9a3d'; c.fill(); line(c, 0.9);
  c.beginPath(); c.moveTo(-1.6, 6.4); c.lineTo(-1.3, 8.4); c.moveTo(0, 6.2); c.lineTo(0, 8.7); c.moveTo(1.6, 6.4); c.lineTo(1.3, 8.4); line(c, 0.8, '#c4601a');
  c.beginPath(); c.ellipse(0, 14.3, 3, 2, 0, 0, 7); c.fillStyle = '#ffe3c4'; c.fill();
  if (hurt) { c.beginPath(); for (const x of [-3, 3]) { c.moveTo(x - 1, 10.4); c.lineTo(x + 1, 12.4); c.moveTo(x + 1, 10.4); c.lineTo(x - 1, 12.4); } line(c, 0.8); }
  else { dot(c, -3, 11.4, 1.05, INK); dot(c, 3, 11.4, 1.05, INK); dot(c, -2.7, 11, 0.35, '#fff'); dot(c, 3.3, 11, 0.35, '#fff'); }
  dot(c, 0, 13.4, 0.6, INK);
  c.beginPath(); c.moveTo(-4.6, 13.6); c.lineTo(-9, 12.8); c.moveTo(-4.6, 14.6); c.lineTo(-9, 15); c.moveTo(4.6, 13.6); c.lineTo(9, 12.8); c.moveTo(4.6, 14.6); c.lineTo(9, 15); line(c, 0.4);
  for (const x of [-8, 8]) { c.beginPath(); c.ellipse(x, 4.2, 1.9, 1.6, 0, 0, 7); c.fillStyle = '#ffe3c4'; c.fill(); line(c, 0.7); }
}
function robot(c, hurt) {
  c.beginPath(); c.moveTo(-6.5, 11); c.lineTo(-9.4, 9); c.lineTo(-8, 4); c.moveTo(6.5, 11); c.lineTo(9.4, 9); c.lineTo(8, 4); line(c, 1.5);
  path(c, [[-7, 7.6], [7, 7.6], [7, 17], [-7, 17]]); c.fillStyle = '#eef1fb'; c.fill(); line(c, 0.9);
  path(c, [[-5.2, 9.2], [5.2, 9.2], [5.2, 14.6], [-5.2, 14.6]]); c.fillStyle = '#1b2145'; c.fill();
  c.fillStyle = hurt ? '#ff5a6e' : '#c8ff3d';
  if (hurt) { c.fillRect(-3.6, 11.6, 2.2, 0.8); c.fillRect(1.4, 11.6, 2.2, 0.8); } else { c.fillRect(-3.4, 10.4, 1.6, 2.8); c.fillRect(1.8, 10.4, 1.6, 2.8); }
  path(c, [[-5.4, 7.6], [-4.8, 3.6], [4.8, 3.6], [5.4, 7.6]]); c.fillStyle = '#17171c'; c.fill(); line(c, 0.7); // songkok
}
function tray(c, look) {
  path(c, [[-10.6, -0.6], [10.6, -0.6], [7.8, 3.2], [-7.8, 3.2]]); c.fillStyle = '#fff'; c.fill(); c.lineJoin = 'round'; line(c, 0.9);
  c.beginPath(); c.moveTo(-10.6, -0.6); c.lineTo(10.6, -0.6); line(c, 1.5, look ? look.dark : '#1f43d6');
  if (look) { badge(c, look, 0, 1.55, 13, 2.7, FONT, look.dark); return; }
  dot(c, -2.4, 1.5, 0.8, '#e23b55'); dot(c, 0, 1.3, 1, '#e23b55'); dot(c, 2.4, 1.5, 0.8, '#e23b55'); dot(c, 0, 1.3, 0.35, '#ffd84a');
}

// The brand's banner, hung behind the drops.
function sign(c, look) {
  c.beginPath(); c.moveTo(24, 34); c.lineTo(28, 42); c.moveTo(76, 34); c.lineTo(72, 42); line(c, 0.8);
  c.beginPath(); c.roundRect(14, 42, 72, 28, 4); c.fillStyle = look.main; c.fill(); line(c, 1.1);
  badge(c, look, 50, 56, 60, 19, FONT, look.on);
}

// A pasar malam at closing time, drawn once and kept. Quiet in the middle, because that's where things fall.
const kept = new Map();
function street(c, box, who, a, b, s) {
  const w = Math.ceil(box.w), h = Math.ceil(box.h), k = c.getTransform?.().a || 1, key = [w, h, s.toFixed(2), a, b, k].join(); let el = kept.get(key);
  if (!el) {
    if (kept.size > 14) kept.delete(kept.keys().next().value); el = document.createElement('canvas'); el.width = Math.ceil(w * k); el.height = Math.ceil(h * k); kept.set(key, el); const g = el.getContext('2d'); g.scale(k, k);
    const far = mix(a, INK, 0.13), near = mix(a, INK, 0.24), pale = mix(b, '#ffffff', 0.45), n = 9; for (let i = 0; i < n; i++) { g.fillStyle = mix(mix(a, '#ffffff', 0.05), pale, i / (n - 1)); g.fillRect(0, (i * h) / n, w, h / n + 1); }
    g.translate((w - W * s) / 2, h - H * s); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; const L = -(w / s - W) / 2 - 2, R = W - L, G = H - 24, top = -(h / s - H);
    g.fillStyle = mix(pale, '#ffffff', 0.6); g.beginPath(); g.arc(66, G - 47, 21, 0, 7); g.fill(); g.fillStyle = mix(pale, '#ffffff', 0.3); g.fillRect(44, G - 41, 44, 2.4); g.fillRect(44, G - 35, 44, 3.6);
    // flats and shophouses, then two palms
    const blocks = [[-62, 26, 44], [-34, 18, 62], [-13, 22, 38], [11, 15, 56], [28, 25, 32], [55, 17, 41], [74, 22, 60], [98, 20, 36], [120, 24, 52], [146, 20, 40]]; for (const [x, bw, bh] of blocks) { if (x > R || x + bw < L) continue; g.fillStyle = far; g.fillRect(x, G - bh, bw, bh); if (bh > 50) g.fillRect(x + bw * 0.3, G - bh - 4, bw * 0.4, 5); g.fillStyle = mix(far, '#ffffff', 0.32); for (let y = G - bh + 5; y < G - 12; y += 8) for (let q = x + 3; q < x + bw - 4; q += 6) if ((q * 7 + y * 3) % 5 > 1.2) g.fillRect(q, y, 2.8, 4); }
    for (const [x, y0, lean] of [[4, 47, 3], [95, 39, -3], [-40, 42, 2], [139, 45, -2]]) { if (x < L - 12 || x > R + 12) continue; g.strokeStyle = near; g.lineWidth = 2; g.beginPath(); g.moveTo(x, G); g.quadraticCurveTo(x, G - y0 / 2, x + lean, G - y0); g.stroke(); g.fillStyle = near; for (let i = 0; i < 7; i++) { const t = -Math.PI + (i / 6) * Math.PI + 0.05, r = 12; g.beginPath(); g.moveTo(x + lean, G - y0); g.quadraticCurveTo(x + lean + Math.cos(t) * r * 0.7, G - y0 + Math.sin(t) * r * 0.75 - 3, x + lean + Math.cos(t) * r, G - y0 + Math.sin(t) * r * 0.45 + 4); g.quadraticCurveTo(x + lean + Math.cos(t) * r * 0.5, G - y0 + Math.sin(t) * r * 0.4, x + lean, G - y0); g.fill(); } }
    // stalls with striped roofs, a warm bulb each
    for (let x = Math.floor(L / 33) * 33 + 1; x < R; x += 33) { const bw = 29, y = G - 21; g.fillStyle = mix(near, INK, 0.2); g.fillRect(x + 2, y + 5, 1.2, 18); g.fillRect(x + bw - 3.2, y + 5, 1.2, 18); g.fillStyle = mix(b, INK, 0.3); g.fillRect(x + 1.5, y + 14.5, bw - 3, 9); g.fillStyle = mix(b, '#ffffff', 0.25); g.fillRect(x + 0.5, y + 13, bw - 1, 2.2); for (let i = 0; i < 5; i++) { g.fillStyle = [a, '#ffffff'][i % 2] === '#ffffff' ? mix(b, '#ffffff', 0.7) : mix(a, INK, 0.1); const q = x + (i * bw) / 5, qw = bw / 5; g.beginPath(); g.moveTo(q + (2.4 - i) * 0.55, y); g.lineTo(q + qw + (1.6 - i) * 0.55, y); g.lineTo(q + qw, y + 5.5); g.arc(q + qw / 2, y + 5.5, qw / 2, 0, Math.PI); g.closePath(); g.fill(); } const gl = g.createRadialGradient(x + bw / 2, y + 10, 0, x + bw / 2, y + 10, 8); gl.addColorStop(0, 'rgba(255,236,160,.95)'); gl.addColorStop(0.22, 'rgba(255,226,130,.5)'); gl.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gl; g.fillRect(x + bw / 2 - 8, y + 2, 16, 16); }
    // the road
    g.fillStyle = mix(b, INK, 0.16); g.fillRect(L, G + 2, R - L, 26); g.fillStyle = mix(b, INK, 0.28); g.fillRect(L, G + 2, R - L, 1.3); g.fillStyle = mix(b, '#ffffff', 0.35); for (let x = Math.floor(L / 22) * 22; x < R; x += 22) { g.beginPath(); g.moveTo(x + 3, H - 5); g.lineTo(x + 13, H - 5); g.lineTo(x + 11, H - 2.6); g.lineTo(x, H - 2.6); g.fill(); }
    // flags on a string
    const y1 = Math.max(top + 10, G - 104); for (const [d, drop] of [[0, 9], [9, 12]]) { g.strokeStyle = near; g.lineWidth = 0.5; g.beginPath(); for (let x = L; x <= R; x += 3) { const y = y1 + d + drop * Math.sin(((x - L) / (R - L)) * Math.PI); g.lineTo(x, y); } g.stroke(); for (let x = L + 4 + d * 0.5, i = 0; x < R; x += 9, i++) { const y = y1 + d + drop * Math.sin(((x - L) / (R - L)) * Math.PI); g.fillStyle = [mix(a, INK, 0.2), '#ffffff', mix(a, '#ffffff', 0.35)][i % 3]; g.beginPath(); g.moveTo(x - 2.6, y); g.lineTo(x + 2.6, y); g.lineTo(x, y + 5.4); g.fill(); } }
  }
  c.drawImage(el, box.x, box.y, w, h);
}

// box is the part of the canvas this side owns, in pixels.
export function scene(c, box, who, world, t, pops, look) {
  c.save();
  c.beginPath(); c.rect(box.x, box.y, box.w, box.h); c.clip();
  const s = box.s, [a, b] = look ? (who === 'you' || box.alone ? [look.a, look.b] : ['#d3d5dc', '#e6e7ec']) : SIDES[who];
  street(c, box, who, a, b, s);
  c.translate(box.x + (box.w - W * s) / 2, box.y + box.h - H * s);
  c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  if (look && (who === 'you' || box.alone)) sign(c, look);
  c.save(); c.translate(world.x, TRAY_Y); (who === 'you' ? cat : robot)(c, world.stun > 0); tray(c, look); c.restore();
  for (const i of world.items) { c.save(); c.translate(i.x, i.y); if (i.kind !== 'mercun') c.rotate(Math.sin(i.y / 9 + i.x) * 0.16); things[i.kind](c, t); c.restore(); }
  c.textAlign = 'center'; c.font = `7px ${FONT}`; c.textBaseline = 'alphabetic';
  for (const p of pops) { c.globalAlpha = Math.max(0, 1 - p.age / 0.8); c.fillStyle = INK; c.fillText(p.text, p.x, TRAY_Y - 6 - p.age * 16); }
  c.restore();
}
