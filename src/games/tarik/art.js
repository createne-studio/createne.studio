// Tarik, drawn by hand. The world is 100 wide and as tall as the screen.
import { climb } from './rules.js';
import { TAU, clamp, lerp, mix, path, fill, line, dot, oval, box, badge, words, random, ease } from '../kit.js';

const INK = '#2a1206', SKIN = '#b06a35', TEA = '#d07a24', FROTH = '#ffe7c0', FONT = '"Shrikhand", serif', K = 70;
const SKY = [[0, '#ffc21a'], [1.3, '#ffa526'], [2.3, '#f56b36'], [3.2, '#c23f63'], [4.2, '#6b3189'], [5.4, '#2f2c7e'], [6.8, '#141b4d'], [8.2, '#060917']];
const sky = (u) => { let i = SKY.findIndex(([v]) => v > u); if (i < 0) return SKY.at(-1)[1]; if (i === 0) return SKY[0][1]; const [a, x] = SKY[i - 1], [b, y] = SKY[i]; return mix(x, y, (u - a) / (b - a)); };
const r = random(5), stars = Array.from({ length: 90 }, () => [r() * 300 - 100, 4.9 + r() * 5, 0.3 + r() * 0.7]);

/* things you pass on the way up: [metres, x, drawing] ---------------------- */
const block = (c, w, color, windows) => { box(c, -w / 2, 0, w, 420, 0, color, 1, INK); for (let y = 6; y < 200; y += 13) for (let x = -w / 2 + 5; x < w / 2 - 6; x += 9) box(c, x, y, 5, 7, 0.5, windows((x * 7 + y * 3) | 0), 0.5, INK); };
const cloud = (c) => { c.beginPath(); c.arc(-9, 0, 6, 0, TAU); c.arc(0, -4, 9, 0, TAU); c.arc(10, 0, 7, 0, TAU); c.rect(-11, -1, 23, 7); line(c, 2, INK); fill(c, '#fff'); };
const SIGHTS = [
  [9, 10, (c) => { path(c, [[-2, 0], [2, 0], [5, 160], [-1, 160]]); fill(c, '#8a5a2b'); line(c, 1, INK); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.05 + 0.25); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(12, -9, 22, 2); c.quadraticCurveTo(11, -2, 0, 0); fill(c, '#3f8f3a'); line(c, 0.8, INK); c.restore(); } dot(c, 2, 4, 2.6, '#6b4320', 0.7, INK); dot(c, -3, 4, 2.6, '#6b4320', 0.7, INK); }],
  [17, 92, (c) => { block(c, 44, '#f4e3c3', (n) => (n % 3 ? '#7fb8c9' : '#ffd84a')); c.beginPath(); c.moveTo(-22, 24); c.lineTo(-50, 20); line(c, 1.2, INK); ['#e2483d', '#fff', '#3a6fd8'].forEach((k, i) => box(c, -47 + i * 8, 21 - i * -1, 6, 10, 0.5, k, 0.8, INK)); }],
  [38, 6, (c) => { block(c, 40, '#e88f7a', (n) => (n % 4 ? '#ffe9a8' : '#3d2a4a')); dot(c, 6, 9.5, 3, SKIN, 0.7, INK); c.beginPath(); c.arc(6, 8.2, 3.6, Math.PI, 0); fill(c, '#5a2a6b'); dot(c, 5, 9.6, 0.4, INK); dot(c, 7.4, 9.6, 0.4, INK); }],
  [85, 82, (c, t) => { const f = Math.sin(t * 14) * 5; c.beginPath(); c.moveTo(-1, 0); c.lineTo(-9, -4 - f); c.lineTo(4, -1); c.lineTo(-9, 1); fill(c, '#2b1a12'); oval(c, 1, 0, 6, 3, '#3a261a', 0.8, INK); path(c, [[6, -1], [10, 0.4], [6, 1.6]]); fill(c, '#ffc21a'); line(c, 0.5, INK); dot(c, 4, -0.8, 0.7, '#fff'); }],
  [150, 24, (c, t, look) => { c.translate(Math.sin(t * 0.5) * 6, 0); path(c, [[-19, -3], [-26, -9], [-25, 9], [-19, 3]]); fill(c, look ? look.dark : '#a82b21'); line(c, 1, INK); oval(c, 0, 0, 21, 9.5, look ? look.main : '#e8412f', 1.1, INK); box(c, -5, 9, 10, 4, 1.5, '#fff', 0.9, INK); badge(c, look?.name || look?.logo ? look : { name: 'minum dulu' }, 0, 0, 32, 9, FONT, look ? look.on : '#fff'); }],
  [300, 80, (c, t) => { path(c, [[0, -46], [2.4, 0], [6, 260], [-6, 260], [-2.4, 0]]); fill(c, '#cfd4e6'); line(c, 1, INK); oval(c, 0, 0, 11, 5, '#e9ecf7', 1, INK); box(c, -8, 3, 16, 5, 2, '#5d6bb0', 0.9, INK); if (t % 1.2 < 0.6) dot(c, 0, -47, 2.2, '#ff4538'); }],
  [520, 16, cloud], [700, 88, (c) => { c.scale(1.4, 1.4); cloud(c); }],
  [1000, 26, (c) => { path(c, [[-26, -9], [-17, -9], [-13, -2], [-22, -1]]); fill(c, '#e8412f'); line(c, 0.9, INK); box(c, -23, -4.5, 44, 9, 4.5, '#fff', 1.1, INK); path(c, [[-4, 1], [8, 1], [-6, 12], [-11, 12]]); fill(c, '#d5d9e8'); line(c, 0.9, INK); for (let i = 0; i < 6; i++) dot(c, -13 + i * 5, -0.8, 1.3, i === 3 ? SKIN : '#8fc3e8', 0.4, INK); }],
  [1700, 84, (c) => { c.scale(1.2, 1.2); cloud(c); }], [2400, 14, cloud],
  [4200, 82, (c) => { path(c, [[0, 0], [-60, 90], [60, 90]]); fill(c, '#7b86b8'); line(c, 1.1, INK); path(c, [[0, 0], [-15, 23], [-7, 19], [-1, 26], [6, 19], [15, 23]]); fill(c, '#fff'); line(c, 0.9, INK); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -11); line(c, 0.9, INK); path(c, [[0, -11], [9, -8.5], [0, -6]]); fill(c, '#ffc21a'); }],
  [16000, 20, (c, t) => { c.rotate(t * 0.3); box(c, -22, -4, 14, 8, 0.5, '#3b63d6', 0.9, INK); box(c, 8, -4, 14, 8, 0.5, '#3b63d6', 0.9, INK); box(c, -6, -5, 12, 10, 1.5, '#e9ecf7', 1, INK); dot(c, 0, 0, 2.4, '#ffc21a', 0.7, INK); }],
  [60000, 78, (c) => { dot(c, 0, 0, 22, '#f4eed8', 1.2, INK); dot(c, -7, -5, 4, '#ddd3b2'); dot(c, 6, 7, 5.5, '#ddd3b2'); dot(c, 8, -9, 2.6, '#ddd3b2'); }],
];

