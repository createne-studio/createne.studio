// Small tools every game shares: numbers, drawing, brand colours and sound.
export { random } from './tangkap/sim.js';
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => 1 - (1 - k) ** 3;

/* drawing --------------------------------------------------------------- */
export const path = (c, points, close = true) => { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
export const fill = (c, color) => { c.fillStyle = color; c.fill(); };
export const line = (c, width, color) => { c.lineWidth = width; c.strokeStyle = color; c.stroke(); };
export const dot = (c, x, y, r, color, edge = 0, ink) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (color) fill(c, color); if (edge) line(c, edge, ink); };
export const oval = (c, x, y, rx, ry, color, edge = 0, ink) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (color) fill(c, color); if (edge) line(c, edge, ink); };
export const box = (c, x, y, w, h, r, color, edge = 0, ink) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (color) fill(c, color); if (edge) line(c, edge, ink); };

// Draw something once, then stamp it. Saves a lot of work when a scene has thirty of the same thing.
const stamps = new Map();
export function stamp(c, key, half, draw) {
  const m = c.getTransform(), scale = Math.max(1, Math.ceil(Math.hypot(m.a, m.b) * 2) / 2), id = `${key}@${scale}`;
  let pic = stamps.get(id);
  if (!pic) {
    if (stamps.size > 240) stamps.clear();
    pic = document.createElement('canvas'); pic.width = pic.height = Math.ceil(half * 2 * scale);
    const k = pic.getContext('2d'); k.scale(scale, scale); k.translate(half, half); k.lineJoin = k.lineCap = 'round'; draw(k); stamps.set(id, pic);
  }
  c.drawImage(pic, -half, -half, half * 2, half * 2);
}

/* brand ------------------------------------------------------------------ */
const parts = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (p) => `#${p.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, k) => { const x = parts(a), y = parts(b); return hex(x.map((v, i) => lerp(v, y[i], k))); };
export const bright = (color) => { const [r, g, b] = parts(color).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// Black or white, whichever is easier to read on this colour.
export const onTop = (color) => (bright(color) > 0.2 ? '#111111' : '#ffffff');
// The same for small words, where "looks fine to me" isn't enough: whichever of pure black and white has more contrast.
export const onTopSmall = (color) => (bright(color) > 0.179 ? '#000000' : '#ffffff');

// Turn "name, colour, logo" into every shade a game needs. A game with no brand gets null and uses its own colours.
export function makeLook({ name = '', color = '#baf300', logo = null }) {
  const lum = bright(color);
  return {
    name: name.trim(), main: color, on: onTop(color), logo,
    // Very pale or very dark colours still need two stripes you can tell apart, and drops you can see on them.
    a: lum < 0.12 ? mix(color, '#ffffff', 0.42) : lum > 0.7 ? mix(color, '#000000', 0.12) : mix(color, '#ffffff', 0.18),
    b: lum < 0.12 ? mix(color, '#ffffff', 0.58) : lum > 0.7 ? mix(color, '#ffffff', 0.35) : mix(color, '#ffffff', 0.45),
    dark: mix(color, '#000000', lum < 0.12 ? 0.1 : 0.45),
  };
}

const LID = typeof Path2D === 'undefined' ? null : new Path2D('M406 42H207L77 126 28 216 155 162 205 111H348z');
const BASE = typeof Path2D === 'undefined' ? null : new Path2D('M362 186H259L206 219H141L156 186 66 229 23 281H261z');
export function mark(c, x, y, w, ink = '#000', lid = '#baf300') { // the createne C, centred
  c.save(); c.translate(x, y); c.scale(w / 420, w / 420); c.translate(-215, -160); c.lineJoin = 'round';
  c.fillStyle = ink; c.fill(BASE); c.fillStyle = lid; c.fill(LID); c.lineWidth = 13; c.strokeStyle = ink; c.stroke(LID); c.restore();
}
export function words(c, text, x, y, room, size, font, color) { // shrinks to fit
  c.font = `${size}px ${font}`; const wide = c.measureText(text).width;
  if (wide > room) c.font = `${(size * room) / wide}px ${font}`;
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y);
}
// Whatever the brand gave us, in this order: logo, name, our own mark.
export function badge(c, look, x, y, w, h, font, ink) {
  if (look?.logo) {
    if (look.logo.plate) { const q = h * 0.14; box(c, x - w / 2 - q, y - h / 2 - q, w + q * 2, h + q * 2, h * 0.16, look.logo.plate); }
    const k = Math.min(w / look.logo.width, h / look.logo.height), lw = look.logo.width * k, lh = look.logo.height * k; c.drawImage(look.logo, x - lw / 2, y - lh / 2, lw, lh);
  }
  else if (look?.name) words(c, look.name, x, y, w, h * 0.72, font, ink);
  else mark(c, x, y, Math.min(w * 0.8, h * 1.3), ink);
}

/* sound: made in the browser, off until someone presses play -------------- */
let audio, loud = true;
export const wakeSound = () => { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); };
export const setLoud = (v) => { loud = v; };
export function beep(from, to, long, type = 'square', gain = 0.05) {
  if (!audio || !loud) return;
  const o = audio.createOscillator(), g = audio.createGain(), now = audio.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, now); o.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + long);
  g.gain.setValueAtTime(gain, now); g.gain.exponentialRampToValueAtTime(0.0004, now + long);
  o.connect(g).connect(audio.destination); o.start(now); o.stop(now + long);
}
