import { things, draw } from './things.js';
import { live, brain } from './live.js';
import { GAMES } from '../games/all.js';
import { tub, flavours } from './tub.js';
import { heap } from './heap.js';
import { calm } from './run.js';
import { windows as cabinets } from './arcade.js';
import * as brand from './brand.js';

const $ = (q) => document.querySelector(q);

// The live windows
const tangkap = GAMES.tangkap;
const game = live($('#w-game canvas'), tangkap, { level: 2, side: 'bot' });
brain($('#w-brain canvas'), game);
const small = tub($('#w-tub canvas'));
const large = tub($('#tub'));

// The big C
const board = $('.board'), hub = $('.hub'), wires = $('.wires'), windows = [...board.querySelectorAll('figure')];
const made = $('#w-made .slot'), says = $('.says'), band = $('.band'), pile = heap(band, $('.things'));
let bag = [], turn = 0;
function next() {
  if (!bag.length) bag = things.map((t) => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  return bag.pop();
}
function make(where) {
  const thing = next();
  made.innerHTML = draw(thing); pile.add(thing, where);
  return thing;
}
const jaw = (el) => !calm && el.querySelector('.jaw').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-19deg)', offset: 0.25 }, { transform: 'rotate(-17deg)', offset: 0.5 }, { transform: 'rotate(2deg)', offset: 0.8 }, { transform: 'rotate(0)' }], 440);


// One brand runs through every window on the page
brand.bar($('.brandbar'));
brand.onChange(() => { const l = brand.look(); for (const w of [game, ...cabinets]) { w.look = l; w.paint(); } small.dress(l); board.style.setProperty('--now', l?.main ?? '#baf300'); });
brand.wake();

hub.addEventListener('click', () => {
  jaw(hub);
  if (!calm) for (const p of wires.querySelectorAll('.pulse')) { const long = p.getTotalLength(); p.style.strokeDasharray = `46 ${long + 60}`; p.animate([{ strokeDashoffset: 46, opacity: 1 }, { strokeDashoffset: -long, opacity: 1 }], { duration: 480, easing: 'ease-in' }); }
  board.classList.add('hit'); setTimeout(() => board.classList.remove('hit'), 420); // phones have no cables, so the windows flash
  setTimeout(() => {
    const thing = make(), mine = brand.get()?.mine, b = mine ? null : brand.PRETEND[turn++ % brand.PRETEND.length];
    if (b) brand.set({ ...b, logo: null, picture: null }, { keep: false });
    says.textContent = b ? `plugged in ${b.name}, a made-up brand.` : thing.says; // never overwrite a brand they typed themselves
    if (!calm) made.firstElementChild.animate([{ transform: 'scale(.3) rotate(-30deg)' }, { transform: 'scale(1.12) rotate(4deg)', offset: 0.7 }, { transform: 'none' }], 260);
  }, calm ? 0 : 440);
});
$('#another').addEventListener('click', () => make());

// Cables from the C to each window, measured so they fit any layout
function plug() {
  const o = board.getBoundingClientRect(), k = hub.getBoundingClientRect(), r = k.width / 2, cx = k.left - o.left + r, cy = k.top - o.top + r;
  wires.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
  wires.innerHTML = windows.map((el) => {
    const q = el.querySelector('.screen').getBoundingClientRect(), mx = q.left - o.left + q.width / 2, my = q.top - o.top + q.height / 2, dx = cx - mx, dy = cy - my;
    const side = Math.abs(dx) / q.width > Math.abs(dy) / q.height, px = side ? mx + (Math.sign(dx) * q.width) / 2 : mx, py = side ? my : my + (Math.sign(dy) * q.height) / 2;
    const a = Math.atan2(py - cy, px - cx), sx = cx + Math.cos(a) * r, sy = cy + Math.sin(a) * r, sag = Math.min(80, Math.hypot(px - sx, py - sy) * 0.24), n = (v) => v.toFixed(1);
    const d = `M${n(sx)} ${n(sy)}C${n(sx + (px - sx) * 0.35)} ${n(sy + (py - sy) * 0.35 + sag)} ${n(px - (px - sx) * 0.3)} ${n(py - (py - sy) * 0.3 + sag)} ${n(px)} ${n(py)}`;
    return `<path class="cable" d="${d}"/><path class="pulse" d="${d}"/><circle cx="${n(px)}" cy="${n(py)}" r="6"/>`;
  }).join('');
}
new ResizeObserver(plug).observe(board);

// Flavours
$('#flavours').innerHTML = flavours.map((f, i) => `<label><input type="radio" name="flavour" value="${i}"${i ? '' : ' checked'}><i style="background:${f.color}"></i>${f.name}</label>`).join('');
$('#flavours').addEventListener('change', (e) => large.pick(+e.target.value));

// Side menu follows the panel you're reading
const links = [...document.querySelectorAll('.side a')];
const seen = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) links.forEach((a) => (a.hash === `#${e.target.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }, { rootMargin: '-45% 0px -45% 0px' });
document.querySelectorAll('.panel').forEach((p) => seen.observe(p));

// Start with a few things already in the heap
for (let i = 0; i < 9; i++) make({ y: band.clientHeight - 60 - i * 70, x: 60 + Math.random() * Math.max(1, band.clientWidth - 120), size: 1 });
pile.settle();
