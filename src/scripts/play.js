// Runs any game full size: menu, countdown, controls, result, sharing.
import { GAMES } from '../games/all.js';
import { beep, wakeSound, setLoud, onTop, mix } from '../games/kit.js';
import { fit, calm } from './run.js';

export function cabinet(root, { look = null, onEnd, onLeave } = {}) {
  const game = GAMES[root.dataset.game], $ = (q) => root.querySelector(q), canvas = $('canvas.stage');
  const STEP = 1 / 60, best = `best-${game.id}`;
  const me = { look, state: 'idle' };
  let g = game.start({ level: 1 }), input = {}, clock = 0, owed = 0, last = 0, seen = null, on = false, fresh = true;
  const view = () => ({ w: canvas.clientWidth, h: canvas.clientHeight });
  const paint = () => { const { c, w, h } = fit(canvas); if (w && h) game.paint(c, { w, h }, g, me.look); };
  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };
  const set = (q, v) => { const el = $(q); if (el && el.textContent !== String(v)) el.textContent = v; };

  function tick() {
    if (me.state === 'count') {
      const before = Math.ceil(clock); clock -= STEP; const now = Math.ceil(clock);
      if (now !== before) now > 0 ? beep(440, 440, 0.1) : beep(880, 880, 0.25);
      set('.clock', now > 0 ? now : 'go'); if (clock <= 0) me.state = 'play';
      return;
    }
    const events = game.step(g, me.state === 'play' ? input : game.pilot(g), STEP, view());
    input.flick = input.tap = null;
    if (me.state === 'play') {
      for (const e of events) game.noise[e]?.(g);
      const hud = game.hud(g);
      set('.you b', hud.you); if (hud.them != null) set('.them b', hud.them);
      set('.clock', hud.left != null ? Math.max(0, Math.ceil(hud.left)) : hud.note); set('.note', hud.left != null ? hud.note ?? '' : '');
      if (game.over(g)) finish();
    } else if (game.over(g)) g = game.start({ level: 1 });
  }
  function frame(now) {
    if (!on) return;
    owed += Math.min(0.1, (now - last) / 1000); last = now;
    const still = me.state === 'over' || (me.state === 'idle' && calm);
    while (owed >= STEP) { if (!still) tick(); owed -= STEP; }
    if (!still || fresh) { paint(); fresh = false; }
    requestAnimationFrame(frame);
  }

  me.play = () => {
    wakeSound();
    const level = root.querySelector('input[name=rival]:checked'); g = game.start({ level: level ? +level.value : 1 });
    input = {}; me.state = 'count'; clock = game.id === 'tangkap' ? 3 : 1; root.dataset.state = 'on';
    set('.you b', 0); set('.them b', 0); set('.clock', Math.ceil(clock)); set('.note', '');
    $('.start').hidden = $('.finish').hidden = true; canvas.focus({ preventScroll: true });
  };
  function finish() {
    const r = game.result(g), n = game.score(g), dare = +root.dataset.beat || 0, old = +(read(best) || 0);
    me.state = 'over'; root.dataset.state = 'over'; fresh = true;
    const won = dare ? n > dare : r.won;
    set('.finish h2', r.title); set('.finish .line', r.line);
    set('.finish .nudge', dare ? (n > dare ? `you beat the ${dare.toLocaleString('en')} you were sent. send it back.` : `you were sent ${dare.toLocaleString('en')}. ${(dare - n + 1).toLocaleString('en')} short.`) : n > old && old ? `new personal best. the old one was ${old.toLocaleString('en')}.` : r.nudge);
    if (n > old) keep(best, n);
    $('.voucher').hidden = !won; if (r.level != null) root.querySelector(`input[name=rival][value="${r.level}"]`).checked = true;
    set('.share', 'dare a friend'); $('.finish').hidden = false; $('.again').focus({ preventScroll: true });
    won ? beep(500, 1500, 0.5) : beep(400, 120, 0.5); onEnd?.(n);
  }

  /* one thumb: down, move, up. The game decides whether that's a drag, a hold or a flick */
  const at = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  let trail = [];
  canvas.addEventListener('pointerdown', (e) => { if (root.dataset.state !== 'on') return; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch { /* already gone */ } const [x, y] = at(e); input.down = true; input.x = x; input.y = y; input.keys = 0; trail = [[x, y, e.timeStamp]]; });
  canvas.addEventListener('pointermove', (e) => { const [x, y] = at(e); input.x = x; input.y = y; if (input.down) { trail.push([x, y, e.timeStamp]); if (trail.length > 30) trail.splice(1, 1); } });
  const up = (e) => {
    if (!input.down) return; input.down = false; const [x, y] = at(e), first = trail[0], recent = trail.filter((p) => e.timeStamp - p[2] < 90), from = recent[0] ?? trail.at(-1) ?? first, dt = Math.max(12, e.timeStamp - from[2]) / 1000;
    if (e.type === 'pointerup') input.flick = { x, y, vx: (x - from[0]) / dt, vy: (y - from[1]) / dt, moved: Math.hypot(x - first[0], y - first[1]) };
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const arrows = { ArrowLeft: -1, ArrowRight: 1, a: -1, d: 1 };
  addEventListener('keydown', (e) => { if (root.dataset.state !== 'on') return; if (arrows[e.key]) { e.preventDefault(); input.keys = arrows[e.key]; if (!e.repeat) input.tap = arrows[e.key]; } if (e.key === ' ') { e.preventDefault(); if (!e.repeat) { input.down = true; input.tap = 'throw'; } } if (e.key === 'Escape') me.menu(); });
  addEventListener('keyup', (e) => { if (arrows[e.key] === input.keys) { input.keys = 0; input.x = null; } if (e.key === ' ') input.down = false; });

  me.menu = () => { me.state = 'idle'; root.dataset.state = 'idle'; g = game.start({ level: 1 }); $('.finish').hidden = true; $('.start').hidden = false; };
  $('.go').addEventListener('click', me.play); $('.again').addEventListener('click', me.play); $('.back')?.addEventListener('click', () => { me.menu(); onLeave?.(); }); $('.leave')?.addEventListener('click', () => { me.menu(); onLeave?.(); });
  $('.mute').addEventListener('click', (e) => { const loud = e.currentTarget.getAttribute('aria-pressed') !== 'true'; setLoud(loud); e.currentTarget.setAttribute('aria-pressed', loud); e.currentTarget.textContent = loud ? 'sound on' : 'sound off'; });
  $('.share')?.addEventListener('click', async (e) => {
    const n = game.score(g), url = `${location.origin}/play/${game.id}/?beat=${n}`, text = `i got ${n.toLocaleString('en')} ${game.unit} in ${game.id}. beat that:`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); } catch { /* changed their mind */ } return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); e.target.textContent = 'copied. now paste it to them'; } catch { e.target.textContent = url; }
  });

  // Put a brand on it, or take it off with null.
  const plain = root.getAttribute('style');
  me.dress = (next) => {
    me.look = next; root.setAttribute('style', plain); const bar = $('.presents'), pic = bar.querySelector('canvas');
    bar.hidden = !next || (!next.name && !next.logo);
    if (next) {
      const dark = mix(next.main, '#000000', 0.62); root.style.setProperty('--ink', dark); root.style.setProperty('--key', next.main); root.style.setProperty('--onkey', onTop(next.main)); root.style.setProperty('--paper', '#ffffff'); root.style.setProperty('--bg', next.b);
      pic.hidden = !next.logo; bar.querySelector('b').textContent = next.logo ? '' : next.name; bar.style.background = next.logo?.plate ?? next.main; bar.style.color = onTop(next.main);
      if (next.logo) { pic.width = next.logo.width; pic.height = next.logo.height; pic.getContext('2d').drawImage(next.logo, 0, 0); pic.setAttribute('aria-label', next.name || 'your logo'); }
    }
    me.paint();
  };
  me.paint = () => { fresh = true; if (!on) paint(); };
  new ResizeObserver(() => { fresh = true; paint(); }).observe(canvas);
  new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; if (on) { last = performance.now(); requestAnimationFrame(frame); } }).observe(canvas);
  document.fonts?.load(`20px ${game.font}`).catch(() => {}).then(() => { fresh = true; paint(); });
  seen = +new URLSearchParams(location.search).get('beat');
  if (seen > 0 && seen < 1e7 && root.dataset.dare !== undefined) { root.dataset.beat = Math.round(seen); const el = $('.dare'); el.hidden = false; el.textContent = `someone sent you ${Math.round(seen).toLocaleString('en')} ${game.unit}. beat it.`; }
  return me;
}
