// Bunga api. Dusk in a kampung by the river. Run your finger along the pelita, the gate spells the brand in fire,
// then you get a sparkler and the whole sky to write on.
import * as T from 'three';
import { seeded, world } from './build.js';
import { buzz, hiss, tone, wake } from './stage.js';

const SLOTS = 16, WRITE_Z = 3.4, MAX = 3200;
const SKY = `
uniform float night; uniform float time; uniform vec3 M;
vec3 sky(vec3 d) {
  float h = max(d.y, 0.);
  vec3 low = mix(vec3(1.,.34,.20), vec3(.17,.055,.17), night), mid = mix(vec3(.30,.085,.30), vec3(.026,.020,.095), night), top = mix(vec3(.035,.035,.16), vec3(.004,.007,.034), night);
  vec3 c = mix(low, mid, smoothstep(.0, .19, h)); c = mix(c, top, smoothstep(.12, .55, h));
  vec3 m = normalize(M), cut = normalize(M + vec3(.017, .019, 0.)); float a = dot(d, m), b = dot(d, cut);
  c += vec3(1.,.86,.62) * 1.5 * smoothstep(.99950, .99957, a) * (1. - smoothstep(.99950, .99959, b)) + vec3(.9,.62,.4) * .16 * pow(max(a, 0.), 420.);
  return c;
}`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const quad = (w, h, sx = 1, sy = 1) => new T.PlaneGeometry(w, h, sx, sy);

function village() {
  const w = world(), rnd = seeded(9), box = (x, y, z) => new T.BoxGeometry(x, y, z), WOOD = '#4a2c22', DARK = '#2b1a1c', ROOF = '#3a2430';
  const roof = (p, wide, tall, deep, color) => { const g = new T.CylinderGeometry(1, 1, 1, 3); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI); g.translate(0, 0.5, 0); g.scale(wide / 1.732, tall / 1.5, deep); w.add(g, color, { p }); };
  const house = (p, turn, size) => w.group(p, turn, size, () => {
    for (const x of [-1.5, -0.5, 0.5, 1.5]) for (const z of [-0.9, 0.9]) w.add(box(0.13, 1, 0.13), DARK, { p: [x, 0.5, z] });
    w.add(box(3.4, 0.12, 2.2), DARK, { p: [0, 1.02, 0] }); w.add(box(3.1, 1.15, 1.9), WOOD, { p: [0, 1.65, 0] });
    for (let i = 0; i < 9; i++) w.add(box(0.025, 1.12, 0.02), DARK, { p: [-1.45 + i * 0.3625, 1.65, 0.955] });
    for (const x of [-1.05, 0.02, 1.05]) { w.add(box(0.5, 0.62, 0.04), '#ffb04a', { p: [x, 1.7, 0.97], glow: 1 }); w.add(box(0.03, 0.62, 0.06), DARK, { p: [x, 1.7, 0.99] }); w.add(box(0.56, 0.05, 0.07), DARK, { p: [x, 1.38, 0.99] }); }
    roof([0, 2.15, 0], 4.1, 1.5, 2.7, ROOF); w.add(box(0.1, 0.5, 0.05), '#6b4638', { p: [-0.13, 3.62, 1.36], r: [0, 0, -0.45] }); w.add(box(0.1, 0.5, 0.05), '#6b4638', { p: [0.13, 3.62, 1.36], r: [0, 0, 0.45] });
    for (let i = 0; i < 5; i++) w.add(box(0.8, 0.06, 0.2), WOOD, { p: [0.02, 0.9 - i * 0.2, 1.25 + i * 0.17] });
  });
  const palm = (x, z, tall, lean) => { let px = x, py = 0; const n = 7; for (let i = 0; i < n; i++) { const a = lean * (i / n); w.add(new T.CylinderGeometry(0.085 - i * 0.006, 0.1 - i * 0.006, tall / n + 0.05, 6), '#3b2a2c', { p: [px + Math.sin(a) * tall / n / 2, py + tall / n / 2, z], r: [0, 0, -a] }); px += (Math.sin(a) * tall) / n; py += (Math.cos(a) * tall) / n; }
    for (let i = 0; i < 10; i++) { const g = quad(0.34, 1.9, 1, 5), pos = g.attributes.position; for (let j = 0; j < pos.count; j++) { const t = (pos.getY(j) + 0.95) / 1.9; pos.setXYZ(j, pos.getX(j) * (0.25 + 1.5 * t * (1 - t) * 2), 0.42 * Math.sin(t * 2.2) - t * t * 0.95, t * 1.75); } w.add(g, i % 2 ? '#1d3b35' : '#234a3b', { p: [px, py, z], r: [0, (i / 10) * 6.283 + x, 0], shake: 0.1 }); w.add(g.clone().scale(-1, 1, 1), '#1a332f', { p: [px, py - 0.004, z], r: [0, (i / 10) * 6.283 + x, 0] }); } };
  // the far bank
  const bank = new T.BoxGeometry(70, 0.7, 22, 34, 1, 8), bp = bank.attributes.position; for (let i = 0; i < bp.count; i++) if (bp.getY(i) > 0) bp.setY(i, 0.12 + Math.sin(bp.getX(i) * 0.7) * 0.1 + Math.sin(bp.getZ(i) * 1.1 + bp.getX(i)) * 0.09); w.add(bank, '#1f3330', { p: [0, 0, -20], shake: 0.12 });
  house([-3.3, 0.12, -11.4], 0.32, 1.12); house([3.9, 0.12, -12.6], -0.28, 1.2); house([0.3, 0.3, -17], 0.05, 1.05); house([-10.5, 0.2, -14], 0.5, 1.15); house([11.5, 0.2, -13.5], -0.5, 1.1);
  palm(-1.2, -11.8, 4.7, 0.42); palm(1.75, -13.6, 5.6, -0.3); palm(6.6, -11.4, 4.9, 0.5); palm(-6.3, -12.4, 5.4, -0.45); palm(-8.2, -11, 4.2, 0.3); palm(9, -12, 5.2, -0.3); palm(15, -14, 5.6, 0.3); palm(-14.5, -13, 5, 0.35);
  for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * 34, s = 0.25 + rnd() * 0.5; w.add(new T.IcosahedronGeometry(s, 0), i % 3 ? '#1b3a33' : '#24443a', { p: [x, 0.2, -9.5 - rnd() * 1.4], s: [1.3, 0.8, 1], shake: 0.12 }); }
  // the jetty under your feet
  for (let i = 0; i < 20; i++) w.add(box(2.3 + (rnd() - 0.5) * 0.12, 0.07, 0.36), i % 3 ? '#3f2a24' : '#36231f', { p: [(rnd() - 0.5) * 0.05, 0.3, 7.3 - i * 0.4], r: [0, (rnd() - 0.5) * 0.02, 0], shake: 0.12 });
  for (const x of [-1.02, 1.02]) for (const z of [0, 2, 4, 6]) w.add(new T.CylinderGeometry(0.06, 0.07, 1.2, 6), DARK, { p: [x, -0.2, z] });
  return w;
}

