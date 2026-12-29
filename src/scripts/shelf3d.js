// Four everyday packs, built in code: a can, a bottle, a box and a bubble tea. Each one wears whatever label it's given.
import {
  BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  NoToneMapping, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';
import { soften, studio, blob } from './tub3d.js';

const TAU = Math.PI * 2, mat = (o) => new MeshStandardMaterial(o), spin = (pts, m, r = 0.03, n = 72) => new Mesh(new LatheGeometry(soften(pts, r), n), m);

export function makeShelf(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true }); renderer.toneMapping = NoToneMapping; renderer.setClearColor(0, 0);
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 0.1, 60); scene.environment = studio(renderer);
  const sun = new DirectionalLight(0xffffff, 1.0); sun.position.set(-3, 6, 5); scene.add(sun);
  const paper = mat({ roughness: 0.32 }), side = mat({ roughness: 0.32 }), patch = mat({ roughness: 0.32 }), metal = mat({ color: 0xdfe3e6, metalness: 1, roughness: 0.24 }), white = mat({ color: 0xf6f6f6, roughness: 0.4 }), black = mat({ color: 0x0b0b0b, roughness: 0.3 });
  const tint = mat({ color: 0xff6a00, roughness: 0.35 }), body = mat({ color: 0xff6a00, roughness: 0.18, transparent: true, opacity: 0.86 });
  const packs = {};

  { // can
    const g = new Group(), tab = new Group(), hole = new Mesh(new CylinderGeometry(0.17, 0.17, 0.012, 32), black);
    g.add(spin([[0, 0.06], [0.42, 0.06], [0.5, 0], [0.56, 0.02], [0.66, 0.2]], metal)); g.add(spin([[0.66, 2.16], [0.54, 2.4], [0.56, 2.45], [0.53, 2.46], [0.5, 2.36], [0, 2.36]], metal, 0.02));
    const wrap = new Mesh(new CylinderGeometry(0.66, 0.66, 1.96, 72, 1, true), paper); wrap.position.y = 1.18; wrap.rotation.y = Math.PI / 2; g.add(wrap);
    hole.scale.set(1, 1, 0.8); hole.position.set(0, 2.362, 0.24); const ring = new Mesh(new TorusGeometry(0.12, 0.028, 10, 28), metal); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0, -0.16); const tongue = new Mesh(new BoxGeometry(0.15, 0.025, 0.2), metal); tab.add(ring, tongue); tab.position.set(0, 2.4, 0.04); g.add(tab, hole);
    packs.can = { g, tall: 2.5, wide: 1.4, open: (k) => { tab.rotation.x = -k * 1.25; hole.scale.set(k, 1, k * 0.8); hole.visible = k > 0.02; } };
  }
  { // bottle
    const g = new Group(), cap = new Group();
    g.add(spin([[0, 0.08], [0.46, 0.05], [0.56, 0], [0.62, 0.1], [0.62, 1.95], [0.52, 2.3], [0.24, 2.62], [0.215, 2.75], [0.215, 3.0], [0.18, 3.0]], body, 0.12));
    const wrap = new Mesh(new CylinderGeometry(0.628, 0.628, 1.16, 72, 1, true), paper); wrap.position.y = 1.08; wrap.rotation.y = Math.PI / 2; g.add(wrap);
    const neck = new Mesh(new TorusGeometry(0.222, 0.026, 10, 40), body); neck.rotation.x = Math.PI / 2; neck.position.y = 2.72; g.add(neck);
    cap.add(spin([[0.24, 0], [0.25, 0.02], [0.25, 0.27], [0, 0.28]], white, 0.03, 48)); const grips = new InstancedMesh(new BoxGeometry(0.018, 0.2, 0.018), white, 36), m = new Matrix4(); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; grips.setMatrixAt(i, m.makeRotationY(a).setPosition(Math.sin(a) * 0.25, 0.13, Math.cos(a) * 0.25)); } cap.add(grips); g.add(cap);
    packs.bottle = { g, tall: 3.15, wide: 1.3, room: 0.6, open: (k) => { cap.position.set(k * 0.34, 2.8 + k * 0.42, 0); cap.rotation.set(0, k * 9, -k * 0.5, 'ZYX'); } };
  }
  { // box
    const g = new Group(), w = 1.5, h = 2.1, d = 0.62, wall = (a, b, m, x, y, z, ry) => { const p = new Mesh(new PlaneGeometry(a, b), m); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
    [paper, side].forEach((m) => { m.side = DoubleSide; });
    const front = paper.clone(); packs.front = front; wall(w, h, front, 0, h / 2, d / 2, 0); wall(w, h, front, 0, h / 2, -d / 2, Math.PI); wall(d, h, side, w / 2, h / 2, 0, Math.PI / 2); wall(d, h, side, -w / 2, h / 2, 0, -Math.PI / 2);
    const inside = new Mesh(new PlaneGeometry(w, d), mat({ color: 0x5a4632, roughness: 0.9 })); inside.rotation.x = -Math.PI / 2; inside.position.y = h * 0.62; g.add(inside);
    const flap = new Group(), top = new Mesh(new BoxGeometry(w, 0.014, d), tint), lip = new Mesh(new BoxGeometry(w * 0.94, 0.012, 0.3), tint); top.position.z = d / 2; lip.position.set(0, -0.15, d - 0.012); lip.rotation.x = Math.PI / 2; flap.add(top, lip); flap.position.set(0, h, -d / 2); g.add(flap);
    const ears = [-1, 1].map((s) => { const e = new Group(), f = new Mesh(new BoxGeometry(0.4, 0.012, d * 0.94), tint); f.position.x = -s * 0.2; e.add(f); e.position.set(s * w / 2, h - 0.01, 0); g.add(e); return [e, s]; });
    packs.box = { g, tall: 2.1, wide: 1.75, room: 0.75, open: (k) => { flap.rotation.x = -k * 2.0; for (const [e, s] of ears) e.rotation.z = -s * k * 2.1; } };
  }
  { // bubble tea
    const g = new Group(), tea = mat({ color: 0xd9a06b, roughness: 0.5 }), cup = mat({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.26, side: DoubleSide, depthWrite: false });
    g.add(spin([[0, 0.05], [0.47, 0.05], [0.655, 1.98], [0, 1.98]], tea, 0.05)); const shell = spin([[0.44, 0], [0.5, 0.02], [0.72, 2.3], [0.76, 2.32], [0.76, 2.36], [0.7, 2.37]], cup, 0.02); shell.renderOrder = 2; g.add(shell);
    const pearls = new InstancedMesh(new SphereGeometry(0.085, 14, 10), mat({ color: 0x1c0d08, roughness: 0.22 }), 70), m = new Matrix4(); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) { const y = 0.1 + rnd() * 0.46, a = rnd() * TAU, r = 0.42 + y * 0.095; pearls.setMatrixAt(i, m.makeTranslation(Math.sin(a) * r, y, Math.cos(a) * r)); } g.add(pearls);
    const film = new Mesh(new CylinderGeometry(0.75, 0.75, 0.02, 64), tint); film.position.y = 2.375; g.add(film);
    const wrap = new Mesh(new CylinderGeometry(0.684, 0.606, 0.86, 72, 1, true, Math.PI - 1.25, 2.5), patch); wrap.position.y = 1.42; wrap.rotation.y = Math.PI; wrap.renderOrder = 3; g.add(wrap);
    const straw = new Mesh(new CylinderGeometry(0.075, 0.075, 2.7, 24), white); g.add(straw);
    packs.boba = { g, tall: 2.4, wide: 1.6, room: 1.5, open: (k) => { const p = k < 0.35 ? k / 0.35 * 0.2 : 0.2 + (k - 0.35) / 0.65 * 0.8; straw.visible = k > 0.01; straw.position.set(0.16, 4.7 - p * 2.35, 0.05); straw.rotation.z = -0.13; } };
  }
  const shadow = blob(3.6); scene.add(shadow);
  let W = 0, H = 0, now = 'can', sharp = Math.min(2, devicePixelRatio || 1);
  for (const k of ['can', 'bottle', 'box', 'boba']) { packs[k].g.visible = k === now; scene.add(packs[k].g); }
  const picture = (el) => { const t = new CanvasTexture(el); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; }, wear = (m, el) => { m.map?.dispose(); m.map = picture(el); m.needsUpdate = true; };
  return {
    shift: 0, // slide the picture sideways, to leave room for words
    get sharp() { return sharp; }, set sharp(v) { sharp = v; W = 0; },
    show(id) { packs[now].g.visible = false; now = id; packs[id].g.visible = true; },
    dress(round, flat, edge, small, color) { wear(paper, round); wear(patch, small); wear(packs.front, flat); wear(side, edge); tint.color.set(color); body.color.set(color); },
    finish(kind) { for (const m of [paper, side, patch, packs.front]) { m.metalness = kind === 'metal' ? 0.92 : 0; m.roughness = { shiny: 0.16, matte: 0.85, metal: 0.3 }[kind]; m.envMapIntensity = kind === 'metal' ? 1.5 : 1; } },
    draw(yaw, up, open, hop = 0) {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; if (w !== W || h !== H) { W = w; H = h; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); camera.aspect = w / h; if (this.shift) camera.setViewOffset(w, h, -this.shift * w, 0, w, h); }
      const p = packs[now], tall = p.tall + (p.room ?? 0.2) * open, need = Math.max(tall * 1.32, p.wide * 1.5 / camera.aspect), far = need / (2 * Math.tan(Math.PI * 12 / 180)), look = tall * 0.48;
      camera.position.set(0, look + Math.sin(up) * far, Math.cos(up) * far); camera.lookAt(0, look, 0); camera.updateProjectionMatrix();
      p.g.rotation.y = yaw; p.g.position.y = hop; p.open(open); shadow.scale.setScalar(p.wide / 2.1 * (1 - hop * 0.15)); renderer.render(scene, camera);
    },
  };
}
