// A 3D tub of createne, drawn without a 3D library: the label is wrapped round a cylinder one thin slice at a time.
import { fit, run } from './run.js';
import { onTop } from '../games/kit.js';

const LID = new Path2D('M406 42H207L77 126 28 216 155 162 205 111H348z');
const BASE = new Path2D('M362 186H259L206 219H141L156 186 66 229 23 281H261z');
export const flavours = [
  { name: 'volt', color: '#baf300' },
  { name: 'lychee', color: '#ff9ccb' },
  { name: 'blue pea', color: '#7f9bff' },
  { name: 'teh tarik', color: '#e8955a' },
];

export function label({ name, color, brand = '', logo = null }, k = 1) {
  const el = document.createElement('canvas'); el.width = 1680 * k; el.height = 440 * k;
  const c = el.getContext('2d'), say = (t, x, y, size, weight = 700) => { c.font = `${weight} ${size}px "Gabarito Variable", sans-serif`; c.fillText(t, x, y); };
  c.scale(k, k); c.fillStyle = color; c.fillRect(0, 0, 1680, 440);
  c.fillStyle = '#000'; c.fillRect(0, 388, 1680, 52);
  c.textAlign = 'center';
  if (logo) { const z = Math.min(460 / logo.width, 230 / logo.height), lw = logo.width * z, lh = logo.height * z; if (logo.plate) { c.fillStyle = logo.plate; c.fillRect(840 - lw / 2 - 14, 40, lw + 28, lh + 28); } c.drawImage(logo, 840 - lw / 2, 54, lw, lh); }
  else if (brand) { c.fillStyle = onTop(color); c.font = '800 118px "Gabarito Variable", sans-serif'; const wide = c.measureText(brand).width, z = Math.min(1, 560 / wide); say(brand, 840, 230, 118 * z, 800); }
  else { c.save(); c.translate(755, 26); c.scale(0.4, 0.4); c.lineJoin = 'round'; c.fill(BASE); c.fillStyle = '#fff'; c.fill(LID); c.lineWidth = 16; c.stroke(LID); c.restore(); c.fillStyle = '#000'; say('createne', 840, 254, 118, 800); }
  c.fillStyle = '#000';
  if (brand || logo) { c.fillStyle = onTop(color); say('your product, on your page.', 840, 340, 31); } else { say('one scoop. make something cool.', 840, 306, 31); say(`${name} flavour`, 840, 352, 31); }
  c.fillStyle = '#fff'; c.fillRect(1240, 50, 300, 300); c.strokeStyle = '#000'; c.lineWidth = 5; c.strokeRect(1240, 50, 300, 300);
  c.fillStyle = '#000'; c.textAlign = 'left'; say('per scoop', 1262, 98, 38, 800);
  [['ideas', '5 g'], ['excuses', '0 g'], ['sleep', '0 g'], ['theme', 'none']].forEach(([a, b], i) => { const y = 152 + i * 50; c.fillRect(1262, y - 40, 256, 3); c.textAlign = 'left'; say(a, 1262, y, 31, 500); c.textAlign = 'right'; say(b, 1518, y, 31); });
  c.textAlign = 'center'; say('not a', 290, 150, 62, 800); say('real product.', 290, 212, 62, 800); say("please don't eat this website.", 290, 268, 29);
  return el;
}

function drum(c, x, y, r, tall, m) {
  c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r, y + tall); c.ellipse(x, y + tall, r, m, 0, Math.PI, 0, true); c.lineTo(x + r, y); c.ellipse(x, y, r, m, 0, 0, Math.PI); c.closePath();
}

export function tub(canvas) {
  let angle = -0.35, spin = 0.5, held = false, flavour = 0, wraps = flavours.map((f) => label(f));
  let own = null, tint = null;
  const paint = () => {
    const { c, w, h } = fit(canvas), wrap = own ?? wraps[flavour];
    const r = Math.min(w * 0.36, h * 0.29), tall = r * 1.68, m = r * 0.17, x = w / 2, y = h / 2 - tall / 2 + r * 0.12;
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.13)'; c.beginPath(); c.ellipse(x, y + tall + m * 1.05, r * 1.22, m * 1.1, 0, 0, 7); c.fill();
    for (let i = -r; i < r; i += 0.5) {
      const a = Math.asin(Math.min(1, Math.abs(i + 0.25) / r)) * Math.sign(i + 0.25), u = 0.5 + (a - angle) / 6.283185;
      c.drawImage(wrap, Math.min(1677, (u - Math.floor(u)) * 1680), 0, 2, 440, x + i, y + m * Math.cos(a), 1, tall);
    }
    const g = c.createLinearGradient(x - r, 0, x + r, 0);
    [[0, 'rgba(0,0,0,.5)'], [0.16, 'rgba(0,0,0,.14)'], [0.32, 'rgba(255,255,255,.28)'], [0.46, 'rgba(255,255,255,0)'], [0.78, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,.52)']].forEach(([p, v]) => g.addColorStop(p, v));
    drum(c, x, y, r, tall, m); c.fillStyle = g; c.fill();
    const R = r * 1.05, M = m * 1.05, top = y - r * 0.32, deep = r * 0.35;
    drum(c, x, top, R, deep, M); c.fillStyle = '#111'; c.fill();
    c.lineWidth = 1.2;
    for (let i = 0; i < 52; i++) { const a = (i / 52) * 6.283185 + angle, z = Math.cos(a); if (z < 0.05) continue; const px = x + R * Math.sin(a), py = top + M * z; c.strokeStyle = `rgba(255,255,255,${0.04 + z * 0.24})`; c.beginPath(); c.moveTo(px, py + 2); c.lineTo(px, py + deep - 2); c.stroke(); }
    c.fillStyle = '#2b2b2b'; c.beginPath(); c.ellipse(x, top, R, M, 0, 0, 7); c.fill();
    c.save(); c.translate(x, top); c.scale(1, M / R); c.rotate(-angle); c.scale(R / 330, R / 330); c.translate(-215, -160); c.fillStyle = tint ?? flavours[flavour].color; c.fill(LID); c.fill(BASE); c.restore();
  };
  run(canvas, (dt) => { if (held) return; angle += spin * dt; spin += (0.5 - spin) * dt * 1.2; }, paint);

  canvas.addEventListener('pointerdown', (e) => {
    let from = e.clientX, when = e.timeStamp;
    held = true; spin = 0; canvas.setPointerCapture(e.pointerId);
    const move = (m) => { const turn = (m.clientX - from) / (canvas.clientWidth * 0.3); angle += turn; spin = Math.max(-9, Math.min(9, turn / (Math.max(8, m.timeStamp - when) / 1000))); from = m.clientX; when = m.timeStamp; paint(); };
    const drop = () => { held = false; canvas.removeEventListener('pointermove', move); canvas.removeEventListener('lostpointercapture', drop); };
    canvas.addEventListener('pointermove', move); canvas.addEventListener('lostpointercapture', drop);
  });
  canvas.addEventListener('keydown', (e) => { const d = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key]; if (d) { e.preventDefault(); angle += d; paint(); } });
  document.fonts?.load('800 100px "Gabarito Variable"').then(() => { wraps = flavours.map((f) => label(f)); paint(); });
  return { dress(look) { if (look?.main !== tint) angle = -0.45; own = look ? label({ name: '', color: look.main, brand: look.name || 'your brand', logo: look.logo }) : null; tint = look?.main ?? null; paint(); }, get flavour() { return flavour; }, pick(i) { flavour = i % flavours.length; paint(); } };
}