export function make({ renderer, demo, look, say, calm }) {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.1, 90), lights = Array.from({ length: SLOTS }, () => new T.Vector4(0, -50, 0, 0)), tint = Array.from({ length: SLOTS }, () => new T.Vector3(1, 0.55, 0.2));
  const u = { night: { value: 0 }, time: { value: 0 }, L: { value: lights }, C: { value: tint }, win: { value: 0 }, M: { value: new T.Vector3(0, 0.445, -1) }, px: { value: 1 }, fade: { value: 1 }, hot: { value: new T.Color('#ffd27a') } };
  // sky
  const dome = new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; ${SKY} float h1(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    void main() { vec3 n = normalize(d), c = sky(n); vec2 g = vec2(atan(n.x, -n.z) * 26., n.y * 34.), i = floor(g), f = fract(g) - .5; float r = h1(i); vec2 o = vec2(h1(i + 7.), h1(i + 13.)) - .5;
      c += vec3(.9,.92,1.) * step(.78, r) * smoothstep(.09, .0, length(f - o * .7)) * (.35 + .65 * night) * smoothstep(.12, .4, n.y) * (.65 + .35 * sin(time * (1. + r * 3.) + r * 40.)); gl_FragColor = vec4(c, 1.); ${OUT} }` })); scene.add(dome);
  // everything solid, lit by the lamps you've lit
  const land = village(), poles = world(); let gateMesh = null;
  const stuff = new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: `attribute vec3 color; attribute float glow; varying vec3 c; varying float far; uniform vec4 L[${SLOTS}]; uniform vec3 C[${SLOTS}]; uniform float night; uniform float win;
    void main() { vec4 w = modelMatrix * vec4(position, 1.); vec3 n = normalize(mat3(modelMatrix) * normal); vec3 l = mix(vec3(.62,.34,.44), vec3(.10,.085,.22), night) * (.55 + .45 * n.y) + mix(vec3(.9,.38,.3), vec3(.09,.08,.2), night) * max(dot(n, normalize(vec3(.3,.35,-.6))), 0.) * .8;
      for (int i = 0; i < ${SLOTS}; i++) { vec3 v = L[i].xyz - w.xyz; float q = dot(v, v); l += C[i] * L[i].w * (.35 + .65 * max(dot(n, v) / sqrt(q + .01), 0.)) / (1. + q * .55); }
      c = color * l * 1.25 + color * glow * win * 2.6; far = length(w.xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 c; varying float far; ${SKY} void main() { vec3 f = sky(vec3(0., .05, -1.)); gl_FragColor = vec4(mix(c, f, smoothstep(11., 46., far) * .62), 1.); ${OUT} }` });
  // pelita on bamboo, both sides of the jetty
  const rail = []; for (let i = 0; i < 6; i++) for (const x of [-1.32, 1.32]) { const z = 4.1 - i * 0.72, y = 1.42 - (i % 2) * 0.12; rail.push([x, y + 0.13, z]); land.add(new T.CylinderGeometry(0.028, 0.034, y + 0.5, 6), '#8a6a3f', { p: [x, y / 2 - 0.25, z], r: [0, 0, x * 0.02] }); land.add(new T.CylinderGeometry(0.062, 0.075, 0.15, 8), '#a9764a', { p: [x, y, z] }); land.add(new T.CylinderGeometry(0.02, 0.03, 0.05, 6), '#6b4a30', { p: [x, y + 0.095, z] }); }
  scene.add(new T.Mesh(land.done(), stuff));
  // the river: the sky upside down, plus a long shaky streak for every light
  const river = new T.Mesh(quad(90, 40), new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 w; void main() { vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 w; uniform vec4 L[${SLOTS}]; uniform vec3 C[${SLOTS}]; ${SKY}
    void main() { vec3 v = normalize(w - cameraPosition); float k = 1. / (1. + length(w - cameraPosition) * .05);
      vec2 s = vec2(sin(w.x * 2.1 + time * .8 + sin(w.z * 1.7)) + .5 * sin(w.x * 5.3 - w.z * 3.1 + time * 1.7), cos(w.z * 3.1 - time * 1.1 + sin(w.x * .9 + time * .3) * 1.6) + .7 * sin(w.z * 7.3 + sin(w.x * 1.7) * 2.2 + time * 1.9)); vec3 n = normalize(vec3(s.x * .018, 1., s.y * .045 * k + .0));
      vec3 r = reflect(v, n); r.y = abs(r.y); vec3 c = sky(r) * mix(.62, .5, night); c *= mix(.30, 1., smoothstep(.10, .34, r.y + s.y * .012)); // the far bank is dark in the water too
      for (int i = 0; i < ${SLOTS}; i++) { vec3 t = normalize(L[i].xyz - w); vec2 a = vec2((r.x / -r.z) - (t.x / -t.z), r.y - t.y); float g = exp(-a.x * a.x * 150. - a.y * a.y * 5.); c += C[i] * L[i].w * g * 1.5 * step(L[i].z, w.z + .3); }
      gl_FragColor = vec4(c, 1.); ${OUT} }` })); river.rotation.x = -Math.PI / 2; river.position.z = -6; scene.add(river);

  /* flames ------------------------------------------------------------------ */
  let lamps = [], flames, spots = []; const gate = new T.Group(); scene.add(gate);
  const flameMat = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation,
    vertexShader: 'attribute float lit; attribute float big; attribute float seed; varying float l; varying float s; uniform float px; void main() { l = lit; s = seed; vec4 m = modelViewMatrix * vec4(position, 1.); gl_PointSize = big * px / -m.z; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying float l; varying float s; uniform float time; void main() { vec2 p = gl_PointCoord * 2. - 1.; p.y = -p.y; float t = time * 7. + s * 50., f = .82 + .18 * sin(t) * sin(t * .73 + 1.); 
      float r = length(p); vec3 c = vec3(.10,.10,.17) * smoothstep(.20, .12, r) * (1. - l);
      p.x += sin(t * .6 + p.y * 4.) * .05 * (p.y + .3); float y = (p.y + .22) / (.78 * f), w = .23 * sqrt(max(1. - y, 0.)) * smoothstep(-.12, .30, y) + .002; float body = smoothstep(w, w * .35, abs(p.x)) * smoothstep(-.08, .06, y) * step(y, 1.);
      c += l * (mix(vec3(1.,.36,.05), vec3(1.,.93,.66), body * smoothstep(.95, .1, y)) * body * 1.15 + vec3(1.,.42,.10) * exp(-r * r * 6.) * .5 * f); gl_FragColor = vec4(c, 1.); }` });
  function letters(text) { // one lamp for every pixel of a tiny pixel font
    const el = document.createElement('canvas'), c = el.getContext('2d', { willReadFrequently: true }); el.width = 220; el.height = 12; const out = [], bits = text.toUpperCase().split(/\s+/), lines = []; c.font = '8px Silkscreen'; c.textBaseline = 'top';
    for (const b of bits) { const last = lines.at(-1); if (last && c.measureText(`${last} ${b}`).width <= (wideView ? 58 : 38)) lines[lines.length - 1] = `${last} ${b}`; else lines.push(b); }
    let wide = 0; const rows = lines.slice(0, 3).map((l) => { c.clearRect(0, 0, 220, 12); c.fillStyle = '#fff'; c.fillText(l, 1, 1); const d = c.getImageData(0, 0, 220, 12).data, at = []; let a = 999, b = 0; for (let y = 0; y < 12; y++) for (let x = 0; x < 220; x++) if (d[(y * 220 + x) * 4 + 3] > 120) { at.push([x, y]); a = Math.min(a, x); b = Math.max(b, x); } wide = Math.max(wide, b - a + 1); return { at, a, b }; });
    let top = 0; for (const { at, a, b } of rows) { const y0 = Math.min(...at.map((p) => p[1])), y1 = Math.max(...at.map((p) => p[1])); for (const [x, y] of at) out.push([x - (a + b) / 2, -(top + y - y0)]); top += y1 - y0 + 4; } return { out, wide, tall: top - 3 };
  }
  let wideView = false, drop = 0;
  function dress(l) {
    look = l; const { out, wide, tall } = letters(look?.name || 'selamat hari raya'), room = wideView ? 6.4 : 3.9, c = Math.min(room / Math.max(wide, 18), wideView ? 0.2 : 0.17), y0 = (wideView ? 3.62 : 4.75) + (tall * c) / 2; lamps = [];
    out.forEach(([x, y]) => lamps.push({ p: [x * c, y0 + y * c, 0], big: c * 3.1, lit: 0, want: 0, wait: 0, gate: true })); rail.forEach((p) => lamps.push({ p, big: 0.62, lit: 0, want: 0, wait: 0, gate: false }));
    const n = lamps.length, g = new T.BufferGeometry(), f = (k, s) => { const a = new Float32Array(n * s); lamps.forEach((o, i) => (s === 3 ? a.set(o.p, i * 3) : (a[i] = k(o, i)))); return new T.BufferAttribute(a, s); }; g.setAttribute('position', f(null, 3)); g.setAttribute('lit', f(() => 0, 1)); g.setAttribute('big', f((o) => o.big, 1)); g.setAttribute('seed', f((_, i) => (i * 0.618) % 1, 1));
    flames?.geometry.dispose(); if (!flames) { flames = new T.Points(g, flameMat); flames.frustumCulled = false; scene.add(flames); } else flames.geometry = g;
    // a bamboo frame to hang them on
    const w = world(), W = (Math.max(wide, 18) * c) / 2 + 0.3, B = y0 - tall * c - 0.26, H = y0 + 0.34, bam = (x, y, long, turn, r = 0.035) => w.add(new T.CylinderGeometry(r, r * 1.08, long, 6), '#8f6f42', { p: [x, y, -0.06], r: [0, 0, turn], shake: 0.1 });
    for (const s of [-1, 1]) { bam(s * W, H / 2 - 0.3, H + 0.9, 0, 0.06); bam(s * (W + 0.2), H * 0.42, H * 0.95, s * -0.06, 0.03); } bam(0, H, W * 2 + 0.5, Math.PI / 2, 0.045); bam(0, B, W * 2 + 0.3, Math.PI / 2); bam(0, (H + B) / 2, W * 2, Math.PI / 2, 0.014); for (let i = 1; i < 6; i++) bam(-W + (i * W) / 3, (H + B) / 2, H - B, 0, 0.014);
    for (const s of [-1, 1]) bam((s * W) / 2, H + 0.32, W * 1.2, Math.PI / 2 - s * 0.55, 0.035);
    if (gateMesh) { gate.remove(gateMesh); gateMesh.geometry.dispose(); } gateMesh = new T.Mesh(w.done(), stuff); gate.add(gateMesh);
    aim(); if (state !== 'dusk') lamps.forEach((o) => { o.want = 1; });
  }

  /* the sparkler ------------------------------------------------------------ */
  const ink = new T.BufferGeometry(), inkPos = new Float32Array(MAX * 3), inkBorn = new Float32Array(MAX).fill(-99); ink.setAttribute('position', new T.BufferAttribute(inkPos, 3)); ink.setAttribute('born', new T.BufferAttribute(inkBorn, 1)); ink.setDrawRange(0, 0); let used = 0;
  const trail = new T.Points(ink, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, vertexShader: 'attribute float born; varying float a; varying float k; uniform float time; uniform float px; void main() { a = time - born; k = fract(position.x * 37.3 + position.y * 91.7); vec4 m = modelViewMatrix * vec4(position, 1.); gl_PointSize = (.17 + .10 * exp(-a * 3.)) * px / -m.z; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying float a; varying float k; uniform float time; uniform float fade; uniform vec3 hot; void main() { float r = length(gl_PointCoord * 2. - 1.); float tw = .78 + .22 * sin(time * 9. + k * 40.); vec3 c = vec3(1.,.95,.82) * exp(-r * r * 46.) * .75 + hot * exp(-r * r * 9.) * .16 + vec3(1.,.9,.7) * exp(-a * 5.) * exp(-r * r * 12.) * .5; gl_FragColor = vec4(c * tw * fade, 1.); }' })); trail.frustumCulled = false; trail.renderOrder = 5; scene.add(trail);
  const N = demo ? 160 : 320, bits = Array.from({ length: N }, () => ({ x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })), sp = new T.BufferGeometry(), spPos = new Float32Array(N * 6), spA = new Float32Array(N * 2); sp.setAttribute('position', new T.BufferAttribute(spPos, 3)); sp.setAttribute('a', new T.BufferAttribute(spA, 1));
  const sparks = new T.LineSegments(sp, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, vertexShader: 'attribute float a; varying float v; void main() { v = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float v; void main() { gl_FragColor = vec4(mix(vec3(1.,.45,.1), vec3(1.,.95,.75), v) * v, 1.); }' })); sparks.frustumCulled = false; sparks.renderOrder = 6; scene.add(sparks);
  const burst = document.createElement('canvas'); burst.width = burst.height = 256; { const c = burst.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 'rgba(255,255,255,1)'], [0.06, 'rgba(255,240,200,.95)'], [0.2, 'rgba(255,170,70,.3)'], [1, 'rgba(255,120,30,0)']].forEach(([p, v]) => g.addColorStop(p, v)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.translate(128, 128); const rnd = seeded(5); for (let i = 0; i < 64; i++) { c.rotate(rnd() * 6.28); const long = 34 + rnd() ** 2 * 88; c.strokeStyle = `rgba(255,${200 + rnd() * 50},${140 + rnd() * 90},${0.35 + rnd() * 0.5})`; c.lineWidth = 0.8 + rnd() * 1.4; c.beginPath(); c.moveTo(6, 0); c.lineTo(long, 0); c.stroke(); if (rnd() > 0.5) for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(long, 0); c.lineTo(long + Math.cos(j * 1.57 + 0.6) * 8, Math.sin(j * 1.57 + 0.6) * 8); c.stroke(); } } }
  const tip = new T.Mesh(quad(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(burst), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false })); tip.renderOrder = 7; tip.visible = false; scene.add(tip);
  const stick = new T.Mesh(new T.CylinderGeometry(0.008, 0.012, 1.25, 5), new T.MeshBasicMaterial({ color: '#b98a5a' })); stick.visible = false; stick.renderOrder = 4; scene.add(stick);

  /* fireworks over the roofs -------------------------------------------------- */
  const F = 3, P = demo ? 70 : 110, fw = new T.BufferGeometry(), dir = new Float32Array(F * P * 3), which = new Float32Array(F * P), rn = seeded(31); for (let i = 0; i < F * P; i++) { const a = rn() * 6.283, z = rn() * 2 - 1, r = Math.sqrt(1 - z * z), k = 0.82 + rn() * 0.25; dir.set([Math.cos(a) * r * k, z * k, Math.sin(a) * r * k], i * 3); which[i] = Math.floor(i / P); } fw.setAttribute('position', new T.BufferAttribute(dir, 3)); fw.setAttribute('which', new T.BufferAttribute(which, 1));
  const shots = { at: { value: Array.from({ length: F }, () => new T.Vector4(0, 0, 0, -99)) }, tone: { value: Array.from({ length: F }, () => new T.Color('#ffb347')) } };
  const boom = new T.Points(fw, new T.ShaderMaterial({ uniforms: { ...u, ...shots }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute float which; uniform vec4 at[${F}]; uniform vec3 tone[${F}]; uniform float time; uniform float px; varying vec3 c; void main() { vec4 o = at[int(which + .5)]; float t = time - o.w, up = .9; vec3 p; float a;
      if (t < up) { float k = clamp(t / up, 0., 1.); p = vec3(o.x, mix(1., o.y, 1. - (1. - k) * (1. - k)), o.z) + position * .06 - vec3(0., abs(position.y) * .9 * (1. - k), 0.); a = step(0., t) * .6; c = vec3(1.,.8,.5); }
      else { float s = t - up; p = o.xyz + position * 4.4 * (1. - exp(-s * 2.3)) - vec3(0., s * s * .34, 0.); a = exp(-s * 1.15) * step(s, 3.4) * 1.9; c = mix(vec3(1.), tone[int(which + .5)], smoothstep(0., .35, s)); a *= .6 + .4 * sin(time * 30. + position.x * 90.); }
      c *= a; vec4 m = viewMatrix * vec4(p, 1.); gl_PointSize = .34 * px / -m.z; gl_Position = projectionMatrix * m; }`, fragmentShader: 'varying vec3 c; void main() { float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(c * (exp(-r * r * 10.) + .25 * exp(-r * r * 3.)), 1.); }' })); boom.frustumCulled = false; scene.add(boom);
  let nextShot = 0, turn = 0; const launch = () => { const i = turn++ % F, v = shots.at.value[i]; v.set((Math.random() - 0.5) * (wideView ? 13 : 5.5), 6.4 + Math.random() * 2.2, -11 - Math.random() * 3, u.time.value); shots.tone.value[i].set(turn % 2 && look?.main ? look.main : ['#ffb347', '#ff6f91', '#8be0ff', '#c8ff70'][turn % 4]); if (!demo) { hiss(0.9, { from: 700, to: 2600, gain: 0.012, q: 6 }); hiss(1.4, { from: 900, to: 120, gain: 0.05, q: 0.4, wait: 0.95, kind: 'lowpass' }); } };

  /* the show ----------------------------------------------------------------- */
  let state = 'dusk', done = 0, rest = 0, held = false, sway = [0, 0], from = null, wrote = 0, crackle = 0, stage = 0; const ray = new T.Vector3(), here = new T.Vector3();
  const spot = (nx, ny) => { ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position); const k = (WRITE_Z - camera.position.z) / ray.z; return here.copy(camera.position).addScaledVector(ray, k); };
  const aim = () => { camera.updateMatrixWorld(); spots = lamps.map((o) => { const v = new T.Vector3(...o.p).project(camera); return [v.x, v.y]; }); };
  const lightUp = (o, wait = 0) => { if (o.want) return; o.want = 1; o.wait = wait; done++; if (!demo && done % 5 === 1) tone(520 + (done % 7) * 60, 900 + (done % 7) * 70, 0.22, { gain: 0.03 }); };
  function sweep(nx, ny) { const a = camera.aspect, R = demo ? 0.13 : 0.15; lamps.forEach((o, i) => { if (!o.want && Math.hypot((spots[i][0] - nx) * a, spots[i][1] - ny) < R) lightUp(o); }); if (done > lamps.length * 0.42) finish(nx, ny); }
  function finish(nx = 0, ny = 0) { if (state !== 'dusk') return; state = 'gate'; rest = 0; lamps.forEach((o, i) => lightUp(o, Math.hypot(spots[i][0] - nx, spots[i][1] - ny) * 0.55)); buzz(30); [0, 4, 7, 12].forEach((n, i) => !demo && tone(392 * 2 ** (n / 12), 392 * 2 ** (n / 12), 0.9, { gain: 0.035, wait: i * 0.12 })); say({ hint: 'look up.' }); }
  function dab(p) { if (used >= MAX) return; const to = p.clone(); if (from) { const long = from.distanceTo(to), n = Math.min(160, Math.floor(long / 0.018)); for (let i = 1; i <= n && used < MAX; i++) { const k = i / n; inkPos.set([from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, WRITE_Z], used * 3); inkBorn[used++] = u.time.value; } wrote += long; } from = to; ink.setDrawRange(0, used); ink.attributes.position.needsUpdate = ink.attributes.born.needsUpdate = true; }
  function wipe() { used = 0; wrote = 0; from = null; u.fade.value = 1; ink.setDrawRange(0, 0); }
  const hold = (on) => { held = on; tip.visible = stick.visible = on; if (!on) from = null; };

  // what it does when nobody's touching it: lights the lamps, then draws a ketupat
  const KET = [[[0, 1.5], [0, 1], [-1, 0], [0, -1], [1, 0], [0, 1]], [[-0.72, 0.28], [0.28, -0.72]], [[-0.44, 0.56], [0.56, -0.44]], [[-0.16, 0.84], [0.84, -0.16]], [[0.72, 0.28], [-0.28, -0.72]], [[0.44, 0.56], [-0.56, -0.44]], [[0.16, 0.84], [-0.84, -0.16]], [[0, -1], [-0.2, -1.6]], [[0, -1], [0.24, -1.55]]]; let auto = { t: 0, s: 0, k: 0 };
  function pilot(dt) {
    auto.t += dt; if (state === 'dusk') { const k = auto.t / 2.6, side = Math.floor(k * 3) % 2 ? 1 : -1; if (k < 1) sweep(side * (1 - ((k * 3) % 1)) * 0.7, -0.5 + k * 1.1); else sweep(Math.sin(k * 9) * 0.6, 0.25 + 0.2 * Math.sin(k * 5)); return; }
    if (state !== 'write') return; if (auto.s >= KET.length) { hold(false); if ((auto.k += dt) > 4.2) reset(); return; }
    const line = KET[auto.s], size = wideView ? 0.72 : 0.62, y0 = wideView ? 1.75 : 1.95; let go = auto.k + dt * (auto.s ? 4.4 : 3); const lens = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1])), all = lens.reduce((a, b) => a + b, 0); let d = Math.min(go, all), i = 0; while (i < lens.length - 1 && d > lens[i]) d -= lens[i++]; const a = line[i], b = line[i + 1], q = Math.min(1, d / lens[i]);
    here.set((a[0] + (b[0] - a[0]) * q) * size, y0 + (a[1] + (b[1] - a[1]) * q) * size, WRITE_Z); if (!held) { hold(true); from = null; } dab(here); auto.k = go; if (go >= all) { auto.k = 0; auto.s++; from = null; }
  }
  function reset() { state = 'dusk'; done = 0; rest = 0; lamps.forEach((o) => { o.want = 0; }); wipe(); hold(false); auto = { t: 0, s: 0, k: 0 }; say({ hint: 'run your finger along the lamps.' }); }

  dress(look); say({ hint: 'run your finger along the lamps.' }); const far = camera.position, still = new T.Vector3();
  return {
    scene, camera, dress,
    size(w, h) { const wide = w / h > 1; if (wide !== wideView) { wideView = wide; dress(look); if (state !== 'dusk') { const { lit } = flames.geometry.attributes; lamps.forEach((o, n) => { o.lit = lit.array[n] = 1; }); lit.needsUpdate = true; } } camera.fov = wide ? 37 : 50; u.M.value.set(wide ? 0.47 : 0, wide ? 0.31 : 0.447, -1); const need = wide ? 8.6 : 4.55, d = Math.max(wide ? 9.6 : 8.8, need / (2 * Math.tan((camera.fov * Math.PI) / 360) * (w / h))); const low = demo && !wide; still.set(0, wide ? 1.95 : 2.35, Math.min(d, 11.5) * (low ? 1.12 : 1)); drop = low ? 1.15 : 0; if (!low && !wide && w / h < 0.65 && h / w < 1.95) { still.z *= 1.07; drop = -0.35; } camera.position.copy(still); camera.lookAt(0, (wide ? 2.62 : 3.05) - drop, 0); camera.updateProjectionMatrix(); aim(); u.px.value = (h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360)); },
    step(dt) {
      const t = (u.time.value += dt), lit = done / lamps.length; if (demo) pilot(dt);
      u.night.value += ((state === 'dusk' ? lit * 1.3 : 1) - u.night.value) * Math.min(1, dt * 0.9); u.win.value += ((state === 'dusk' ? lit * 0.6 : 1) - u.win.value) * Math.min(1, dt * 1.2);
      const a = flames.geometry.attributes.lit; let moved = false; const sum = Array.from({ length: SLOTS }, () => [0, 0, 0, 0, 0]);
      lamps.forEach((o, i) => { if (o.wait > 0) o.wait -= dt; else if (o.lit !== o.want) { o.lit += Math.sign(o.want - o.lit) * Math.min(Math.abs(o.want - o.lit), dt * 3.4); a.array[i] = o.lit; moved = true; } const s = o.gate ? Math.max(0, Math.min(4, Math.floor(((o.p[0] + (wideView ? 3.4 : 2)) / (wideView ? 6.8 : 4)) * 5))) : 5 + Math.min(7, Math.floor((i - (lamps.length - rail.length)) * 0.67)), q = sum[s]; q[0] += o.p[0]; q[1] += o.p[1]; q[2] += o.p[2]; q[3]++; q[4] += o.lit; }); if (moved) a.needsUpdate = true;
      sum.forEach((q, s) => { if (s > 12 || !q[3]) return; const f = 0.9 + 0.1 * Math.sin(t * 8 + s * 2.1) * Math.sin(t * 5.3 + s); lights[s].set(q[0] / q[3], q[1] / q[3], q[2] / q[3] + 0.25, (q[4] / q[3]) * (s < 5 ? 2.1 : 1.25) * f); });
      // a firework lights the roofs too
      shots.at.value.forEach((v, i) => { const s = t - v.w - 0.9; if (i < 2) { lights[13 + i].set(v.x, v.y, v.z + 2, s > 0 && s < 3 ? 26 * Math.exp(-s * 2.2) : 0); tint[13 + i].set(shots.tone.value[i].r, shots.tone.value[i].g, shots.tone.value[i].b); } });
      if (state === 'gate' && (rest += dt) > 1.1 && !stage) { stage = 1; launch(); } if (state === 'gate' && rest > 2.5) { state = 'write'; stage = 0; auto.k = 0; nextShot = t + 2; say({ hint: 'now write something in the air.', act: 'write' }); } if (state !== 'dusk' && t > nextShot && !calm) { launch(); nextShot = t + (held ? 3.6 : 2.2) + Math.random() * 2; }
      // sparks
      if (held) { tip.position.copy(here); tip.rotation.z = Math.random() * 6.28; tip.scale.setScalar(0.85 + Math.random() * 0.45); stick.position.set(here.x + 0.2, here.y - 0.6, here.z - 0.01); stick.rotation.z = 0.32; lights[15].set(here.x, here.y, here.z + 0.2, 2.6 + Math.random()); if ((crackle += dt) > 0.05) { crackle = 0; if (!demo) hiss(0.05, { from: 4200 + Math.random() * 3000, gain: 0.02 + Math.random() * 0.02, q: 2 }); } } else lights[15].w *= 0.8;
      let born = held ? Math.ceil(dt * (demo ? 220 : 420)) : 0; bits.forEach((b, i) => { if (b.life <= 0 && born > 0) { born--; const q = Math.random() * 6.283, v = 1.2 + Math.random() * 3.4; Object.assign(b, { x: here.x, y: here.y, z: here.z, vx: Math.cos(q) * v, vy: Math.sin(q) * v + 0.5, vz: (Math.random() - 0.3) * 1.5, life: 1 }); } if (b.life > 0) { b.life -= dt * 2.6; b.vy -= dt * 5; b.vx *= 1 - dt * 2; b.vz *= 1 - dt * 2; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; } const k = Math.max(0, b.life); spPos.set(k ? [b.x, b.y, b.z, b.x - b.vx * 0.035, b.y - b.vy * 0.035, b.z] : [0, -50, 0, 0, -50, 0], i * 6); spA[i * 2] = k; spA[i * 2 + 1] = 0; }); sp.attributes.position.needsUpdate = sp.attributes.a.needsUpdate = true;
      const live = state !== 'write' && !calm ? 1 : 0.0; sway[0] += (Math.sin(t * 0.22) * 0.32 * live - sway[0]) * Math.min(1, dt * 1.5); far.x = still.x + sway[0]; far.y = still.y; camera.lookAt(0, (wideView ? 2.62 : 3.05) - drop, 0); if (state === 'dusk') aim();
    },
    down(p) { wake(); if (state === 'dusk') sweep(p.nx, p.ny); else if (state === 'write') { hold(true); from = null; spot(p.nx, p.ny); dab(here); } },
    move(p, on) { if (state === 'dusk' && (on || matchMedia('(hover: hover)').matches)) sweep(p.nx, p.ny); else if (held) { spot(p.nx, p.ny); dab(here); } },
    up() { if (held) { hold(false); if (wrote > 0.6) say({ hint: 'lift, move, write more. or keep it.', act: 'keep' }); } },
    wipe() { wipe(); say({ hint: 'now write something in the air.', act: 'write' }); }, again: reset, get wrote() { return wrote; },
    skip() { finish(); },
  };
}
