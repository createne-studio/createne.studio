// Everything on screen, drawn by hand in the game's own units (the world is 100 wide).
import { W, H, TRAY_Y } from './sim.js';
import { badge } from '../kit.js';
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

// box is the part of the canvas this side owns, in pixels.
export function scene(c, box, who, world, t, pops, look) {
  c.save();
  c.beginPath(); c.rect(box.x, box.y, box.w, box.h); c.clip();
  const s = box.s, [a, b] = look ? (who === 'you' || box.alone ? [look.a, look.b] : ['#d3d5dc', '#e6e7ec']) : SIDES[who], band = 13 * s;
  for (let i = 0, y = box.y + box.h; y > box.y; y -= band, i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(box.x, y - band, box.w, band + 1); }
  c.translate(box.x + (box.w - W * s) / 2, box.y + box.h - H * s);
  c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  if (look && (who === 'you' || box.alone)) sign(c, look);
  c.save(); c.translate(world.x, TRAY_Y); (who === 'you' ? cat : robot)(c, world.stun > 0); tray(c, look); c.restore();
  for (const i of world.items) { c.save(); c.translate(i.x, i.y); if (i.kind !== 'mercun') c.rotate(Math.sin(i.y / 9 + i.x) * 0.16); things[i.kind](c, t); c.restore(); }
  c.textAlign = 'center'; c.font = `7px ${FONT}`; c.textBaseline = 'alphabetic';
  for (const p of pops) { c.globalAlpha = Math.max(0, 1 - p.age / 0.8); c.fillStyle = INK; c.fillText(p.text, p.x, TRAY_Y - 6 - p.age * 16); }
  c.restore();
}
