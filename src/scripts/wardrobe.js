// Name, colour, logo. Works the same on the gallery and inside every piece.
import * as brand from './brand.js';
const $ = (s) => document.querySelector(s);
export function wardrobe({ onLook = () => {}, onWorn = () => {}, oops = () => {}, empty = 'your brand here' } = {}) {
  const w = $('#wardrobe'), key = $('#dress'), paint = () => { const l = brand.look(); key.querySelector('span').textContent = l?.name || (l?.logo ? 'your logo' : empty); key.querySelector('i').style.background = l?.main ?? ''; onLook(l); };
  const open = (v) => { w.hidden = !v; key.setAttribute('aria-expanded', v); if (v) { const b = brand.get(); $('#w-name').value = b?.name ?? ''; if (b?.color) $('#w-color').value = b.color; $('#w-name').focus(); } };
  key.onclick = () => open(w.hidden);
  w.onsubmit = (e) => { e.preventDefault(); brand.set({ ...(brand.get() ?? {}), name: $('#w-name').value.trim(), color: $('#w-color').value }); open(false); onWorn(); };
  $('#w-logo').onchange = async (e) => { const f = e.target.files[0]; if (f) { try { await brand.addLogo(f); } catch { oops('that file isn\'t a picture i can read.'); } } };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !w.hidden) { open(false); key.focus(); } });
  brand.onChange(paint); paint();
}
