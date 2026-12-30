// Little world-building kit: shapes with a colour, melted into one mesh so a whole village costs one draw call
import { BufferAttribute, Color, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const col = new Color(), m4 = new Matrix4(), q = new Quaternion(), e = new Euler();
export const seeded = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296;
export function world() {
  const parts = [], rnd = seeded(77);
  return {
    add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = 1, glow = 0, shake = 0.04, smooth = false } = {}) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv'); g.applyMatrix4(m4.compose(new Vector3(...p), q.setFromEuler(e.set(...r)), Array.isArray(s) ? new Vector3(...s) : new Vector3(s, s, s))); if (!smooth) g.computeVertexNormals();
      const n = g.attributes.position.count, c = new Float32Array(n * 3), w = new Float32Array(n);
      for (let i = 0; i < n; i += 3) { col.set(color); const k = smooth ? 1 : 1 + (rnd() - 0.5) * 2 * shake; for (let j = 0; j < 3; j++) { c.set([col.r * k, col.g * k, col.b * k], (i + j) * 3); w[i + j] = glow; } }
      g.setAttribute('color', new BufferAttribute(c, 3)); g.setAttribute('glow', new BufferAttribute(w, 1)); parts.push(g);
    },
    group(p, turn, size, f) { const from = parts.length; f(); m4.compose(new Vector3(...p), q.setFromEuler(e.set(0, turn, 0)), new Vector3(size, size, size)); for (let i = from; i < parts.length; i++) parts[i].applyMatrix4(m4); },
    done: () => mergeGeometries(parts),
  };
}
