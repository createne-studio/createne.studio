// The big C in 3D. It has a jaw, so it can eat: a cartridge flies in, the jaw closes, and the page changes colour.
import {
  BackSide, BoxGeometry, CanvasTexture, CircleGeometry, Color, DirectionalLight, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NoToneMapping, PerspectiveCamera, PlaneGeometry, PointLight, PMREMGenerator, Scene, Shape, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { onTop } from '../games/kit.js';

const JAW = [[406, 42], [207, 42], [77, 126], [28, 216], [155, 162], [205, 111], [348, 111]], BASE = [[362, 186], [259, 186], [206, 219], [141, 219], [156, 186], [66, 229], [23, 281], [261, 281]];
const U = 1 / 100, place = ([x, y]) => new Vector2((x - 215) * U, -(y - 165) * U), HINGE = place([40, 206]);
// Push an outline out (or in) by the same amount all the way round
function grow(pts, by) {
  const n = pts.length, area = pts.reduce((s, p, i) => s + p.x * pts[(i + 1) % n].y - pts[(i + 1) % n].x * p.y, 0), way = area > 0 ? 1 : -1;
  return pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = p.clone().sub(a).normalize(), v = b.clone().sub(p).normalize(), m = new Vector2(u.y + v.y, -(u.x + v.x)).normalize(), k = Math.max(0.45, m.dot(new Vector2(u.y, -u.x))); return p.clone().add(m.multiplyScalar((by * way) / k)); });
}
const slab = (pts, deep, bevel, mat) => new Mesh(new ExtrudeGeometry(new Shape(pts), { depth: deep, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 1 }), mat);

// A dark room with a few thin lights in it. Black gloss only looks like gloss when it has something narrow to reflect
function room(renderer) {
  const s = new Scene(), lamp = (w, h, x, y, z, k, tilt = 0) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(k, k, k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); m.rotateZ(tilt); s.add(m); };
  s.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: new Color(0.012, 0.012, 0.014), side: BackSide })));
  lamp(1.5, 26, -5.4, 1, 15, 2.1, -0.5); lamp(0.35, 26, -2.6, 1, 15, 1.5, -0.5); lamp(9, 9, 2, 15, 3, 5); lamp(1.6, 18, 15, 2, 4, 9); lamp(1.6, 18, -15, 0, 1, 7); lamp(16, 2, 0, -15, 3, 1.6);
  const p = new PMREMGenerator(renderer), t = p.fromScene(s, 0.008).texture; p.dispose(); return t;
}
// Soft shadow on the wall: the same outline, blurred once into a small picture
function shadow(pts, k = 0.5) {
  const pad = 0.9, x0 = Math.min(...pts.map((p) => p.x)) - pad, x1 = Math.max(...pts.map((p) => p.x)) + pad, y0 = Math.min(...pts.map((p) => p.y)) - pad, y1 = Math.max(...pts.map((p) => p.y)) + pad, z = 256 / (x1 - x0);
  const el = document.createElement('canvas'); el.width = 256; el.height = Math.ceil((y1 - y0) * z); const c = el.getContext('2d'); c.shadowColor = `rgba(0,0,0,${k})`; c.shadowBlur = 0.62 * z; c.shadowOffsetX = 2000; c.beginPath(); pts.forEach((p) => c.lineTo((p.x - x0) * z - 2000, (y1 - p.y) * z)); c.fill();
  const m = new Mesh(new PlaneGeometry(x1 - x0, y1 - y0), new MeshBasicMaterial({ map: new CanvasTexture(el), transparent: true, depthWrite: false })); m.position.set((x0 + x1) / 2 + 0.22, (y0 + y1) / 2 - 0.42, -1.1); m.renderOrder = -1; return m;
}

// What's printed on a cartridge
export function sticker({ name, color, logo }) {
  const el = document.createElement('canvas'); el.width = 720; el.height = 330; const c = el.getContext('2d'); c.fillStyle = color; c.fillRect(0, 0, 720, 330); const ink = onTop(color);
  c.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 9; i++) c.fillRect(0, 210 + i * 14, 720, 13 - i * 1.4); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (logo) { const z = Math.min(520 / logo.width, 190 / logo.height); if (logo.plate) { c.fillStyle = logo.plate; c.fillRect(360 - logo.width * z / 2 - 18, 132 - logo.height * z / 2 - 14, logo.width * z + 36, logo.height * z + 28); } c.drawImage(logo, 360 - logo.width * z / 2, 132 - logo.height * z / 2, logo.width * z, logo.height * z); }
  else { c.font = '800 132px "Gabarito Variable", sans-serif'; const w = c.measureText(name || 'your brand').width; c.font = `800 ${Math.min(132, 132 * 620 / w)}px "Gabarito Variable", sans-serif`; c.fillText(name || 'your brand', 360, 150); }
  return el;
}

