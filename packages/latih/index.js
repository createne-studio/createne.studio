// latih: teach a tiny brain to do something by letting many of them try, and keeping the best. MIT, createne.studio
// There's no maths homework here, no gradients and no library. Good for small game rivals. Not good for much else.

// A brain with one row in the middle. It takes a list of numbers and gives back one number from -1 to 1.
export function brain(inputs, middle) {
  const size = middle * (inputs + 1) + middle + 1;
  return {
    size,
    think(weights, input) {
      let k = 0, out = weights[size - 1];
      for (let m = 0; m < middle; m++) {
        let sum = weights[k++];
        for (let n = 0; n < inputs; n++) sum += weights[k++] * input[n];
        out += Math.tanh(sum) * weights[middle * (inputs + 1) + m];
      }
      return Math.tanh(out);
    },
  };
}

// size: numbers in one brain. people: how many try each round. keep: how many of the best teach the next round.
// spread: how different they start. shake, calm: extra randomness that fades out over this many rounds, so it doesn't settle too early.
export function school({ size, people = 80, keep = 12, spread = 0.8, shake = 0.12, calm = 80, random = Math.random }) {
  const bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(6.283185 * random());
  let mean = Float64Array.from({ length: size }, () => bell() * 0.3), dev = new Float64Array(size).fill(spread), pupils = [], round = 0;
  return {
    get round() { return round; },
    // What the class has learned so far. This is the one to save.
    get best() { return Array.from(mean); },
    // Everyone who tries this round.
    next() { return (pupils = Array.from({ length: people }, () => mean.map((m, i) => m + dev[i] * bell()))); },
    // Their scores, in the same order. Higher is better.
    learn(scores) {
      round++;
      const top = pupils.map((b, i) => ({ b, s: scores[i] })).sort((a, b) => b.s - a.s).slice(0, keep);
      mean = mean.map((_, i) => top.reduce((s, p) => s + p.b[i], 0) / keep);
      dev = dev.map((_, i) => Math.sqrt(top.reduce((s, p) => s + (p.b[i] - mean[i]) ** 2, 0) / keep) + shake * Math.max(0, 1 - round / calm));
      return top[0].s;
    },
  };
}
