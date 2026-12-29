// A small physics world for the hero: circles that fall, bounce, roll and pile up.
// It knows nothing about the page. press.js gives it sizes and draws the result.

const GRAVITY = 2400; // px per second squared
const DT = 1 / 120;
const MAX_SPEED = 2200;

export function createPile() {
  const bodies = [];
  let width = 0;
  let height = 0;
  let posts = []; // fixed circles that stand in for the big C
  let quiet = 0;

  const wake = () => { quiet = 0; };

  function resize(w, h, fixed, radius) {
    width = w;
    height = h;
    posts = fixed;
    for (const b of bodies) {
      b.r = radius;
      b.x = Math.min(Math.max(b.x, b.r), w - b.r);
      b.y = Math.min(b.y, h - b.r);
    }
    wake();
  }

  function add(body) {
    const b = { vx: 0, vy: 0, a: 0, w: 0, size: 0.35, ghost: 0.3, held: false, ...body };
    b.px = b.x;
    b.py = b.y;
    bodies.push(b);
    wake();
    return b;
  }

  function remove(b) {
    const i = bodies.indexOf(b);
    if (i >= 0) bodies.splice(i, 1);
    wake();
  }

  function separate(a, b, bFixed) {
    const reach = a.r * a.size + b.r * (bFixed ? 1 : b.size);
    let dx = a.x - b.x;
    const dy = a.y - b.y;
    let gap = Math.hypot(dx, dy);
    if (gap >= reach) return;
    if (gap < 0.01) { dx = 0.01; gap = 0.01; }
    const push = (reach - gap) / gap;
    const share = bFixed || b.held ? 1 : a.held ? 0 : 0.5;
    a.x += dx * push * share;
    a.y += dy * push * share;
    if (!bFixed) {
      b.x -= dx * push * (1 - share);
      b.y -= dy * push * (1 - share);
      b.touching = true;
    }
    a.touching = true;
  }

  function step() {
    for (const b of bodies) {
      b.touching = false;
      b.floor = false;
      b.size = Math.min(1, b.size + DT * 5);
      b.ghost = Math.max(0, b.ghost - DT);
      if (b.held) continue;
      b.vy += GRAVITY * DT;
      b.fall = b.vy;
      b.px = b.x;
      b.py = b.y;
      b.x += b.vx * DT;
      b.y += b.vy * DT;
    }

    for (let pass = 0; pass < 6; pass++) {
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        for (let j = i + 1; j < bodies.length; j++) separate(a, bodies[j], false);
        if (a.held) continue;
        if (!a.ghost) for (const p of posts) separate(a, p, true);
        const r = a.r * a.size;
        a.x = Math.min(Math.max(a.x, r), width - r);
        if (a.y > height - r) { a.y = height - r; a.floor = true; a.touching = true; }
      }
    }

    let moving = false;
    for (const b of bodies) {
      if (b.held) { moving = true; continue; }
      b.vx = (b.x - b.px) / DT;
      b.vy = (b.y - b.py) / DT;
      if (b.floor && b.fall > 320) b.vy = -b.fall * 0.32; // only hard landings bounce
      const speed = Math.hypot(b.vx, b.vy);
      if (speed > MAX_SPEED) { b.vx *= MAX_SPEED / speed; b.vy *= MAX_SPEED / speed; }
      if (b.touching) {
        b.vx *= 0.975;
        b.w = b.floor ? b.vx / b.r : b.w * 0.96;
      }
      b.a += b.w * DT;
      if (speed > 16 || b.size < 1) moving = true;
    }
    quiet = moving ? 0 : quiet + 1;
  }

  const asleep = () => quiet > 30;

  // Run ahead without drawing, for the first paint and for reduced motion.
  function settle() {
    for (let i = 0; i < 1800 && !asleep(); i++) step();
  }

  return { bodies, add, remove, resize, step, settle, asleep, wake, DT };
}
