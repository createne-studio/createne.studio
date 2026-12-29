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
const box = toybox($('.site canvas'), (toy) => { $('#wonhead').textContent = toy.won; won.hidden = false; });
document.querySelectorAll('[name=date]').forEach((r) => r.addEventListener('change', () => open(r.value)));
$('#again').addEventListener('click', () => open(id));
brand.onChange(address);
const near = dates.find((d) => d.on && Date.parse(d.on) > Date.now())?.id ?? 'tuesday'; $(`[name=date][value=${near}]`).checked = true; open(near); brand.wake();
