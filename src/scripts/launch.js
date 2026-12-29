// /tub/: scroll moves the tub from pose to pose. If 3D can't start, the flat tub stands in and the page still reads top to bottom.
import { calm } from './run.js';
import { flavours, label, tub as flatTub } from './tub.js';
import { beep, wakeSound, setLoud, clamp, lerp } from '../games/kit.js';

const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const page = $('.launch'), acts = $$('.act', page), stage = $('.stage'), born = performance.now();
// u = how tall the thing being shown is, so it can be fitted into whatever room the words leave
const rest = { u: 2.5, up: 0.2, far: 7.4, look: 0.98, yaw: -0.3, lift: 0, slide: 0, tip: 0, screw: 0, part: 0, sx: 0, sy: 0.06, sz: 0.1, sr: 0.5, st: 0 };
const POSES = {
  hero: {}, lid: { up: 0.3, far: 9.6, look: 1.62, u: 3.7, lift: 1.05, tip: 0.3, slide: 0.12, screw: -3.4, yaw: 0.1 },
  inside: { up: 1.02, far: 7.6, look: 1.05, u: 3.1, lift: 1.7, slide: 3.4, tip: 1.2, screw: -5, yaw: 0.2 },
  scoop: { up: 0.3, far: 8.8, look: 1.5, u: 3.5, lift: 1.7, slide: 4.4, tip: 1.2, screw: -5, sy: 2.45, sx: 0, sr: 5.6, st: 0.45, yaw: 0.2 },
  parts: { up: 0.16, far: 14.2, look: 2.55, u: 6, lift: 3.62, part: 1, sy: 4.52, sr: 6.6, screw: -6.28, yaw: -0.05 },
  flavours: { up: 0.16, far: 7.2, screw: -6.28, sr: 6.8, yaw: 0 }, facts: { up: 0.1, far: 6.3, look: 0.98, screw: -6.28, sr: 6.8, yaw: -2.0 },
  shake: { up: 0.24, far: 7.8, screw: -6.28, sr: 6.8, yaw: -0.3 }, end: { up: 0.2, far: 7.2, screw: -6.28, sr: 6.8, yaw: 0 },
};
let flavour = 0, name = '', three = null, flat = null, extra = 0, spin = 0, jolt = 0, shaken = 0, fps = 60, needs = true;

function dress() {
  const f = flavours[flavour]; document.documentElement.style.setProperty('--page', f.color); document.dispatchEvent(new Event('plugged')); $('meta[name=theme-color]').content = f.color;
  $('#taste').textContent = $(`[name=flavour][value="${flavour}"]`).dataset.says;
  if (three) three.paint(label({ ...f, brand: name }, Math.min(2, 1 + three.sharp * 0.5)), f.color);
  if (flat) { flat.pick(flavour); if (name) flat.dress({ main: f.color, name }); }
  needs = true;
}

// Things to press ------------------------------------------------------------
$('#buy').addEventListener('click', (e) => { e.currentTarget.textContent = "you can't"; $('#sold').textContent = "there's no createne to buy. there never was. keep scrolling."; });
$$('[name=flavour]').forEach((r) => r.addEventListener('change', () => { flavour = +r.value; if (!calm) spin = 13; dress(); }));
$('#yours').addEventListener('input', (e) => { name = e.target.value.trim(); dress(); if (!name) flat?.dress(null); });
$('#shake').addEventListener('click', () => {
  wakeSound(); setLoud(true); jolt = 1; shaken++; navigator.vibrate?.([40, 30, 40, 30, 60]);
  for (let i = 0; i < 7; i++) setTimeout(() => beep(900 - Math.random() * 500, 160, 0.05, 'triangle', 0.12 * (1 - i / 9)), i * 85 + Math.random() * 30);
  $('#shaken').textContent = ['shaken once. that was the scoop.', 'shaken twice. still the scoop.', 'shaken three times. nothing has formed.'][shaken - 1] ?? `shaken ${shaken} times. it's empty. we said.`;
});
const clock = () => { const s = Math.round((performance.now() - born) / 1000), m = Math.floor(s / 60); $('#spent').textContent = m ? `${m} min ${s % 60} s` : `${s} seconds`; };
clock(); setInterval(clock, 1000);

// Drag to turn, scroll still works -------------------------------------------
stage.addEventListener('pointerdown', (e) => {
  let from = e.clientX; stage.setPointerCapture(e.pointerId); spin = 0;
  const move = (m) => { const d = (m.clientX - from) / Math.min(420, innerWidth) * 3.4; extra += d; spin = clamp(d * 60, -14, 14); from = m.clientX; needs = true; };
  const drop = () => { stage.removeEventListener('pointermove', move); stage.removeEventListener('lostpointercapture', drop); };
  stage.addEventListener('pointermove', move); stage.addEventListener('lostpointercapture', drop);
});
stage.addEventListener('keydown', (e) => { const d = { ArrowLeft: -0.3, ArrowRight: 0.3 }[e.key]; if (d) { e.preventDefault(); extra += d; needs = true; } });

