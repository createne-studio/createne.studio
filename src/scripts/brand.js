// The visitor's brand. It lives in this browser tab and nowhere else: no upload, no server, no tracking.
import { makeLook, bright } from '../games/kit.js';

export const PRETEND = [ // made-up brands, for people who want to see it move first
  { name: 'kucing cola', color: '#ff6a00' }, { name: 'tapir air', color: '#1b2a57' }, { name: 'nenek gym', color: '#e5267d' },
  { name: 'selipar laju', color: '#0a8f5a' }, { name: 'bantal club', color: '#7a5cff' },
];
const KEY = 'my-brand', store = (() => { try { return sessionStorage; } catch { return null; } })();
const listeners = new Set();
let brand = null;

export const get = () => brand;
export const look = () => (brand && (brand.name || brand.color || brand.logo) ? makeLook({ color: '#111111', ...brand }) : null);
export const onChange = (f) => { listeners.add(f); return () => listeners.delete(f); };
export function set(next, { keep = true } = {}) {
  brand = next && { name: '', color: '#e4002b', logo: null, picture: null, ...brand, ...next };
  if (keep) try { brand ? store?.setItem(KEY, JSON.stringify({ name: brand.name, color: brand.color, picture: brand.picture })) : store?.removeItem(KEY); } catch { /* full or blocked: it still works on this page */ }
  listeners.forEach((f) => f(brand));
}

// Turn any picture file into a small, tidy canvas, and work out what it can sit on.
const tidy = (src) => new Promise((ok, no) => {
  const img = new Image(); img.onerror = () => no(new Error('not a picture'));
  img.onload = () => {
    const w = img.naturalWidth || 300, h = img.naturalHeight || 150, k = Math.min(1, 480 / Math.max(w, h));
    const el = document.createElement('canvas'); el.width = Math.max(1, Math.round(w * k)); el.height = Math.max(1, Math.round(h * k));
    const c = el.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, el.width, el.height);
    const px = c.getImageData(0, 0, el.width, el.height).data; let see = 0, light = 0, n = 0;
    for (let i = 0; i < px.length; i += 40) { n++; if (px[i + 3] > 128) { see++; light += (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255; } }
    el.plate = see / n > 0.97 ? null : light / Math.max(1, see) > 0.82 ? '#111111' : '#ffffff'; // see-through logos get a backing they show up on
    ok(el);
  };
  img.src = src;
});
export async function addLogo(file) {
  if (!file || !/^image\//.test(file.type)) throw new Error('that file isn\'t a picture');
  if (file.size > 8e6) throw new Error('that file is over 8 MB. a smaller one will do');
  const url = URL.createObjectURL(file);
  try { const logo = await tidy(url), picture = logo.toDataURL('image/png'); set({ mine: true, logo, picture: picture.length < 1.5e6 ? picture : null }); } finally { URL.revokeObjectURL(url); }
}

// Pick up where they left off: a link someone sent, or this tab's last brand.
export async function wake() {
  const hash = new URLSearchParams(location.hash.slice(1)), c = hash.get('c');
  if (c && /^[0-9a-f]{6}$/i.test(c)) { set({ name: (hash.get('n') || '').slice(0, 22), color: `#${c.toLowerCase()}`, logo: null, picture: null, mine: true }); return true; }
  try {
    const old = JSON.parse(store?.getItem(KEY) ?? 'null');
    if (old && /^#[0-9a-f]{6}$/i.test(old.color)) { set({ name: String(old.name).slice(0, 22), color: old.color, mine: true }, { keep: false }); if (typeof old.picture === 'string' && old.picture.startsWith('data:image/png')) set({ logo: await tidy(old.picture), picture: old.picture }, { keep: false }); return true; }
  } catch { /* nothing saved */ }
  return false;
}
export const linkFor = (path, extra = '') => `${location.origin}${path}#${new URLSearchParams({ n: brand?.name ?? '', c: (brand?.color ?? '#111111').slice(1) })}${extra}`;

// Wire up a <BrandBar>.
export function bar(root) {
  const $ = (q) => root.querySelector(q), name = $('.b-name'), color = $('.b-color'), file = $('.b-file'), err = $('.b-err');
  const show = () => {
    if (document.activeElement !== name) name.value = brand?.name ?? '';
    if (brand) { color.value = brand.color; color.parentElement.style.setProperty('--c', brand.color); }
    root.querySelectorAll('.swatch').forEach((s) => s.setAttribute('aria-pressed', brand?.color === s.dataset.c));
    $('.b-logo span').textContent = brand?.logo ? 'change logo' : 'add a logo'; $('.b-clear').hidden = !brand;
  };
  name.addEventListener('input', () => set({ name: name.value, mine: true }));
  color.addEventListener('input', () => set({ color: color.value, mine: true }));
  root.querySelectorAll('.swatch').forEach((s) => s.addEventListener('click', () => set({ color: s.dataset.c, mine: true })));
  file.addEventListener('change', async () => { err.textContent = ''; try { await addLogo(file.files[0]); } catch (e) { err.textContent = e.message; } file.value = ''; });
  root.addEventListener('dragover', (e) => e.preventDefault());
  root.addEventListener('drop', async (e) => { e.preventDefault(); err.textContent = ''; try { await addLogo(e.dataTransfer.files[0]); } catch (x) { err.textContent = x.message; } });
  $('.b-clear').addEventListener('click', () => { set(null); history.replaceState(null, '', location.pathname + location.search); });
  onChange(show); show();
}
export { bright };
