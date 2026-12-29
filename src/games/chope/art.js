// Chope, seen from the ceiling fan.
import { HAND } from './rules.js';
import { TAU, clamp, mix, fill, line, dot, oval, box, badge, words, stamp } from '../kit.js';

const INK = '#12302c', FONT = '"Bowlby One", sans-serif';
export const WORLD = 160;
const HAIR = ['#2a2a33', '#5b3a29', '#8c8c96', '#3b2350', '#1d1d24', '#a0522d'], TOP = ['#ffb300', '#3d6be0', '#ef5da8', '#7a4fd0', '#1aa37a', '#ff7a45'], SKIN = ['#e2a878', '#b97843', '#f0c49a', '#8f5a33', '#d79a68', '#a86c3c'];

const at = (c, x, y, key, half, draw) => { c.save(); c.translate(x, y); stamp(c, key, half, draw); c.restore(); };
const stool = (c, x, y) => { dot(c, x, y, 3.7, '#ffc928', 0.9, INK); dot(c, x, y, 1.7, null, 0.5, '#c98f00'); };
const bowl = (c, x, y, full) => at(c, x, y, full ? 'full' : 'empty', 4, (c) => { dot(c, 0, 0, 2.9, '#fff', 0.7, INK); if (full) { dot(c, 0, 0, 2, '#f0a43a'); c.beginPath(); c.arc(-0.4, 0, 1, 0, 4); line(c, 0.5, '#fff3c4'); } else dot(c, 0, 0, 1.9, '#e3e9ec'); });
function person(c, x, y, i, turn = 0) { c.save(); c.translate(x, y); c.rotate(turn); stamp(c, `p${i % 6}`, 7, (c) => { oval(c, 0, 0, 5.6, 3.5, TOP[i % 6], 0.9, INK); dot(c, 0, 0.3, 3.2, HAIR[(i * 5 + 1) % 6], 0.8, INK); }); c.restore(); }

export function packet(c, look, size = 1) { // the star of the show
  c.save(); c.scale(size, size);
  box(c, -6.4, -4.1, 12.8, 8.2, 1.3, '#fff', 0.9, INK);
  c.save(); c.beginPath(); c.roundRect(-6.4, -4.1, 12.8, 8.2, 1.3); c.clip(); c.fillStyle = look ? look.main : '#2f6bff'; c.fillRect(-6.4, -4.1, 12.8, 5.9); c.restore();
  badge(c, look?.name || look?.logo ? look : { name: 'tisu' }, 0, -1.1, 11, 4.6, FONT, look ? look.on : '#fff');
  box(c, -6.4, -4.1, 12.8, 8.2, 1.3, null, 0.9, INK);
  c.beginPath(); c.moveTo(-3.4, 2.9); c.lineTo(3.4, 2.9); line(c, 0.55, '#9fb3bd'); c.restore();
}

function auntie(c, a, t) {
  const bob = Math.sin(a.t * 13) * 0.7;
  c.save(); c.translate(a.x, a.y + (a.mood === 'cross' ? Math.sin(a.t * 50) * 0.5 : bob));
  oval(c, 0, 1, 7, 4.6, ['#d9367c', '#7a4fd0', '#0f9d8a', '#f0752b'][a.hair], 1, INK);
  c.beginPath(); for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU; c.moveTo(Math.cos(q) * 3 + 2.2, Math.sin(q) * 3); c.arc(Math.cos(q) * 3, Math.sin(q) * 3, 2.2, 0, TAU); } line(c, 1.7, INK); fill(c, ['#3b2350', '#2a2a33', '#7d7d88', '#5b3a29'][a.hair]); dot(c, 0, 0, 3.4, ['#3b2350', '#2a2a33', '#7d7d88', '#5b3a29'][a.hair]);
  const way = a.side ? -1 : 1; c.translate(way * 8, 1.5); box(c, -4.4, -4, 8.8, 8, 1, '#8a5a33', 0.9, INK); bowl(c, -0.6, -0.6, true); dot(c, 2.6, 2.2, 1.2, '#fff', 0.5, INK);
  c.restore();
}

