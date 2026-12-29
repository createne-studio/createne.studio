// Shared helpers: size a canvas, and run a drawing only while it's on screen.
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function fit(canvas) {
  const d = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
  const c = canvas.getContext('2d');
  c.setTransform(d, 0, 0, d, 0, 0);
  return { c, w, h };
}

export function run(canvas, tick, paint) {
  const STEP = 1 / 60;
  let on = false, last = 0, owed = 0;
  const frame = (now) => {
    if (!on) return;
    owed += Math.min(0.1, (now - last) / 1000); last = now;
    while (owed >= STEP) { tick(STEP); owed -= STEP; }
    paint();
    requestAnimationFrame(frame);
  };
  new ResizeObserver(() => paint()).observe(canvas);
  if (calm) return;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === on) return;
    on = e.isIntersecting;
    if (on) { last = performance.now(); requestAnimationFrame(frame); }
  }).observe(canvas);
}
