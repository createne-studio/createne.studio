// What every gallery piece needs: a renderer that keeps its cool on a mid-range phone, and one simple way to be touched.
import { ACESFilmicToneMapping, WebGLRenderer } from 'three';
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// make(kit) returns { scene, camera, step(dt), size(w, h), down(p), move(p), up(p), dress(look), drop() }
export function stage(canvas, make, { demo = false, look = null, say = () => {}, exposure = 1, shadows = false } = {}) {
  let renderer; try { renderer = new WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, powerPreference: 'high-performance', stencil: false }); } catch { return null; }
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = exposure; renderer.shadowMap.enabled = shadows;
  let W = 0, H = 0, sharp = Math.min(devicePixelRatio || 1, demo ? 1.5 : 2), seen = false, last = 0, slow = 0, frames = 0, gone = false;
  const piece = make({ renderer, demo, look, say, calm }), me = { piece, renderer };
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H && renderer.getPixelRatio() === sharp)) return; W = w; H = h; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); piece.camera.aspect = w / h; piece.size?.(w, h); piece.camera.updateProjectionMatrix(); };
  const paint = (dt) => { size(); if (!W) return; piece.step(dt); if (piece.paint) piece.paint(); else renderer.render(piece.scene, piece.camera); };
  const loop = (t) => {
    if (!seen || gone) return; requestAnimationFrame(loop); const gap = t - last; last = t; paint(Math.min(0.05, gap / 1000));
    // Struggling? Draw fewer pixels. Nobody notices those, everybody notices a stutter
    if (++frames > 20) { slow = slow * 0.95 + gap * 0.05; if (slow > 24 && sharp > 0.8 && frames > 60) { sharp = Math.max(0.8, sharp * 0.8); frames = 0; slow = 0; } }
  };
  const eye = new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); requestAnimationFrame(loop); } }, { threshold: 0.02 }); eye.observe(canvas);
  const at = (e) => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; return { x, y, nx: (x / b.width) * 2 - 1, ny: 1 - (y / b.height) * 2, w: b.width, h: b.height, id: e.pointerId }; };
  const off = new AbortController(), on = (k, f) => canvas.addEventListener(k, f, { signal: off.signal });
  if (!demo) {
    let held = null;
    on('pointerdown', (e) => { if (held !== null) return; held = e.pointerId; try { canvas.setPointerCapture(held); } catch { /* fine without */ } piece.down?.(at(e)); });
    on('pointermove', (e) => { if (held === null || held === e.pointerId) piece.move?.(at(e), held !== null); });
    for (const k of ['pointerup', 'pointercancel']) on(k, (e) => { if (held !== e.pointerId) return; held = null; piece.up?.(at(e)); });
  }
  if (!demo) on('keydown', (e) => { if (piece.key?.(e.key)) e.preventDefault(); });
  me.dress = (l) => piece.dress?.(l);
  me.close = () => { gone = true; eye.disconnect(); off.abort(); piece.drop?.(); piece.scene?.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } }); renderer.dispose(); renderer.forceContextLoss(); };
  // A picture of right now, at a size worth posting
  me.photo = (w = 1080, h = 1350) => {
    const old = [W, H, sharp]; renderer.setPixelRatio(1); renderer.setSize(w, h, false); piece.camera.aspect = w / h; piece.size?.(w, h); piece.camera.updateProjectionMatrix(); piece.step(0); if (piece.paint) piece.paint(); else renderer.render(piece.scene, piece.camera);
    const el = document.createElement('canvas'); el.width = w; el.height = h; el.getContext('2d').drawImage(canvas, 0, 0); W = 0; [, , sharp] = old; size(); return el;
  };
  return me;
}

/* sound, made here, silent until someone touches the piece ------------------- */
let ac, noise; export const sound = { on: true };
export function wake() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); noise ??= (() => { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })(); } catch { /* no sound, still fun */ } }
export function tone(from, to, long, { type = 'sine', gain = 0.06, wait = 0 } = {}) {
  if (!ac || !sound.on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wait; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + long);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0003, t + long); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + long + 0.02);
}
export function hiss(long, { from = 3000, to = from, q = 0.8, gain = 0.05, wait = 0, kind = 'bandpass' } = {}) {
  if (!ac || !noise || !sound.on) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + wait; s.buffer = noise; s.loop = true; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + long);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0003, t + long); s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random()); s.stop(t + long + 0.02);
}
export const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch { /* fine */ } };