// Tall phones have room to see the cooks at work.
function kitchen(c, i, t) {
  const x = i * 25, n = ((i % 6) + 6) % 6;
  box(c, x + 0.6, -60, 23.8, 61, 0, n % 2 ? '#dfe7ea' : '#eef3f4', 0.9, INK);
  box(c, x + 2.5, -14, 20, 12, 1, '#a9b8bf', 0.9, INK);
  const hot = Math.sin(t * 6 + i * 2); dot(c, x + 8, -8, 4.6 + hot * 0.2, '#2b3a40', 0.9, INK); dot(c, x + 8, -8, 2.8, ['#f0a43a', '#e2643a', '#ffe08a', '#b5632a', '#bfe8ff', '#f7f1dc'][n]);
  bowl(c, x + 18, -10.6, true); bowl(c, x + 17.6, -4.8, i % 2 === 0);
  c.save(); c.translate(x + 9 + Math.sin(t * 1.3 + i) * 3, -21); person(c, 0, 0, n + 2, 0); dot(c, 0, 0, 2.6, '#fff', 0.7, INK); c.beginPath(); c.moveTo(4, 2); c.lineTo(1 + hot, 9); line(c, 2.4, INK); line(c, 1.2, SKIN[n]); c.restore();
}

export function paint(c, { w, h, live }, g, look) {
  const s = Math.min(w / 100, h / (live ? 130 : WORLD)), side = (w / s - 100) / 2, X0 = -side, X1 = 100 + side, t = g.t;
  c.save(); c.scale(s, s); c.translate(side, h / s - WORLD + (live ? 22 : 0)); c.lineJoin = c.lineCap = 'round';
  const top = -(h / s - WORLD) - 24, a = look ? mix(look.main, '#ffffff', 0.72) : '#c4efdd', b = look ? mix(look.main, '#ffffff', 0.6) : '#aee4cd';
  c.fillStyle = a; c.fillRect(X0, top, X1 - X0, WORLD * 2);
  c.fillStyle = b; for (let y = Math.floor(top / 16) * 16, j = 0; y < WORLD + 30; y += 16, j++) for (let x = Math.floor(X0 / 16) * 16, i = Math.floor(X0 / 16); x < X1; x += 16, i++) if ((i + Math.floor(y / 16)) % 2) c.fillRect(x, y, 16, 16);

  // the stalls along the back
  c.fillStyle = INK; c.fillRect(X0, top, X1 - X0, 13 - top);
  if (top < -30) for (let i = Math.floor(X0 / 25); i * 25 < X1; i++) kitchen(c, i, t);
  const names = ['kopi', 'roti', 'mee', 'satay', 'ais', 'nasi'], paint2 = ['#ff5a3c', '#ffc928', '#2f6bff', '#ef5da8', '#1aa37a', '#ff9f1c'];
  for (let i = Math.floor(X0 / 25), n; i * 25 < X1; i++) { n = ((i % 6) + 6) % 6; box(c, i * 25 + 1.5, 2, 22, 9.5, 1.4, look ? (i % 2 ? look.main : '#fff') : paint2[n], 0.8, INK); const mine = look && i % 2; if (mine && (look.logo || look.name)) badge(c, look, i * 25 + 12.5, 6.8, 18, 6.6, FONT, look.on); else words(c, names[n], i * 25 + 12.5, 7, 18, 5, FONT, look ? INK : n === 1 || n === 5 ? INK : '#fff'); }

  for (const q of g.tables) {
    const open = q.state === 'free' || q.state === 'leaving', gone = q.state === 'leaving' ? clamp(q.t / 0.75, 0, 1) : 0;
    c.save(); c.translate(q.x, q.y);
    if (q.state === 'free') { const k = 1 + Math.sin(t * 9) * 0.05; c.save(); c.scale(k, k); dot(c, 0, 0, 16.4, 'rgba(255,255,255,.75)'); c.setLineDash([4, 3.1]); c.lineDashOffset = -t * 9; dot(c, 0, 0, 16.4, null, 1.5, INK); c.restore(); }
    stamp(c, `table${look ? look.main : ''}`, 18, (c) => {
      for (let i = 0; i < 4; i++) { const r = (i / 4) * TAU + 0.785; stool(c, Math.cos(r) * 13, Math.sin(r) * 13); }
      dot(c, 0, 0.9, 9.6, INK); dot(c, 0, 0, 9.6, look ? '#fff' : '#ff5a3c', 1.1, INK); dot(c, 0, 0, 7.6, null, 0.6, look ? look.main : '#ffa08c');
    });
    for (let i = 0; i < q.seats; i++) {
      const r = (i / 4) * TAU + 0.785;
      if (q.state === 'busy' || q.state === 'leaving') { bowl(c, Math.cos(r) * 5, Math.sin(r) * 5, q.state === 'busy'); const out = 13 + gone * gone * 30; c.globalAlpha = 1 - gone * gone; person(c, Math.cos(r) * out, Math.sin(r) * out, q.look + i, r + 1.57); c.globalAlpha = 1; }
    }
    if (q.state === 'yours') { c.save(); c.rotate(q.id * 0.7 - 1); packet(c, look, 1.12 + Math.max(0, 0.3 - q.t) * 1.6); c.restore(); if (q.t > 1.5) for (let i = 0; i < 3; i++) { const r = (i / 4) * TAU + 0.785, d = 13 + Math.max(0, 2 - q.t) * 40; person(c, Math.cos(r) * d, Math.sin(r) * d, i * 2 + q.id, r + 1.57); } }
    if (!live && open) words(c, `${q.worth}`, 0, 0.6, 9, q.state === 'free' ? 9 : 7, FONT, look ? look.dark : '#fff');
    c.restore();
  }
  for (const q of g.aunties) auntie(c, q, t);

  // your hand and the next packet
  if (!live || h / s > 118) { c.save(); c.translate(HAND.x, HAND.y + (g.ready > 0 ? 7 : 0)); c.save(); c.rotate(0.12); box(c, -7.5, 6, 21, 40, 9, SKIN[1], 1.1, INK); c.restore(); if (g.ready <= 0) packet(c, look, 1.65); box(c, -3, 3.2, 7, 14, 3.4, SKIN[1], 1, INK); c.restore(); }
  for (const p of g.packets) {
    const k = clamp(p.t / p.air, 0, 1), x = p.x0 + (p.x - p.x0) * k, y = p.y0 + (p.y - p.y0) * k, up = Math.sin(k * Math.PI);
    oval(c, x, y + 1, 6 - up * 2, 3.4 - up, 'rgba(18,48,44,.25)'); c.save(); c.translate(x, y - up * 15); c.rotate(k * 9 + p.id); packet(c, look, 1.1 + up * 0.7); c.restore();
  }
  if (g.aim != null) { const q = g.tables[g.aim]; dot(c, q.x, q.y, 19, null, 2, '#fff'); dot(c, q.x, q.y, 19, null, 1, INK); }
  for (const p of g.pops) {
    const k = p.age / 0.9, size = p.good ? 11 : 6.4; c.save(); c.translate(clamp(p.x, 18, 82), p.y - 6 - k * 11); c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; const z = Math.min(1, p.age * 9); c.scale(z, z);
    c.font = `${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 2; c.strokeStyle = p.good ? INK : '#fff'; c.strokeText(p.text, 0, 0); c.fillStyle = p.good ? (p.hot ? '#ffe14a' : '#fff') : p.theirs ? '#d9367c' : INK; c.fillText(p.text, 0, 0); c.restore();
  }
  c.restore();
}