function stall(c, y, X0, X1, look, H) { // y is ground level
  box(c, X0 - 5, y - 12, X1 - X0 + 10, H, 0, '#8f2b1c', 1.2, INK);
  for (let x = Math.floor(X0 / 12) * 12; x < X1; x += 12) box(c, x + 1, y - 9, 10, 40, 0, x % 24 ? '#e8412f' : '#fff4d9', 0.8, INK);
  const top = y - climb(3.6) * K; // the roof, with a hole the jug has clearly been through before
  for (const x of [X0 + 8, X1 - 11]) box(c, x, top, 3, y - top - 12, 0, '#6b4320', 0.8, INK);
  for (const [a, b] of [[X0 - 5, 34], [66, X1 + 5]]) { c.beginPath(); c.moveTo(a, top); for (let x = a; x < b; x += 4) { c.lineTo(Math.min(b, x + 2), top - 3); c.lineTo(Math.min(b, x + 4), top); } c.lineTo(b, top + 5); c.lineTo(a, top + 5); c.closePath(); fill(c, '#aeb9c4'); line(c, 1, INK); }
  c.save(); c.translate(50, top + 20); c.beginPath(); c.moveTo(-26, -15); c.lineTo(-24, -7); c.moveTo(26, -15); c.lineTo(24, -7); line(c, 1, INK);
  box(c, -37, -8, 74, 20, 3, look ? look.main : '#e8412f', 1.2, INK); box(c, -34.5, -5.5, 69, 15, 2, null, 0.8, look ? look.on : '#ffc21a');
  badge(c, look?.name || look?.logo ? look : { name: 'teh tarik' }, 0, 2, 58, 13, FONT, look ? look.on : '#fff4d9'); c.restore();
}

