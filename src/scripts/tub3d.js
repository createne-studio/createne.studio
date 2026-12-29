// The tub in real 3D. Every shape is made here in code, so there's no model file to download.
import {
  BackSide, BoxGeometry, BufferAttribute, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, NoToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';

const TAU = Math.PI * 2, LABEL_TALL = TAU / (1680 / 440);
const JAW = [[406, 42], [207, 42], [77, 126], [28, 216], [155, 162], [205, 111], [348, 111]], BASE = [[362, 186], [259, 186], [206, 219], [141, 219], [156, 186], [66, 229], [23, 281], [261, 281]];
export const RIDGES = 64;

// Round every corner of an outline, because nothing real has a perfectly sharp edge.
export function soften(pts, r = 0.03, n = 4) {
  const v = pts.map(([x, y]) => new Vector2(x, y)), out = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1].clone().sub(v[i]), b = v[i + 1].clone().sub(v[i]), k = Math.min(r, a.length() * 0.45, b.length() * 0.45);
    a.setLength(k).add(v[i]); b.setLength(k).add(v[i]);
    for (let j = 0; j <= n; j++) { const t = j / n; out.push(new Vector2((1 - t) ** 2 * a.x + 2 * t * (1 - t) * v[i].x + t * t * b.x, (1 - t) ** 2 * a.y + 2 * t * (1 - t) * v[i].y + t * t * b.y)); }
  }
  out.push(v.at(-1)); return out;
}

