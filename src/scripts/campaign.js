// /services/campaign-sites/: one small site that changes with the date.
import * as brand from './brand.js';
import { toybox } from './toybox.js';
import { dates } from '../data/calendar.js';

const $ = (q) => document.querySelector(q), site = $('.site'), won = $('.won'); let id;
function days(d) {
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (!d.on) { const n = (2 - now.getDay() + 7) % 7; return n ? `${n} ${n === 1 ? 'day' : 'days'} to tuesday` : "it's today. it's always today." ; }
  const n = Math.round((Date.parse(`${d.on}T00:00:00Z`) - today) / 864e5), what = d.name;
  return n > 1 ? `${n} days to ${what}` : n === 1 ? `${what} is tomorrow` : n === 0 ? `${what} is today` : `${what} is over. this page would say thanks and close.`;
}
const address = () => { const name = (brand.get()?.mine && brand.get().name || 'yourbrand').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbrand'; $('#where').textContent = `${name}.com/${id}`; };
function open(next) {
  id = next; const d = dates.find((x) => x.id === id), toy = box.open(id); won.hidden = true; site.dataset.toy = id;
  site.style.setProperty('--ground', toy.ground); site.style.setProperty('--ink', toy.ink); $('#head').textContent = toy.head; $('#hint').textContent = toy.hint; $('#count').textContent = days(d) + (d.moon ? ', if the moon agrees' : ''); address();
}
const box = toybox($('.site canvas'), (toy) => { $('#wonhead').textContent = toy.won; won.hidden = false; $('#keep').hidden = id !== 'deepavali'; });
document.querySelectorAll('[name=date]').forEach((r) => r.addEventListener('change', () => open(r.value)));
// People like to keep what they drew
$('#keep').addEventListener('click', (e) => {
  const from = $('.site canvas'), size = Math.min(from.width, from.height), wide = from.clientWidth > 700, el = document.createElement('canvas'); el.width = el.height = 1080; const c = el.getContext('2d'), b = e.currentTarget;
  c.fillStyle = '#5a1270'; c.fillRect(0, 0, 1080, 1080); const mx = from.width * (wide ? 0.66 : 0.5), my = from.height * (wide ? 0.5 : 0.6), r = Math.min(size * 0.5, from.width - mx, from.height - my, my); c.drawImage(from, mx - r, my - r, r * 2, r * 2, 40, 20, 1000, 1000);
  c.fillStyle = '#fff'; c.font = '500 26px "Gabarito Variable", sans-serif'; c.textAlign = 'center'; c.fillText('drawn with one finger at createne.studio', 540, 1052);
  el.toBlob((blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-kolam.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); b.textContent = 'saved'; setTimeout(() => { b.textContent = 'save my kolam'; }, 1800); });
});
$('#again').addEventListener('click', () => open(id));
brand.onChange(address);
const near = dates.find((d) => d.on && Date.parse(d.on) > Date.now())?.id ?? 'tuesday'; $(`[name=date][value=${near}]`).checked = true; open(near); brand.wake();
