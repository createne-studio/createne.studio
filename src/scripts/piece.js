// Runs one gallery piece full screen: hints, brand, sound, and keeping what you made.
import { sound, stage } from '../gallery/stage.js';
import { fonts, load, shady } from './pieces.js';
import { badge } from '../games/kit.js';
import * as brand from './brand.js';
import { wardrobe } from './wardrobe.js';
const $ = (s) => document.querySelector(s), root = $('.piece');
if (root) {
  const id = root.dataset.piece, hint = $('.hint'), keep = $('#keep'), again = $('#again'), go = $('#go'), score = $('.score'), kept = $('#kept'); let me = null;
  const say = (s) => { if (s.hint !== undefined) { hint.textContent = s.hint; hint.classList.remove('new'); void hint.offsetWidth; hint.classList.add('new'); } if (s.score !== undefined) { score.hidden = !s.score; score.textContent = s.score; } root.dataset.state = s.act ?? root.dataset.state; keep.hidden = s.act !== undefined ? s.act !== 'keep' : keep.hidden; if (s.go !== undefined) { go.hidden = !s.go; go.textContent = s.go; } if (s.keep) keep.textContent = s.keep; again.hidden = s.act !== undefined ? !['keep', 'again'].includes(s.act) : again.hidden; };
  await Promise.all([brand.wake(), fonts()]);
  try { const { make } = await load(id); me = stage($('.live'), make, { look: brand.look(), say, exposure: +root.dataset.exposure || 1, shadows: shady(id) }); } catch (e) { console.warn('piece is off:', e); }
  if (me) { root.classList.add('on'); globalThis.piece = me; } else { root.classList.add('off'); hint.textContent = 'your browser can\'t draw this one. try it on another phone.'; }
  wardrobe({ onLook: (l) => me?.dress(l), onWorn: () => $('.live').focus(), oops: (t) => { hint.textContent = t; } });
  $('#hush').onclick = (e) => { sound.on = !sound.on; e.currentTarget.setAttribute('aria-pressed', sound.on); };
  go.onclick = () => { go.hidden = true; me?.piece.go(); };
  again.onclick = () => { again.hidden = keep.hidden = true; me?.piece.wipe ? me.piece.wipe() : me?.piece.again(); };
  // the picture: what's on screen, with the brand underneath
  let file = null, url = null;
  keep.onclick = async () => {
    const el = me.photo(1080, 1350), c = el.getContext('2d'), l = brand.look(), g = c.createLinearGradient(0, 1120, 0, 1350); if (id !== 'batik') { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); c.fillStyle = g; c.fillRect(0, 1120, 1080, 230); }
    c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = '700 44px "Gabarito Variable", sans-serif'; c.fillText(me.piece.caption?.() ?? root.dataset.keep, 56, 1290); if (l) { c.save(); badge(c, l, 870, 1272, 300, 74, '"Gabarito Variable", sans-serif', '#fff'); c.restore(); } else { c.textAlign = 'right'; c.font = '700 44px "Gabarito Variable", sans-serif'; c.fillText('createne', 1024, 1290); }
    const blob = await new Promise((r) => el.toBlob(r, 'image/jpeg', 0.92)); URL.revokeObjectURL(url); url = URL.createObjectURL(blob); file = new File([blob], `${id}.jpg`, { type: 'image/jpeg' }); kept.querySelector('img').src = url; const s = $('#save'); s.href = url; s.download = file.name; $('#share').hidden = !navigator.canShare?.({ files: [file] }); kept.showModal();
  };
  $('#share').onclick = async () => { try { await navigator.share({ files: [file], text: root.dataset.keep }); } catch { /* changed their mind */ } }; $('#close').onclick = () => kept.close(); kept.onclick = (e) => { if (e.target === kept) kept.close(); };
}
