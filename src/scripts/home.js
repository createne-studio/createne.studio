import { things, draw } from './things.js';
import { heap } from './heap.js';
import { calm } from './run.js';
import { windows as cabinets } from './arcade.js';
import * as brand from './brand.js';
import { plug as colour } from './plugged.js';
import { tub } from './tub.js';
import { stand } from './stand.js';
import { toybox } from './toybox.js';
import { wall } from './wall.js';
import { loadFont, wallGame } from './dots.js';
import { beep, clamp, makeLook, mix, onTop, setLoud, wakeSound } from '../games/kit.js';

const $ = (q) => document.querySelector(q), root = document.documentElement, hero = $('.hero'), says = $('.says'), hub = $('.hub'), hint = $('.hint'), VOLT = { name: 'createne', color: '#baf300' }, wide = () => innerWidth > 860 || innerWidth / innerHeight > 1.4;
const band = $('.band'), pile = heap(band, $('.things')); let bag = [];
const make = (where) => { if (!bag.length) bag = things.map((t) => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map((p) => p[1]); const thing = bag.pop(); pile.add(thing, where); return thing; };

/* The wall, and the game on it --------------------------------------------- */
const game = wallGame({ onScore: (n) => { $('.score').textContent = n; }, onCatch: (worth, mine) => { if (mine) worth > 0 ? beep(520 + worth * 120, 900 + worth * 160, 0.09, 'triangle', 0.05) : beep(180, 60, 0.25, 'sawtooth', 0.04); } });
const tiles = wall($('.tiles'), { size: wide() ? 15 : 9, draw: game.draw }); loadFont(); if (!tiles) hero.classList.add('flat'); else if (tiles.plain) hero.classList.add('stretched');
let played = 0; const steer = (e) => { const b = hero.getBoundingClientRect(); game.steer(clamp((e.clientX - b.left) / b.width, 0, 1)); if (++played === 60) hint.textContent = 'yes, this is the website.'; if (eyes) eyes.stare(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1); };
$('.tiles').addEventListener('pointermove', steer); $('.tiles').addEventListener('pointerdown', (e) => { wakeSound(); setLoud(true); steer(e); const b = hero.getBoundingClientRect(); tiles?.ring((e.clientX - b.left) / tiles.cell, (e.clientY - b.top) / tiles.cell, 1.3); });
if (!wide()) hint.textContent = 'drag. you\'re already playing.';

/* The big C ------------------------------------------------------------------ */
let eyes = null, busy = false, waiting = null, next = 0, alone = !calm, plugged = null;
const carts = [...document.querySelectorAll('.cart')], byIndex = (i) => carts.find((c) => c.dataset.cart === String(i));
const spot = (el) => { const b = hero.getBoundingClientRect(), r = el.getBoundingClientRect(); return [(r.left + r.width / 2 - b.left) / b.width, (r.top + r.height / 2 - b.top) / b.height]; };
// On a wide screen it sits next to the words. On a phone it takes whatever room is left between the words and the score
function lay() {
  const b = hero.getBoundingClientRect(); if (!b.height) return; game.lift = wide() ? 0 : 6; if (wide()) return eyes?.lay(0.75, 0.47, 0.47);
  const from = $('.pitch').getBoundingClientRect().bottom - b.top, to = $('.hud').getBoundingClientRect().top - b.top, tall = Math.min((to - from) * 0.86, b.width * 0.44), mid = (from + to) / 2; hub.style.top = `${mid}px`; hub.style.width = `${tall * 1.75}px`; eyes?.lay(0.45, mid / b.height, tall / b.height);
}
addEventListener('resize', lay); document.fonts?.ready.then(lay);
function light(b) { // the room takes the colour
  colour(b.color); hero.classList.add('lit'); $('meta[name=theme-color]').content = '#000000';
  const say = () => { hero.style.setProperty('--say', onTop(b.color)); headline(b.color === VOLT.color && b.name === VOLT.name ? 'brands' : b.name || 'brands'); };
  if (!tiles) return say(); const h = hero.getBoundingClientRect(), r = who.getBoundingClientRect(); tiles.slot = eyes ? eyes.mouth() : spot(hub); tiles.flood(b.color, [r.left - h.left + r.width * 0.6, r.top - h.top + r.height / 2], say); // the words change when the wave gets to them
}
// "we make brands playable" turns into "we make nenek gym playable", one letter at a time
const who = $('.who'), JUNK = 'abcdefghikmnoprstuvwxyz'; let flip = 0;
function headline(text) {
  const id = ++flip, t0 = performance.now(); who.dataset.name = text; if (calm) { who.textContent = text; return fit(); }
  const step = (t) => { if (id !== flip) return; const n = Math.floor((t - t0) / 34); who.textContent = [...text].map((ch, i) => (i < n - 3 ? ch : i < n && ch !== ' ' ? JUNK[(Math.random() * JUNK.length) | 0] : i < n ? ch : '\u00a0')).join(''); if (n < text.length + 4) requestAnimationFrame(step); else { who.textContent = text; fit(); } }; who.textContent = text; fit(); requestAnimationFrame(step);
}
const quiet = () => { const b = hero.getBoundingClientRect(); if (b.width) game.quiet = [...$('.pitch').children].flatMap((el) => { const range = document.createRange(); range.selectNodeContents(el); return [...range.getClientRects()].map((r) => [(r.left - b.left - 8) / b.width, (r.top - b.top + (el.matches('h1') ? r.height * 0.1 : -4)) / b.height, (r.right - b.left + 8) / b.width, (r.bottom - b.top + (el.matches('h1') ? 0 : 4)) / b.height]); }); };
addEventListener('resize', quiet); document.fonts?.ready.then(quiet);
const fit = () => { who.style.fontSize = ''; const room = who.parentElement.clientWidth, w = who.scrollWidth; if (w > room) who.style.fontSize = `${(room / w) * 0.98}em`; quiet(); };
async function feed(b, from, quiet) {
  if (busy) { waiting = [b, from, quiet]; return; } busy = true; carts.forEach((c) => c.classList.remove('gone')); from?.classList.add('gone'); plugged = from;
  if (!quiet) { wakeSound(); setLoud(true); beep(240, 520, 0.3, 'triangle', 0.04); }
  if (eyes && !calm) await eyes.feed(b, from ? spot(from) : [0.5, 1.2]); else if (eyes) eyes.put(b); else hub.querySelector('.jaw').animate?.([{ transform: 'rotate(0)' }, { transform: 'rotate(-20deg)', offset: 0.6 }, { transform: 'rotate(0)' }], calm ? 0 : 420);
  light(b); if (!quiet) { beep(120, 45, 0.16, 'square', 0.09); navigator.vibrate?.(30); setTimeout(() => [330, 440, 660].forEach((f, i) => setTimeout(() => beep(f, f, 0.1, 'triangle', 0.06), i * 70)), 160); }
  make(); busy = false; if (waiting) { const then = waiting; waiting = null; return feed(...then); } // still chewing when you clicked? it eats yours next
}
const PRE = brand.PRETEND;
function plug(i, quiet) { // -1 is createne's own cartridge
  const el = byIndex(i); if (i < 0) { brand.set(null); says.textContent = "that's us. feed it another."; return feed(VOLT, el, quiet); }
  const b = PRE[i % PRE.length]; brand.set({ ...b, logo: null, picture: null, mine: false }, { keep: false }); says.textContent = `${b.name} is made up. yours isn't.`; return feed(b, el, quiet);
}
carts.forEach((c) => c.dataset.cart !== undefined && c.addEventListener('click', () => { alone = false; plug(+c.dataset.cart); }));
hub.addEventListener('click', () => { alone = false; plug(next++ % 3); });
const yours = $('.yours'), name = $('#yours'), paint = $('#paint');
const dressYours = () => { yours.style.setProperty('--c', paint.value); yours.style.setProperty('--k', onTop(paint.value)); }; dressYours(); paint.addEventListener('input', dressYours); name.addEventListener('focus', () => { alone = false; });
const feedMine = () => { const b = brand.get(); says.textContent = `${b.name || 'your brand'}, playable.`; feed({ name: b.name || 'you', color: b.color, logo: b.logo }, yours); };
yours.addEventListener('submit', (e) => { e.preventDefault(); alone = false; brand.set({ name: name.value.trim(), color: paint.value, mine: true }); feedMine(); });

/* One brand runs through everything on the page ----------------------------- */
brand.bar($('.brandbar')); const send = $('.b-clear').insertAdjacentElement('beforebegin', Object.assign(document.createElement('button'), { type: 'button', className: 'btn volt b-feed', textContent: 'feed it to the big c', hidden: true }));
send.addEventListener('click', () => { alone = false; scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); setTimeout(feedMine, calm ? 0 : 700); });
let can = null; const shown = $('#three');
const wear = () => { const l = brand.look() ?? makeLook(VOLT); shown.style.setProperty('--c', l.main); shown.style.setProperty('--k', onTop(l.main)); shown.style.setProperty('--lo', mix(l.main, '#000000', 0.3)); can?.dress(l.name ? l : makeLook({ ...VOLT, name: brand.get()?.name || 'createne' })); };
brand.onChange((b) => { if (!b && plugged === yours) { plugged = null; plug(-1, true); } const l = brand.look(); for (const w of cabinets) { w.look = l; w.paint(); } wear(); send.hidden = !b?.mine; if (b?.mine) { if (document.activeElement !== name) name.value = b.name; paint.value = b.color; dressYours(); } });
new IntersectionObserver((all, me) => {
  if (!all[0].isIntersecting) return; me.disconnect(); const button = $('#tab');
  stand($('#can'), { shift: wide() ? 0.17 : 0 }).then((c) => { can = c; wear(); button.addEventListener('click', () => { button.textContent = can.toggle() ? 'close it again' : 'open the can'; }); }).catch((why) => { console.warn('3d is off:', why.message); const flat = tub($('#can')); can = { dress: (l) => flat.dress(l) }; wear(); button.hidden = true; });
}, { rootMargin: '600px' }).observe(shown); wear();
toybox($('#toy'), () => { $('#lit').textContent = 'all seven. on a real page, this is where the voucher goes.'; }).open('raya');