function jug(c, x, y, tilt, look) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  c.beginPath(); c.arc(9, 0, 6, -1.4, 1.4); line(c, 3.6, INK); line(c, 1.8, '#c4cad6');
  path(c, [[-9.5, -9], [8.5, -9], [7, 9], [-7, 9]]); fill(c, '#dfe4ee'); line(c, 1.2, INK);
  path(c, [[-8.7, -2.5], [8, -2.5], [7.5, 4], [-7.8, 4]]); fill(c, look ? look.main : '#e8412f'); line(c, 0.7, INK);
  path(c, [[-9.5, -9], [-13, -10.5], [-9, -5]]); fill(c, '#dfe4ee'); line(c, 1.1, INK);
  c.restore();
}

function man(c, look, tx, miss, t) { // looking up, hoping
  box(c, -21, 13, 42, 40, 12, look ? look.main : '#fff', 1.1, INK);
  oval(c, 0, 0, 13, 14.5, SKIN, 1.1, INK); oval(c, -13, 1, 2.6, 3.6, SKIN, 0.9, INK); oval(c, 13, 1, 2.6, 3.6, SKIN, 0.9, INK);
  c.beginPath(); c.ellipse(0, -4, 13.4, 11, 0, Math.PI, 0); c.closePath(); fill(c, '#fff4d9'); line(c, 1, INK); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 5, -4); c.lineTo(i * 4, -13); line(c, 0.7, '#e8412f'); }
  if (miss > 0.4) { for (const e of [-5, 5]) { path(c, [[e - 2.4, -0.6], [e, 1.2], [e + 2.4, -0.6]], false); line(c, 1.1, INK); } }
  else for (const e of [-5, 5]) { oval(c, e, 0, 2.7, 3, '#fff', 0.8, INK); dot(c, e + clamp(tx * 0.8, -1.3, 1.3), -1.2, 1.25, INK); }
  c.beginPath(); c.moveTo(0, 5.4); c.quadraticCurveTo(-5, 3.4, -8.4, 7); c.quadraticCurveTo(-4, 8, 0, 6.8); c.quadraticCurveTo(4, 8, 8.4, 7); c.quadraticCurveTo(5, 3.4, 0, 5.4); fill(c, INK);
  oval(c, 0, 10, 2.4, miss > 0.4 ? 0.8 : 1.6 + Math.sin(t * 5) * 0.3, '#5a1f14', 0.6, INK);
}