// Where are we? 0 = first act in the middle of the screen, 1 = second ...
function place() {
  const mid = innerHeight / 2;
  for (let i = 0; i < acts.length; i++) {
    const r = acts[i].getBoundingClientRect(), c = r.top + r.height / 2;
    if (c >= mid || i === acts.length - 1) { if (!i || c < mid) return i; const p = acts[i - 1].getBoundingClientRect(), pc = p.top + p.height / 2; return i - 1 + (mid - pc) / (c - pc); }
  }
}
const poses = acts.map((a) => ({ ...rest, x: 0, y: 0, ...POSES[a.dataset.pose] })), notes = $$('[data-part]');

// Wide screens: tub on the right. Phones: tub in the space above the words, however many words there are.
function arrange() {
  const w = stage.clientWidth, h = stage.clientHeight, wide = innerWidth > 860;
  acts.forEach((a, i) => {
    const pose = a.dataset.pose, own = { ...rest, ...POSES[pose] }, p = poses[i], room = [...a.children].find((c) => c.offsetParent !== null && c.tagName !== 'UL')?.offsetTop ?? h, parts = pose === 'parts';
    p.x = wide ? (parts ? -0.04 : 0.22) : parts ? -0.24 : 0; p.y = wide ? 0.02 : (room * 0.5 - 2) / h - 0.5;
    p.far = wide ? Math.max(own.far, own.far * 1.25 / (w / h)) : Math.max(own.u * h / (0.4617 * room * 0.86), 2.5 * h / (0.4617 * w * 0.9));
  });
  needs = true;
}

async function start() {
  const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: false });
  if (!probe || new URLSearchParams(location.search).has('flat')) throw new Error('no 3d here');
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  const { makeTub } = await import('./tub3d.js');
  await document.fonts?.load('800 100px "Gabarito Variable"').catch(() => {}); // a missing font is no reason to give up
  three = makeTub(stage); dress(); page.classList.add('is3d'); arrange(); const seen = new ResizeObserver(arrange); [stage, ...$$('.act > *', page)].forEach((el) => seen.observe(el));
  let gone; stage.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gone = setTimeout(stand, 4000); }); stage.addEventListener('webglcontextrestored', () => { clearTimeout(gone); dress(); });
  let now = { ...poses[Math.round(place())] }, last = performance.now(), t = 0, slow = 0, drawn = 0, on = true, thrifty = calm;
  addEventListener('scroll', () => { needs = true; }, { passive: true }); addEventListener('resize', () => { needs = true; });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; needs = true; if (on) last = performance.now(); }).observe(page);
  const frame = (time) => {
    if (!three) return; requestAnimationFrame(frame);
    const gap = time - last, dt = Math.min(0.05, gap / 1000); last = time; if (!on) return;
    fps = lerp(fps, 1000 / Math.max(1, gap), 0.05); slow = gap > 26 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 24) { if (three.sharp > 1) three.sharp = Math.max(1, three.sharp - 0.5); else thrifty = true; slow = 0; } // struggling phone: draw fewer dots, then stop idling and draw only when something moves
    const at = place(), i = Math.floor(at), k = clamp((at - i - 0.18) / 0.64, 0, 1), e = k * k * (3 - 2 * k), a = poses[i], b = poses[Math.min(poses.length - 1, i + 1)], near = calm ? 1 : 1 - Math.exp(-dt * 9);
    let still = true;
    for (const key in a) { const to = lerp(a[key], b[key], e), next = lerp(now[key], to, near); if (Math.abs(next - now[key]) > 0.0004) still = false; now[key] = next; }
    if (!calm) { spin *= Math.exp(-dt * 2.2); extra += spin * dt; if (Math.abs(spin) < 0.25) { const whole = Math.round(extra / (Math.PI * 2)) * Math.PI * 2; extra = lerp(extra, whole, 1 - Math.exp(-dt * 1.3)); } t += dt; }
    jolt = Math.max(0, jolt - dt * 1.5); if (Math.abs(spin) > 0.01 || jolt) still = false;
    acts.forEach((el, n) => { const far = Math.abs(at - n); el.style.opacity = clamp(1.9 - far * 3.4, 0, 1); el.inert = far > 0.7; });
    const float = thrifty ? 0 : Math.sin(t * 0.7) * 0.16, bare = acts[Math.round(at)].dataset.pose === 'parts';
    if (thrifty && still && !needs) return; needs = false;
    drawn = time; three.draw({ ...now, yaw: now.yaw + extra + float }, calm ? 0 : jolt * jolt, t);
    if (bare) for (const n of notes) { const p = three.where(n.dataset.part), box = n.parentElement.getBoundingClientRect(); n.style.setProperty('--x', `${Math.min(p.x, innerWidth * 0.62)}px`); n.style.transform = `translateY(${p.y + stage.getBoundingClientRect().top - box.top}px)`; }
  };
  requestAnimationFrame(frame);
  setInterval(() => { $('#tris').textContent = three?.renderer.info.render.triangles.toLocaleString('en') ?? '0'; $('#fps').textContent = performance.now() - drawn > 600 ? 'resting until you move' : `${Math.round(Math.min(120, fps))} pictures a second`; }, 700);
}
function stand() { // the flat tub steps in
  three = null; page.classList.remove('is3d'); page.classList.add('isflat'); acts.forEach((a) => { a.style.opacity = ''; a.inert = false; });
  const el = stage.cloneNode(); stage.replaceWith(el); flat = flatTub(el); dress(); $('#tris').textContent = 'none. this is the flat one'; $('#fps').textContent = 'steady';
}
dress(); start().catch((why) => { console.warn('3d is off:', why.message); stand(); });