export function makeConsole(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = NoToneMapping; renderer.setClearColor(0, 0);
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 0.1, 80); camera.position.z = 14; scene.environment = room(renderer);
  const sun = new DirectionalLight(0xffffff, 0.7); sun.position.set(-4, 7, 8); const under = new PointLight(0xbaf300, 26, 14, 1.5); under.position.set(1.4, -3.2, 1.2); const glow = new PointLight(0xbaf300, 0, 9, 1.6); glow.position.set(0.7, 0.2, 0.9);
  const shell = new MeshPhysicalMaterial({ color: 0x060606, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5 }), plate = new MeshPhysicalMaterial({ color: 0x141a00, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xbaf300, emissiveIntensity: 0.9, envMapIntensity: 1.6 }), dark = new MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.32, envMapIntensity: 1.6 }), gold = new MeshStandardMaterial({ color: 0xe0b84a, metalness: 1, roughness: 0.3, emissive: 0x6b4a08, emissiveIntensity: 0.7 });
  const all = new Group(), jaw = new Group(), base = new Group(), hold = new Group(); scene.add(all, sun); all.add(jaw, base, hold, glow, under);
  const jp = JAW.map(place), bp = BASE.map(place);
  const top = slab(grow(jp, 0.02).map((p) => p.sub(HINGE)), 0.72, 0.07, shell); top.position.z = -0.36; const face = slab(grow(jp, -0.13).map((p) => p.clone().sub(HINGE)), 0.05, 0.03, plate); face.position.z = 0.43; const rear = face.clone(); rear.position.z = -0.5; jaw.add(top, face, rear); jaw.position.set(HINGE.x, HINGE.y, 0);
  const low = slab(grow(bp, 0.02), 0.72, 0.07, shell); low.position.z = -0.36; base.add(low); const led = new Mesh(new BoxGeometry(0.2, 0.06, 0.03), plate); led.position.set(place([92, 256]).x, place([92, 256]).y, 0.45); base.add(led);
  // Small print and a speaker, because real things have small print and a speaker
  const el = document.createElement('canvas'); el.width = 512; el.height = 128; const k = el.getContext('2d'); k.fillStyle = '#fff'; k.font = '500 40px "Martian Mono Variable", monospace'; k.fillText('model c', 0, 44); k.fillStyle = '#b9b9b9'; k.font = '400 29px "Martian Mono Variable", monospace'; k.fillText('feeds on brands', 0, 92); const tex = new CanvasTexture(el); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
  const note = new Mesh(new PlaneGeometry(1.02, 0.255), new MeshBasicMaterial({ map: tex, transparent: true })); note.position.set(place([150, 262]).x + 0.2, place([150, 256]).y, 0.436); base.add(note);
  const holes = new InstancedMesh(new CircleGeometry(0.026, 14), new MeshBasicMaterial({ color: 0x000000 }), 21), m4 = new Matrix4(); let n = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) holes.setMatrixAt(n++, m4.makeTranslation(place([252, 206]).x + i * 0.095 - j * 0.06, place([252, 206]).y - j * 0.09, 0.437)); base.add(holes);
  jaw.add(shadow(jp.map((p) => p.clone().sub(HINGE)), 0.55)); base.add(shadow(bp, 0.55));
  // The cartridge
  const cart = new Group(), box = new Mesh(new BoxGeometry(2.36, 1.02, 0.34), dark), print = new MeshPhysicalMaterial({ color: 0x1c1c1c, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06, emissive: 0xffffff, emissiveIntensity: 0.9 }), label = new Mesh(new BoxGeometry(1.96, 0.84, 0.02), [dark, dark, dark, dark, print, print]); label.position.set(0.06, 0, 0.175); const back = label.clone(); back.position.z = -0.175; back.rotation.y = Math.PI; cart.add(box, label, back);
  for (let i = 0; i < 6; i++) { const pin = new Mesh(new BoxGeometry(0.12, 0.09, 0.36), gold); pin.position.set(-1.14, -0.36 + i * 0.144, 0); cart.add(pin); const rib = new Mesh(new BoxGeometry(0.03, 0.86, 0.4), dark); rib.position.set(1.1 - i * 0.05, 0, 0); if (i < 3) cart.add(rib); }
  cart.add(shadow([[-1.18, -0.5], [1.18, -0.5], [1.18, 0.5], [-1.18, 0.5]].map(([x, y]) => new Vector2(x, y)), 0.45)); hold.add(cart); cart.visible = false; const MOUTH = new Vector3(0.86, 0.0, 0.02), start = new Vector3();
  let W = 0, H = 0, sharp = Math.min(2, devicePixelRatio || 1), where = [0.72, 0.42], scale = 1, t = 0, open = 0, shove = 0, flight = null, look = [0, 0], turn = [0, 0], want = new Color(0xbaf300);
  const spot = (x, y) => { const v = new Vector3((x / W) * 2 - 1, 1 - (y / H) * 2, 0.5).unproject(camera).sub(camera.position); return camera.position.clone().add(v.multiplyScalar(-camera.position.z / v.z)); };
  const me = {
    set sharp(v) { sharp = v; W = 0; }, get sharp() { return sharp; },
    lay(x, y, s) { where = [x, y]; scale = s; W = 0; }, stare(x, y) { look = [x, y]; },
    // from: where on the screen it starts. Resolves when the jaw shuts.
    feed(brand, from) {
      const tex = new CanvasTexture(sticker(brand)); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4;
      return new Promise((done) => { flight = { t: 0, out: cart.visible ? 0 : 0.35, from, tex, color: brand.color, done }; });
    },
    chomp(k = 1) { shove = k; },
    // No flying: just swap what's in the mouth
    put(brand) { const tex = new CanvasTexture(sticker(brand)); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 4; print.map?.dispose(); print.map = print.emissiveMap = tex; print.needsUpdate = true; want.set(brand.color); cart.visible = true; cart.scale.setScalar(1); cart.position.copy(MOUTH); cart.rotation.set(0, 0, 0); open = 0.1; me.draw(0.001); },
    // Middle of the mouth, as a part of the canvas from 0 to 1
    mouth() { const v = MOUTH.clone().applyMatrix4(all.matrixWorld).project(camera); return [(v.x + 1) / 2, (1 - v.y) / 2]; },
    // Slow frames are cut into small steps, so a bite takes as long on a slow phone as on a fast one
    draw(dt) { for (let left = dt; left > 0; left -= 0.05) me.step(Math.min(0.05, left)); if (W) renderer.render(scene, camera); },
    step(dt) {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; if (w !== W || h !== H) { W = w; H = h; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      t += dt; const p = spot(where[0] * W, where[1] * H), tall = 2 * Math.tan((14 * Math.PI) / 180) * 14; all.position.set(p.x, p.y + Math.sin(t * 0.9) * 0.05, 0); all.scale.setScalar((scale * tall) / 2.6);
      turn[0] += (look[0] * 0.5 - turn[0]) * Math.min(1, dt * 4); turn[1] += (look[1] * 0.32 - turn[1]) * Math.min(1, dt * 4); all.rotation.set(turn[1] + 0.04, turn[0] - 0.26 + Math.sin(t * 0.5) * 0.13, 0);
      let gape = cart.visible ? 0.1 : 0.02;
      if (flight) {
        const f = flight; f.t += dt;
        if (f.out < 0.35) { f.out += dt; const k = f.out / 0.35; gape = 0.62 * Math.min(1, k * 2); cart.position.set(MOUTH.x + k * k * 9, MOUTH.y + k * 1.2, MOUTH.z + k * 2); cart.rotation.set(k * 3, k * 2, -k); f.t = 0; }
        else {
          const k = Math.min(1, f.t / 0.62), e = k * k * (3 - 2 * k); if (!f.p0) { all.updateMatrixWorld(); f.p0 = all.worldToLocal(spot(f.from[0], f.from[1])); cart.visible = true; print.map?.dispose(); print.map = print.emissiveMap = f.tex; print.needsUpdate = true; }
          const mid = new Vector3(MOUTH.x + 3.4, MOUTH.y + 1.1, 2.2), a = 1 - e; cart.position.set(a * a * f.p0.x + 2 * a * e * mid.x + e * e * MOUTH.x, a * a * f.p0.y + 2 * a * e * mid.y + e * e * MOUTH.y, a * a * f.p0.z + 2 * a * e * mid.z + e * e * MOUTH.z); const s = 0.5 + 0.5 * e; cart.scale.setScalar(s); cart.rotation.set(a * a * -0.6, a * 2.4, a * 0.5); gape = 0.62 * Math.min(1, k * 1.8);
          if (k >= 1) { cart.rotation.set(0, 0, 0); cart.scale.setScalar(1); cart.position.copy(MOUTH); const { done } = f; want.set(f.color); flight = null; shove = 1; open = 0.62; gape = 0.1; done(); }
        }
      }
      open += (gape - open) * Math.min(1, dt * (flight ? 14 : 26)); jaw.rotation.z = open; shove = Math.max(0, shove - dt * 2.6); all.position.y -= Math.sin(shove * 9) * shove * 0.09; all.rotation.z = -shove * shove * 0.07;
      glow.color.copy(want); under.color.copy(want); glow.intensity = shove * 60; plate.emissiveIntensity = 0.9 + shove * 0.5;
    },
  };
  return me;
}
