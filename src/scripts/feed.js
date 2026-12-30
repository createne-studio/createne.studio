// The gallery feed. Only the screen you're looking at is switched on: phones have one battery and one graphics chip.
import { GAMES } from '../games/all.js';
import * as brand from './brand.js';
import { live } from './live.js';
import { fonts, load, shady } from './pieces.js';
import { wardrobe } from './wardrobe.js';
const clips = [...document.querySelectorAll('.clip[data-piece]')], pips = document.querySelector('.pips'), dots = [...pips.children], saver = navigator.connection?.saveData, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let on = null, wait = 0, turn = 0;
await brand.wake();
const off = (c) => { c.me?.close?.(); c.me = null; c.querySelector('.screen canvas')?.remove(); };
async function start(c) {
  const mine = ++turn, id = c.dataset.piece; if (c.me) return; for (const o of clips) if (o !== c && !('flat' in o.dataset)) off(o);
  const box = c.querySelector('.screen'), el = document.createElement('canvas'); el.setAttribute('aria-hidden', 'true');
  if ('flat' in c.dataset) { box.append(el); c.me = live(el, GAMES[id], { look: brand.look(), skip: 200 }); el.classList.add('on'); return; }
  if (calm || saver) return; const [{ stage }, { make }] = await Promise.all([import('../gallery/stage.js'), load(id), fonts()]); if (mine !== turn) return;
  box.append(el); const me = stage(el, make, { demo: true, look: brand.look(), exposure: +c.dataset.exposure, shadows: shady(id) }); if (!me) { el.remove(); return; } c.me = me; globalThis.piece = me;
  setTimeout(() => el.classList.add('on'), 260); const next = clips[clips.indexOf(c) + 1]; if (next && !('flat' in next.dataset)) load(next.dataset.piece);
}
const eye = new IntersectionObserver((all) => { for (const e of all) e.target.share = e.intersectionRatio; const best = [...clips].sort((a, b) => (b.share ?? 0) - (a.share ?? 0))[0]; pips.classList.toggle('off', !(best.share > 0.2)); if (!(best.share > 0.5) || best === on) return; on = best; dots.forEach((d, i) => { if (clips[i] === best) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); clearTimeout(wait); wait = setTimeout(() => start(best), 140); }, { threshold: [0, 0.2, 0.51, 0.8] });
clips.forEach((c) => eye.observe(c));
wardrobe({ empty: 'your brand', onLook: (l) => { for (const c of clips) if (c.me) { if (c.me.dress) c.me.dress(l); else { c.me.look = l; c.me.paint(); } } } });
// "send it" sends your version: the link carries the name and colour, so whoever opens it sees their own brand
for (const c of clips) c.querySelector('.send').onclick = async (e) => {
  const key = e.currentTarget, path = new URL(c.querySelector('.screen').href).pathname, l = brand.look(), url = l && !l.logo ? brand.linkFor(path) : location.origin + path, say = (t) => { key.textContent = t; setTimeout(() => { key.textContent = 'send it'; }, 1800); };
  try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: c.querySelector('h2').textContent, url }); else { await navigator.clipboard.writeText(url); say('link copied'); } } catch (err) { if (err.name !== 'AbortError') say('couldn\'t copy'); }
};
