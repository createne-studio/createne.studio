// /your-brand/: the live preview, full-screen play, the picture and the link.
import * as brand from './brand.js';
import { GAMES } from '../games/all.js';
import { live } from './live.js';
import { cabinet } from './play.js';

const $ = (q) => document.querySelector(q), canvas = $('#booth'), rooms = {};
brand.bar($('.brandbar'));
let which = 'tangkap';
const show = live(canvas, GAMES[which], { level: 1, skip: 260 });
brand.onChange(() => { show.look = brand.look(); show.paint(); for (const r of Object.values(rooms)) r.dress(show.look); });

function choose(id) { which = id; show.swap(GAMES[id], 260); document.querySelector(`[name=which][value=${id}]`).checked = true; }
document.querySelectorAll('[name=which]').forEach((r) => r.addEventListener('change', () => choose(r.value)));

const fakes = $('.fakes');
for (const f of brand.PRETEND) { const b = document.createElement('button'); b.type = 'button'; b.textContent = f.name; b.style.setProperty('--c', f.color); b.addEventListener('click', () => brand.set({ ...f, logo: null, picture: null })); fakes.append(b); }

$('#playit').addEventListener('click', () => {
  const d = $(`dialog[data-for=${which}]`); d.showModal();
  rooms[which] ??= cabinet(d.querySelector('.cabinet'), { onLeave: () => d.close() });
  rooms[which].dress(brand.look()); rooms[which].menu();
});
document.querySelectorAll('dialog.full').forEach((d) => d.addEventListener('cancel', () => rooms[d.dataset.for]?.menu()));

// A tall picture of the game in their brand, ready for a slide.
$('#picture').addEventListener('click', async (e) => {
  const W = 1080, H = 1920, el = document.createElement('canvas'), button = e.currentTarget; el.width = W; el.height = H;
  const c = el.getContext('2d'), k = 3, g = GAMES[which]; c.scale(k, k);
  c.save(); g.mini(c, { w: W / k, h: H / k - 34 }, show.state, show.look); c.restore();
  c.fillStyle = '#000'; c.fillRect(0, H / k - 34, W / k, 34); c.fillStyle = '#fff'; c.font = '500 13px "Gabarito Variable", sans-serif'; c.textBaseline = 'middle'; c.fillText('concept only. made with createne.studio', 14, H / k - 16);
  el.toBlob((blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${(brand.get()?.name || which).replace(/[^\w]+/g, '-').toLowerCase()}-${which}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); button.textContent = 'saved'; setTimeout(() => { button.textContent = 'save a picture for your deck'; }, 1800); }, 'image/png');
});
$('#send').addEventListener('click', async (e) => {
  const url = brand.linkFor('/your-brand/', `&g=${which}`), b = e.currentTarget;
  try { await navigator.clipboard.writeText(url); b.textContent = 'copied'; } catch { b.textContent = 'copy it from the address bar'; }
  history.replaceState(null, '', url); setTimeout(() => { b.textContent = 'copy a link for your boss'; }, 1800);
});

const asked = new URLSearchParams(location.hash.slice(1)).get('g');
if (GAMES[asked]) choose(asked);
if (!(await brand.wake())) brand.set(brand.PRETEND[0], { keep: false });
