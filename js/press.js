// The hero: press the big C, its lid opens, it makes something, the thing joins the pile.
import { createPile } from './pile.js';
import { things, draw } from './things.js';

const hero = document.querySelector('.hero');
const layer = hero.querySelector('.things');
const button = hero.querySelector('.press');
const lid = button.querySelector('.jaw');
const base = button.querySelector('.base');
const says = hero.querySelector('.says');
const still = matchMedia('(prefers-reduced-motion: reduce)');

const pile = createPile();
let radius = 50;
let most = 20;
let mouth = { x: 0, y: 0 };

// The big C as a few circles, in the logo's own units (the part of it that .press shows is VIEW).
const POSTS = [[92, 214, 72], [165, 150, 106], [262, 136, 96], [318, 112, 70], [236, 226, 60]];
const VIEW = { x: 15, y: 30, w: 410, h: 254 };

function measure() {
  const h = hero.getBoundingClientRect();
  const c = button.getBoundingClientRect();
  const k = c.width / VIEW.w;
  const at = (x, y) => ({ x: c.left - h.left + (x - VIEW.x) * k, y: c.top - h.top + (y - VIEW.y) * k });
  radius = Math.min(62, Math.max(32, h.width * 0.043));
  most = h.width < 600 ? 10 : 20;
  mouth = at(350, 150);
  pile.resize(h.width, h.height, POSTS.map(([x, y, r]) => ({ ...at(x, y), r: r * k })), radius);
  layer.style.setProperty('--r', `${radius}px`);
  wake();
}

// A shuffled bag, so nothing repeats until everything has been made once.
let bag = [];
function pick() {
  if (!bag.length) bag = things.map((t) => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  return bag.pop();
}

function make(where) {
  const thing = pick();
  const el = document.createElement('div');
  el.className = 'thing';
  el.innerHTML = draw(thing);
  layer.append(el);
  const body = pile.add({ r: radius, ...where, el });
  el.body = body;
  if (pile.bodies.length > most) retire(pile.bodies[0]);
  return thing;
}

function retire(body) {
  pile.remove(body);
  if (still.matches) return body.el.remove();
  body.el.animate({ opacity: 0 }, 200).finished.then(() => body.el.remove());
}

function render() {
  for (const b of pile.bodies) {
    b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.a}rad) scale(${b.size})`;
  }
}

// The loop only runs while something is moving.
let running = false;
let last = 0;
let owed = 0;
function frame(now) {
  owed += Math.min(0.05, (now - last) / 1000);
  last = now;
  while (owed >= pile.DT) { pile.step(); owed -= pile.DT; }
  render();
  if (pile.asleep()) running = false;
  else requestAnimationFrame(frame);
}
function wake() {
  pile.wake();
  if (still.matches) { pile.settle(); render(); return; }
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

function press(event) {
  const thing = make({
    ...mouth,
    vx: 420 + Math.random() * 900,
    vy: -500 - Math.random() * 650,
    w: 4 + Math.random() * 8,
  });
  if (event) says.textContent = thing.says; // the first one is a demo, so keep the instruction up
  wake();
  if (still.matches) return;
  lid.animate(
    [
      { transform: 'rotate(0)' },
      { transform: 'rotate(-19deg)', offset: 0.22, easing: 'ease-out' },
      { transform: 'rotate(-17deg)', offset: 0.5, easing: 'ease-in' },
      { transform: 'rotate(2deg)', offset: 0.78 },
      { transform: 'rotate(0)' },
    ],
    440,
  );
  base.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1)', offset: 0.7 }, { transform: 'scale(1.02, .9)', offset: 0.8 }, { transform: 'scale(1)' }],
    440,
  );
}

button.addEventListener('click', press);

// Mouse: pick a thing up and throw it. Touch: tap to make it hop, so scrolling still works.
layer.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.thing');
  if (!el) return;
  const b = el.body;
  if (e.pointerType !== 'mouse') {
    if (still.matches) return;
    b.vy = -900;
    b.vx = (Math.random() - 0.5) * 500;
    return wake();
  }
  e.preventDefault();
  const box = hero.getBoundingClientRect();
  const offset = { x: e.clientX - box.left - b.x, y: e.clientY - box.top - b.y };
  let seen = { x: b.x, y: b.y, t: e.timeStamp };
  b.held = true;
  b.vx = b.vy = 0;
  el.setPointerCapture(e.pointerId);
  el.classList.add('held');
  if (!still.matches) wake();

  const move = (m) => {
    const now = hero.getBoundingClientRect();
    b.x = m.clientX - now.left - offset.x;
    b.y = m.clientY - now.top - offset.y;
    const dt = Math.max(8, m.timeStamp - seen.t) / 1000;
    b.vx = b.vx * 0.5 + ((b.x - seen.x) / dt) * 0.5;
    b.vy = b.vy * 0.5 + ((b.y - seen.y) / dt) * 0.5;
    seen = { x: b.x, y: b.y, t: m.timeStamp };
    if (still.matches) render();
  };
  const drop = () => {
    b.held = false;
    el.classList.remove('held');
    el.removeEventListener('pointermove', move);
    el.removeEventListener('lostpointercapture', drop);
    wake();
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('lostpointercapture', drop);
});

// Start with a few things already on the floor, then make one to show how it works.
measure();
const start = most === 10 ? 4 : 7;
for (let i = 0; i < start; i++) {
  const free = hero.clientWidth - mouth.x;
  make({ x: mouth.x + radius + Math.random() * Math.max(1, free - radius * 2), y: hero.clientHeight - radius * (2 + i * 2), a: (Math.random() - 0.5) * 1.6, size: 1, ghost: 0 });
}
pile.settle();
render();
let greeting = still.matches ? 0 : setTimeout(() => press(), 900);
button.addEventListener('click', () => clearTimeout(greeting), { once: true });

new ResizeObserver(measure).observe(hero);