/* Start: a dark room, then the first bite ------------------------------------ */
$('#another').addEventListener('click', () => make());
for (let i = 0; i < 8; i++) make({ y: band.clientHeight - 60 - i * 70, x: 60 + Math.random() * Math.max(1, band.clientWidth - 120), size: 1 }); pile.settle();
async function start() {
  const mine = await brand.wake() && brand.get().mine;
  try {
    const probe = document.createElement('canvas').getContext('webgl2'); if (!probe || new URLSearchParams(location.search).has('flat')) throw new Error('no 3d here'); probe.getExtension('WEBGL_lose_context')?.loseContext();
    const { makeConsole } = await import('./console3d.js'); await document.fonts?.load('800 100px "Gabarito Variable"').catch(() => {}); eyes = makeConsole($('.c3d')); lay(); hero.classList.add('is3d');
    let last = performance.now(), on = true, slow = 0; new IntersectionObserver(([e]) => { on = e.isIntersecting; last = performance.now(); }).observe(hero);
    const frame = (t) => { requestAnimationFrame(frame); const gap = t - last; last = t; if (!on) return; slow = gap > 26 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24) { slow = 0; if (eyes.sharp > 1) eyes.sharp = Math.max(1, eyes.sharp - 0.5); } eyes.draw(calm ? 0.0001 : Math.min(0.3, gap / 1000)); }; eyes.draw(0.016); requestAnimationFrame(frame);
  } catch (why) { console.warn('3d is off:', why.message); eyes = null; }
  if (mine) feedMine(); else await feed(VOLT, byIndex(-1), true);
  for (let i = 0; i < 2 && alone; i++) { await new Promise((r) => setTimeout(r, 5200)); if (alone && scrollY < innerHeight * 0.6 && !document.hidden) await plug(next++, true); }
}
start();