// A photo studio made of glowing boards. It's what the plastic reflects.
export function studio(renderer) {
  const s = new Scene(), board = (w, h, x, y, z, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(k, k, k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new Mesh(new BoxGeometry(30, 30, 30), new MeshBasicMaterial({ color: new Color(0.42, 0.42, 0.42), side: BackSide })));
  board(3, 14, -9, 2, 4, 8); board(1.4, 14, 9, 1, 5, 7); board(12, 12, 0, 13, 0, 3.4); board(3, 8, 3, 2, -11, 3);
  const p = new PMREMGenerator(renderer), t = p.fromScene(s, 0.035).texture; p.dispose(); return t;
}

// Soft shadow: a blurred blob on the floor is far cheaper than a real one
export function shade(size) {
  const blob = document.createElement('canvas'); blob.width = blob.height = 128; const b = blob.getContext('2d'), g = b.createRadialGradient(64, 64, 20, 64, 64, 64);
  [[0, 0.6], [0.5, 0.34], [0.72, 0.09], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(0,0,0,${a})`)); b.fillStyle = g; b.fillRect(0, 0, 128, 128);
  const m = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map: new CanvasTexture(blob), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -0.005; return m;
}

export function makeTub(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NoToneMapping; renderer.setClearColor(0, 0);
  const scene = new Scene(), camera = new PerspectiveCamera(26, 1, 0.1, 60); scene.environment = studio(renderer);
  const sun = new DirectionalLight(0xffffff, 1.0); sun.position.set(-3, 6, 5); scene.add(sun);
  const black = new MeshStandardMaterial({ color: 0x050505, roughness: 0.24 }), rough = new MeshStandardMaterial({ color: 0x080808, roughness: 0.42 });
  const tint = new MeshStandardMaterial({ color: 0xbaf300, roughness: 0.42 }), white = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });

  const all = new Group(), body = new Group(), lid = new Group(), scoop = new Group(), sleeve = new Group(); scene.add(all); all.add(body, lid, scoop, sleeve);
  body.add(new Mesh(new LatheGeometry(soften([[0, 0], [0.99, 0], [0.99, 1.72], [0.9, 1.78], [0.9, 1.98], [0.87, 1.98], [0.87, 1.95]], 0.012), 96), black));
  // Inside: white, and darker the deeper you look
  const inner = new LatheGeometry(soften([[0.87, 1.95], [0.86, 1.76], [0.94, 1.7], [0.94, 0.05], [0, 0.05]], 0.09, 6), 96), at = inner.attributes.position, shade = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) { const y = at.getY(i), r = Math.hypot(at.getX(i), at.getZ(i)), corner = Math.max(0, 1 - Math.hypot(0.94 - r, y - 0.05) / 0.5), k = 0.2 + 0.5 * Math.min(1, y / 1.9) ** 1.4 + (y < 0.1 ? 0.13 : 0) - corner * 0.12; shade.fill(k, i * 3, i * 3 + 3); }
  inner.setAttribute('color', new BufferAttribute(shade, 3));
  body.add(new Mesh(inner, new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: DoubleSide, envMapIntensity: 0.55 })));

  const paper = new MeshStandardMaterial({ roughness: 0.5 }), wrap = new Mesh(new CylinderGeometry(1, 1, LABEL_TALL, 96, 1, true), paper);
  wrap.position.y = 0.03 + LABEL_TALL / 2; wrap.rotation.y = Math.PI; sleeve.add(wrap);
  const back = new Mesh(new CylinderGeometry(0.996, 0.996, LABEL_TALL, 72, 1, true), new MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.8, side: BackSide })); back.position.copy(wrap.position); sleeve.add(back);

  // Lid: spin an outline round, then push every other strip in to make the grip
  const cap = new LatheGeometry(soften([[0, 0.3], [0.93, 0.3], [0.97, 0], [1.05, 0], [1.05, 0.37], [0, 0.37]], 0.035, 5), RIDGES * 4), cp = cap.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), r = Math.hypot(x, z); if (r > 1.045 && y > 0.02 && y < 0.35) { const dip = 1 - 0.022 * (0.5 + 0.5 * Math.cos(Math.atan2(z, x) * RIDGES)); cp.setXYZ(i, x * dip, y, z * dip); } }
  // The lathe only has points at the corners, so add a grip of thin bars between them
  cap.computeVertexNormals(); lid.add(new Mesh(cap, rough));
  const bars = new InstancedMesh(new BoxGeometry(0.034, 0.27, 0.03), rough, RIDGES), m4 = new Matrix4(); for (let i = 0; i < RIDGES; i++) { const a = (i / RIDGES) * TAU; bars.setMatrixAt(i, m4.makeRotationY(a).setPosition(Math.sin(a) * 1.045, 0.185, Math.cos(a) * 1.045)); }
  lid.add(bars);
  const flat = (pts, mat) => { const s = new Shape(pts.map(([x, y]) => new Vector2((x - 215) / 330, -(y - 160) / 330))), m = new Mesh(new ExtrudeGeometry(s, { depth: 0.03, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), mat); m.rotation.x = -Math.PI / 2; m.position.y = 0.362; lid.add(m); };
  flat(JAW, tint); flat(BASE, white);

  const cup = new Mesh(new LatheGeometry(soften([[0, 0], [0.21, 0], [0.25, 0.3], [0.225, 0.3], [0.19, 0.03], [0, 0.03]], 0.02, 3), 40), new MeshStandardMaterial({ color: 0xbaf300, roughness: 0.4, side: DoubleSide }));
  const grip = new Mesh(new BoxGeometry(0.62, 0.03, 0.13), tint); grip.position.set(0.52, 0.275, 0); cup.material = tint.clone(); cup.material.side = DoubleSide; scoop.add(cup, grip); scoop.children.forEach((m) => { m.position.x -= 0.25; });

  const shadow = shade(3.4); scene.add(shadow);

  const spot = new Vector3(); let W = 0, H = 0, sharp = Math.min(2, devicePixelRatio || 1);
  const me = {
    renderer, get sharp() { return sharp; }, set sharp(v) { sharp = v; W = 0; },
    paint(el, color) { const t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; paper.map?.dispose(); paper.map = t; paper.needsUpdate = true; tint.color.set(color); cup.material.color.set(color); },
    // p: { up: camera angle, far, look, yaw, lift, slide, tip, screw, scoop: [x,y,z,turn,tilt], part: 0..1, x, y }
    draw(p, jolt = 0, t = 0) {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      if (w !== W || h !== H) { W = w; H = h; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); camera.aspect = w / h; }
      camera.setViewOffset(w, h, -p.x * w, -p.y * h, w, h);
      camera.position.set(0, p.look + Math.sin(p.up) * p.far, Math.cos(p.up) * p.far); camera.lookAt(0, p.look, 0); camera.updateProjectionMatrix();
      const s = Math.sin(t * 38) * jolt; all.rotation.set(0, p.yaw, s * 0.16); all.position.set(s * 0.13, Math.abs(Math.sin(t * 31)) * jolt * 0.22, 0);
      lid.position.set(p.slide, 1.64 + p.lift, 0); lid.rotation.set(0, p.screw, -p.tip, 'ZYX');
      sleeve.position.y = p.part * 2.35; body.position.y = 0;
      scoop.position.set(p.sx + s * 0.3, p.sy + Math.abs(s) * 0.4, p.sz); scoop.rotation.set(p.st, p.sr + s, 0);
      shadow.scale.setScalar(1 + jolt * 0.1); renderer.render(scene, camera);
    },
    // Where a part ended up on the screen, so words can point at it
    where(name) { ({ lid, scoop, sleeve, body })[name].getWorldPosition(spot); spot.y += { lid: 0.18, scoop: 0.15, sleeve: 0.85, body: 0.9 }[name]; const right = spot.clone(); right.x += { lid: 1.05, scoop: 0.5, sleeve: 1, body: 1 }[name]; spot.project(camera); right.project(camera); return { x: (right.x + 1) / 2 * W, y: (1 - spot.y) / 2 * H }; },
  };
  return me;
}
