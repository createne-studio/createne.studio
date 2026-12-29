// balut: wrap a flat picture round a cylinder on a plain 2D canvas. No WebGL. MIT, createne.studio
const TAU = Math.PI * 2;

// c: your 2D context. label: any image or canvas. Its left and right edges meet at the back.
// x, y: middle of the cylinder's top edge. r: radius. tall: height. tilt: 0 is eye level, 0.3 is looking down at it.
// turn: how far it has turned, in radians. At 0 the middle of the label faces you.
export function wrap(c, label, { x, y, r, tall, turn = 0, tilt = 0.17, slice = 0.5 }) {
  const w = label.width, h = label.height, dip = r * tilt;
  for (let i = -r; i < r; i += slice) {
    const at = i + slice / 2, a = Math.asin(Math.max(-1, Math.min(1, at / r))), u = 0.5 + (a - turn) / TAU;
    // One thin strip of the label, set lower the closer it is to you
    c.drawImage(label, Math.min(w - 3, (u - Math.floor(u)) * w), 0, 2, h, x + i, y + dip * Math.cos(a), slice + 0.5, tall);
  }
}

// The outline of the same cylinder, ready to fill or clip.
export function drum(c, { x, y, r, tall, tilt = 0.17 }) {
  const dip = r * tilt;
  c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r, y + tall); c.ellipse(x, y + tall, r, dip, 0, Math.PI, 0, true); c.lineTo(x + r, y); c.ellipse(x, y, r, dip, 0, 0, Math.PI); c.closePath();
}

// Light from the left, dark at both sides. This is most of what makes it look round.
export function shine(c, shape, strength = 1) {
  const { x, r } = shape, g = c.createLinearGradient(x - r, 0, x + r, 0);
  [[0, 0, 0.5], [0.16, 0, 0.14], [0.32, 255, 0.28], [0.46, 255, 0], [0.78, 0, 0.12], [1, 0, 0.52]].forEach(([at, v, a]) => g.addColorStop(at, `rgba(${v},${v},${v},${a * strength})`));
  drum(c, shape); c.fillStyle = g; c.fill();
}