function glass(c, full, froth, look) { // full: 0 to 1
  c.beginPath(); c.arc(9, 9, 5.5, -1.3, 1.5); line(c, 3.4, INK); line(c, 1.6, '#eaf6f8');
  path(c, [[-9, 0], [9, 0], [7.6, 20], [-7.6, 20]]); c.save(); c.clip(); c.fillStyle = 'rgba(234,246,248,.92)'; c.fillRect(-10, 0, 20, 21);
  const y = 20 - 17 * full; c.fillStyle = TEA; c.fillRect(-10, y, 20, 21); c.fillStyle = FROTH; c.fillRect(-10, y - froth, 20, froth); c.restore();
  if (look) { c.save(); c.globalAlpha = 0.96; box(c, -6.6, 6.5, 13.2, 8, 1.4, look.main, 0.6, INK); c.restore(); badge(c, look, 0, 10.6, 11.6, 6.4, FONT, look.on); }
  path(c, [[-9, 0], [9, 0], [7.6, 20], [-7.6, 20]]); line(c, 1.2, INK);
}

export function paint(c, { w, h, live }, g, look) {
  const s = Math.min(w / 100, h / (live ? 128 : 150)), H = h / s, side = (w / s - 100) / 2, X0 = -side, X1 = 100 + side, t = g.t;
  c.save(); c.scale(s, s); c.translate(side, 0); c.lineJoin = c.lineCap = 'round';
  const k = g.mode === 'land' ? climb(g.top) * g.drop ** 1.6 : climb(g.m), floor = H - 10, high = live ? 26 : 44;
  const jugAt = H - 79 - k * K, scroll = Math.max(0, high - jugAt), jy = jugAt + scroll, ground = floor + scroll;
  for (let y = 0; y < H; y += 12) { c.fillStyle = sky((ground - y - 6) / K); c.fillRect(X0, y, X1 - X0, 12.4); }
  for (const [x, u, size] of stars) { const y = ground - u * K; if (y > 0 && y < H && x > X0 && x < X1) dot(c, x, y, size, '#fff'); }
  for (const [m, x, draw] of [...SIGHTS].reverse()) { const y = ground - climb(m) * K; if (y > -30 && y < H + 260) { c.save(); c.translate(x < 50 ? x + X0 * 0.5 : x + side * 0.5, y); draw(c, t, look); c.restore(); } }
  if (ground - climb(6) * K < H) stall(c, ground, X0, X1, look, H);

  const cx = 50, cy = H - 36, R = 31, jx = 50 + Math.sin(t * 2.1) * Math.min(6, k), pouring = g.mode === 'pull';
  const armX = cx + 23, wob = (y) => Math.sin(y * 0.05 + t * 2) * Math.min(5, k * 1.2);
  c.beginPath(); c.moveTo(jx + 13, jy); for (let y = jy + 6; y < cy - 14; y += 6) { const q = (y - jy) / (cy - jy); c.lineTo(lerp(jx + 15, armX, q) + wob(y) * Math.sin(q * Math.PI), y); } c.lineTo(armX, cy - 12); line(c, 7.4, INK); line(c, 5, SKIN); // a very long arm

  const lx = cx + clamp(g.off, -3, 3) * 9, gy = cy - 15, thin = Math.max(1.5, 3.8 - k * 0.3);
  const stream = (from, to, x1, x2) => { c.beginPath(); for (let y = from; y <= to; y += 2.5) { const q = (y - from) / Math.max(1, to - from); c.lineTo(lerp(x1, x2, q ** 2) + Math.sin(y * 0.13 - t * 10) * Math.min(3.4, k * 0.5) * Math.sin(q * Math.PI), y); } line(c, thin + 1.8, INK); line(c, thin, TEA); };
  if (pouring) stream(jy + 8, cy - R + 1, jx - 9, lerp(jx - 9, lx, 0.8));
  jug(c, jx, jy, pouring ? -0.95 : lerp(0, -0.95, g.drop > 0.7 ? 1 : 0), look);
  dot(c, jx + 14, jy - 1, 4.4, SKIN, 1.1, INK);

  // the view from the bottom
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.save(); c.clip();
  c.fillStyle = look ? look.b : '#ffe08a'; c.fillRect(0, cy - R, 100, 70);
  for (let i = -5; i < 6; i++) { c.save(); c.translate(cx, cy + 20); c.rotate(i * 0.36 + 0.18); path(c, [[0, 0], [-5, -70], [5, -70]]); c.fillStyle = look ? look.a : '#ffc94a'; if (i % 2) c.fill(); c.restore(); }
  const gx = cx + g.glass * 9, over = Math.abs(g.off - g.glass) <= 1, into = over ? gy + 4 : gy + 14;
  c.save(); c.translate(cx, cy + 16); man(c, look, g.glass, g.miss, t); c.restore();
  if (pouring) stream(cy - R - 2, into, lerp(jx - 9, lx, 0.8), lx);
  c.beginPath(); c.moveTo(gx + 14, gy + 10); c.quadraticCurveTo(cx + 34, cy + 6, cx + 27, cy + 32); line(c, 8, INK); line(c, 5.6, SKIN);
  c.save(); c.translate(gx, gy); const last = g.cups.at(-1); glass(c, g.mode === 'pull' ? clamp(1 - g.tea * 0.9, 0.08, 1) * 0.9 : g.mode === 'land' || g.mode === 'done' ? (last?.got ? 0.85 : 0.1) : 0.06, g.mode === 'ready' ? 0 : Math.min(5, 1 + k * 0.7), look); for (let i = 0; i < 3; i++) box(c, 10.5, 5 + i * 3.3, 7, 3.2, 1.6, SKIN, 0.8, INK); c.restore();
  
  if (pouring && !over) for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 9, q = (t * 3 + i * 0.37) % 1; dot(c, lx + Math.cos(a) * q * 13, into - Math.abs(Math.sin(a)) * 12 * q * (2 - q * 1.4) + q * 9, 1.5 * (1 - q) + 0.5, TEA, 0.5, INK); }
  c.restore();
  c.beginPath(); c.arc(cx, cy, R, 0, TAU); line(c, 5.4, INK); c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * (pouring ? Math.max(0, g.tea) : 1)); line(c, 2.8, pouring && g.tea < 0.3 && t % 0.3 < 0.15 ? '#ff3b30' : pouring ? TEA : '#fff4d9'); c.restore();

  if (!live) {
    const tell = (text, x, y, size, room = 60) => { c.font = `${size}px ${FONT}`; const wide = c.measureText(text).width, z = Math.min(1, room / wide); c.save(); c.translate(x, y); c.scale(z, z); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 2.6; c.strokeStyle = INK; c.strokeText(text, 0, 0); c.fillStyle = '#fff4d9'; c.fillText(text, 0, 0); c.restore(); };
    if (pouring) tell(`${g.m < 10 ? g.m.toFixed(1) : Math.round(g.m).toLocaleString('en')} m`, 19, jy + 3, 12, 33);
    if (g.mode === 'ready' && !g.cups.length) { const q = 1 + Math.sin(t * 6) * 0.03; c.save(); c.translate(50, cy - R - 11); c.scale(q, q); tell('press and hold', 0, 0, 9, 84); c.restore(); }
    else if (g.mode === 'ready') tell(`glass ${g.cups.length + 1} of 3`, 50, cy - R - 11, 8, 70);
    if (pouring && !g.cups.length && g.held > 0.5 && g.held < 4) tell('slide to catch it', 50, cy - R - 8, 7.5, 84);
    if (g.mode === 'land') { const last = g.cups.at(-1), q = ease(clamp((1 - g.drop) * 4, 0, 1)); c.save(); c.translate(50, H * 0.36); c.scale(q, q); tell(last.note, 0, -8, 13, 86); tell(last.got ? `+${last.got.toLocaleString('en')} m` : 'nothing', 0, 7, 16, 86); c.restore(); }
  }
  c.restore();
}
