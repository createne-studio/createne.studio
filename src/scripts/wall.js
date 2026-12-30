// A wall of small physical tiles. Something draws a tiny picture (one dot per tile); the graphics card turns every dot into a tile
// with an edge, a shadow and a height, presses them in under the pointer, and sends waves across when something happens.
import { calm } from './run.js';

const VERT = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';
const FRAG = `precision highp float;
uniform vec2 res, grid, ptr, slot; uniform float cell, time, touch, front, hush; uniform vec3 bg, was; uniform sampler2D tex; uniform vec4 ring[5];
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float tile(vec2 p, float s) { vec2 q = abs(p) - s + .16; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .16; }
void main() {
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y), id = floor(p / cell), f = p / cell - id - .5, at = (id + .5) * cell;
  vec4 dot4 = texture2D(tex, (id + .5) / grid); vec3 pic = dot4.rgb; float rnd = hash(id);
  float on = smoothstep(.05, .16, distance(pic, bg));
  // the wave that carries a new colour out from the slot
  float far = distance(at, slot) / cell, edge = front - far - rnd * 5., lit = smoothstep(0., 1.5, edge), rim = exp(-abs(edge - 1.) * .32) * step(front, 9000.);
  vec3 base = mix(was, bg, lit); vec3 col = mix(base, pic, on * lit);
  // height: pictures stand up, the pointer presses down, rings roll through
  float h = on * lit * .85 + .1 * sin(id.x * .33 + time * .8) * sin(id.y * .29 - time * .6) + rim * 1.1;
  float d = distance(at, ptr) / cell; float push = exp(-d * d / 26.) * touch; h -= push * 1.25; h += exp(-pow(d - 8.5, 2.) / 7.) * touch * .5;
  for (int i = 0; i < 5; i++) { float r = distance(id + .5, ring[i].xy), a = ring[i].z; h += exp(-pow(r - a * 34., 2.) / 9.) * ring[i].w * max(0., 1. - a) * 1.6; }
  h = clamp(h, -1.2, 1.8);
  // seen from slightly below the middle, so tall tiles lean away from it
  vec2 lean = (at / res - vec2(.5, .62)) * h * .16; float size = .435 + h * .022;
  float face = tile(f - lean, size), side = min(tile(f - lean * .5, size), tile(f, size)), aa = 1.4 / cell;
  vec3 deep = base * .4, wall = mix(deep, col * .55, .6), top = col * (.93 + h * .07);
  vec2 n = (f - lean) / size; float bevel = smoothstep(.62, 1., max(abs(n.x), abs(n.y)));
  float light = dot(n, normalize(vec2(-.55, -.85))); top += bevel * light * (.16 + .1 * dot(top, vec3(.3, .6, .1)));
  top *= .96 + .05 * smoothstep(.9, -.6, n.y) + rnd * .04;
  float sheen = pow(.5 + .5 * sin((id.x + id.y * .7) * .06 - time * .55), 30.); top *= 1. + sheen * .1; top = mix(top, vec3(1.), rim * .6 + sheen * .05); top *= 1. - push * .16;
  vec3 c = deep * (1. - .35 * smoothstep(.1, -.5, side)); c = mix(c, wall, smoothstep(aa, -aa, side)); c = mix(c, top, smoothstep(aa, -aa, face));
  gl_FragColor = vec4(c * hush, 1.);
}`;

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

// No WebGL on this device? The same tiny picture, simply stretched. No bevels, but the game still works.
function plain(canvas, { size, draw, color }) {
  const c = canvas.getContext('2d'); if (!c) return null; let cols = 0, rows = 0, cell = size, W = 0, H = 0, seen = false, last = 0; canvas.classList.add('plain');
  const me = {
    plain: true, get cols() { return cols; }, get rows() { return rows; }, get cell() { return cell; }, color, was: color, front: 1e4, slot: [0.7, 0.45], ptr: [-999, -999], time: 0, ring() {}, frame,
    flood(next, point, then) { me.due?.(); me.was = me.color; me.color = next; me.front = calm ? 1e4 : 0; if (then) { me.far = Math.hypot(point[0] - me.slot[0] * canvas.clientWidth, point[1] - me.slot[1] * canvas.clientHeight) / cell; const late = setTimeout(() => me.due?.(), 2600); me.due = () => { clearTimeout(late); me.due = null; then(); }; } frame(0); if (calm) me.due?.(); },
  };
  function frame(dt) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; if (w !== W || h !== H) { W = w; H = h; cols = Math.max(12, Math.round(w / size)); cell = w / cols; rows = Math.ceil(h / cell); canvas.width = cols; canvas.height = rows; canvas.parentElement.style.setProperty('--cell', `${cell}px`); }
    me.time += dt; if (me.front < 1e4) { me.front += (me.real ?? dt) * (46 + me.front * 1.1); me.real = null; if (me.due && me.front > me.far) me.due(); if (me.front > cols * 1.6 + rows) { me.front = 1e4; me.was = me.color; } }
    c.fillStyle = me.was; c.fillRect(0, 0, cols, rows); c.save(); if (me.front < 1e4) { c.beginPath(); c.arc(me.slot[0] * cols, me.slot[1] * rows, me.front, 0, 7); c.clip(); } c.fillStyle = me.color; c.fillRect(0, 0, cols, rows); draw(c, cols, rows, dt, me); c.restore();
  }
  // The game may slow down on a slow phone, but the wave keeps real time: the words are waiting for it
  const loop = (t) => { if (!seen) return; requestAnimationFrame(loop); const gap = t - last; if (gap < 30) return; last = t; me.real = Math.min(0.4, gap / 1000); frame(Math.min(0.05, gap / 1000)); };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting && !calm; if (e.isIntersecting && calm) frame(0); if (seen && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(canvas); if (calm) new ResizeObserver(() => frame(0)).observe(canvas);
  return me;
}

// draw(ctx, cols, rows, dt, me) paints the tiny picture. Returns null only if the device can't draw at all.
export function wall(canvas, { size = 15, draw, color = '#0c0c0c' }) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return plain(canvas, { size, draw, color });
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  let u, small = document.createElement('canvas'), c = small.getContext('2d', { willReadFrequently: true }), cols = 0, rows = 0, cell = size, sharp = Math.min(1.5, devicePixelRatio || 1), W = 0, H = 0;
  function boot() {
    const p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'wall'); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    u = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(p, k)) }); W = 0;
  }
  try { boot(); } catch (e) { console.warn('wall is off:', e.message); return null; }
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault()); canvas.addEventListener('webglcontextrestored', boot);

  const me = {
    get cols() { return cols; }, get rows() { return rows; }, get cell() { return cell; }, color, was: color, front: 1e4, slot: [0.7, 0.45], ptr: [-999, -999], touch: 0, hush: 1, rings: [], time: 0,
    ring(x, y, power = 1) { me.rings.push([x, y, 0, power]); if (me.rings.length > 5) me.rings.shift(); },
    // Pour a new colour out of the slot. `then` runs when the wave reaches a point (in pixels)
    flood(next, point, then) {
      me.due?.(); me.was = me.color; me.color = next; me.front = calm ? 1e4 : 0; if (calm) frame(0); if (!then) return;
      const far = Math.hypot(point[0] - me.slot[0] * canvas.clientWidth, point[1] - me.slot[1] * canvas.clientHeight) / cell + 6; const late = setTimeout(() => me.due?.(), 2600); me.due = () => { clearTimeout(late); me.due = null; then(); }; me.far = far; if (calm) me.due();
    },
    frame,
  };
  function frame(dt) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (w !== W || h !== H) { W = w; H = h; canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp); gl.viewport(0, 0, canvas.width, canvas.height); cols = Math.max(12, Math.round(w / size)); cell = w / cols; rows = Math.ceil(h / cell); small.width = cols; small.height = rows; }
    me.time += dt; if (me.front < 1e4) { me.front += (me.real ?? dt) * (46 + me.front * 1.1); me.real = null; if (me.due && me.front > me.far) me.due(); if (me.front > cols * 1.6 + rows) { me.front = 1e4; me.was = me.color; } }
    for (const r of me.rings) r[2] += dt * 0.95; me.rings = me.rings.filter((r) => r[2] < 1);
    c.fillStyle = me.color; c.fillRect(0, 0, cols, rows); draw(c, cols, rows, dt, me);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, small);
    gl.uniform2f(u.res, canvas.width, canvas.height); gl.uniform2f(u.grid, cols, rows); gl.uniform1f(u.cell, cell * sharp); gl.uniform1f(u.time, me.time); gl.uniform1f(u.front, me.front); gl.uniform1f(u.hush, me.hush);
    gl.uniform2f(u.ptr, me.ptr[0] * sharp, me.ptr[1] * sharp); gl.uniform1f(u.touch, me.touch); gl.uniform2f(u.slot, me.slot[0] * canvas.width, me.slot[1] * canvas.height); gl.uniform3fv(u.bg, rgb(me.color)); gl.uniform3fv(u.was, rgb(me.was));
    const flat = new Float32Array(20); me.rings.forEach((r, i) => flat.set(r, i * 4)); gl.uniform4fv(u.ring, flat); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Runs only while you can see it. A slow phone gets fewer dots, then half the frames.
  let seen = false, last = 0, slow = 0, skip = false, odd = false;
  const loop = (t) => { if (!seen) return; requestAnimationFrame(loop); const gap = t - last; if (skip && (odd = !odd)) return; last = t; slow = gap > (skip ? 40 : 24) ? slow + 1 : Math.max(0, slow - 1); if (slow > 30) { slow = 0; if (sharp > 1) { sharp = Math.max(1, sharp - 0.25); W = 0; } else skip = true; } me.touch += ((me.held ? 1 : 0) - me.touch) * Math.min(1, gap / 120); me.real = Math.min(0.4, gap / 1000); frame(Math.min(0.05, gap / 1000)); };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); if (calm) { frame(0.016); new ResizeObserver(() => frame(0)).observe(canvas); seen = false; } else requestAnimationFrame(loop); } }).observe(canvas);
  canvas.addEventListener('pointermove', (e) => { const b = canvas.getBoundingClientRect(); me.ptr = [e.clientX - b.left, e.clientY - b.top]; me.held = true; }); canvas.addEventListener('pointerleave', () => { me.held = false; });
  return me;
}
