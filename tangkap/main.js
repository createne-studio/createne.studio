import { W, H, TRAY_W, SPEED, LENGTH, POINTS, drops, start, step, see, think } from './sim.js';
import { bots, curve } from './bot.js';
import { scene, things } from './art.js';

const $ = (id) => document.getElementById(id);
const canvas = $('stage'), c = canvas.getContext('2d'), game = $('game');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const DT = 1 / 60;
let state = 'idle', you, bot, rival = bots[1], boxes, target = 50, keys = 0, clock = 0, owed = 0, last = 0, t = 0, pops = { you: [], bot: [] };

function layout() {
  const w = game.clientWidth, h = game.clientHeight, d = Math.min(2, devicePixelRatio || 1);
  canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
  const wide = w > h * 1.05;
  game.classList.toggle('wide', wide);
  if (wide) {
    const s = Math.min(w / 2 / (W + 8), (h - 64) / H);
    boxes = { you: { x: 0, y: 0, w: w / 2, h, s }, bot: { x: w / 2, y: 0, w: w / 2, h, s } };
  } else {
    const s = Math.min(w / W, (h * 0.64) / H), top = h - H * s;
    boxes = { bot: { x: 0, y: 0, w, h: top, s: (top - 58) / H }, you: { x: 0, y: top, w, h: H * s, s } };
  }
  game.style.setProperty('--split', `${boxes.you.y}px`);
  paint();
}

function paint() {
  if (!you) return;
  scene(c, boxes.bot, 'bot', bot, t, pops.bot);
  scene(c, boxes.you, 'you', you, t, pops.you);
}

function deal() { const list = drops((Math.random() * 1e9) | 0); you = start(list); bot = start(list); pops = { you: [], bot: [] }; }

// Small sounds, made in the browser. Off until someone presses play.
let audio, loud = true;
function sound(from, to, long, type = 'square') {
  if (!audio || !loud) return;
  const o = audio.createOscillator(), g = audio.createGain(), now = audio.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, now); o.frequency.exponentialRampToValueAtTime(to, now + long);
  g.gain.setValueAtTime(0.06, now); g.gain.exponentialRampToValueAtTime(0.0005, now + long);
  o.connect(g).connect(audio.destination); o.start(now); o.stop(now + long);
}

function turn(world, move, who) {
  for (const got of step(world, move, DT)) {
    const p = POINTS[got.kind];
    pops[who].push({ x: got.x, age: 0, text: p > 0 ? `+${p}` : 'boom' });
    if (who === 'you' && state === 'play') p === 1 ? sound(520, 780, 0.09) : p === 3 ? sound(620, 1400, 0.2) : sound(160, 40, 0.35, 'sawtooth');
  }
  for (const p of pops[who]) p.age += DT;
  pops[who] = pops[who].filter((p) => p.age < 0.8);
}

function tick() {
  t += DT;
  if (state === 'count') {
    const before = Math.ceil(clock); clock -= DT;
    if (Math.ceil(clock) !== before) clock > 0 ? sound(440, 440, 0.1) : sound(880, 880, 0.25);
    $('clock').textContent = Math.max(1, Math.ceil(clock));
    if (clock <= 0) state = 'play';
    return;
  }
  const aim = keys || Math.max(-1, Math.min(1, (target - you.x) / (SPEED * DT)));
  turn(you, state === 'play' ? aim : think(bots[1].brain, see(you)), 'you'); // before a game, the bots play each other
  turn(bot, think((state === 'play' ? rival : bots[2]).brain, see(bot)), 'bot');
  if (state === 'play') {
    $('you').textContent = you.score; $('bot').textContent = bot.score;
    $('clock').textContent = Math.max(0, Math.ceil(LENGTH - you.t));
    if (you.t >= LENGTH) finish();
  } else if (you.t >= LENGTH) deal();
}

function frame(now) {
  owed += Math.min(0.1, (now - last) / 1000); last = now;
  const still = state === 'over' || (state === 'idle' && calm.matches);
  while (owed >= DT) { if (!still) tick(); owed -= DT; }
  if (!still) paint();
  requestAnimationFrame(frame);
}

function play() {
  audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
  rival = bots[+document.querySelector('input[name=rival]:checked').value];
  deal(); target = 50; keys = 0; clock = 3; state = 'count';
  $('you').textContent = $('bot').textContent = 0; $('clock').textContent = 3;
  game.className = game.className.replace(/ ?(idle|over)/g, '') + ' on';
  $('menu').hidden = $('end').hidden = true;
  game.scrollIntoView({ block: 'start' }); canvas.focus({ preventScroll: true });
}

function finish() {
  state = 'over';
  game.classList.remove('on'); game.classList.add('over');
  const won = you.score > bot.score, tie = you.score === bot.score;
  $('result').textContent = won ? 'you win!' : tie ? 'a tie.' : 'the bot wins.';
  $('score').textContent = `you ${you.score}, ${rival.name} ${bot.score}`;
  $('voucher').hidden = !won;
  const next = bots[bots.indexOf(rival) + 1];
  $('nudge').textContent = won ? (next ? `now try the ${next.name}. it's had ${next.rounds.toLocaleString('en')} rounds of practice.` : 'that was the champion. nobody trained you for this.') : rival.rounds ? `it's had ${rival.rounds.toLocaleString('en')} rounds of practice. you've had fewer.` : 'and it had never played before.';
  if (won && next) document.querySelector(`input[name=rival][value="${bots.indexOf(next)}"]`).checked = true;
  $('again').textContent = won && next ? `play the ${next.name}` : 'play again';
  $('end').hidden = false; $('again').focus({ preventScroll: true });
  won ? sound(500, 1500, 0.5) : sound(400, 120, 0.5);
}

// Steering: finger, mouse or arrow keys.
const steer = (e) => { const b = boxes.you, x = e.clientX - canvas.getBoundingClientRect().left; target = Math.max(TRAY_W / 2, Math.min(W - TRAY_W / 2, (x - b.x - (b.w - W * b.s) / 2) / b.s)); keys = 0; };
canvas.addEventListener('pointerdown', (e) => { if (state === 'play' || state === 'count') { canvas.setPointerCapture(e.pointerId); steer(e); } });
canvas.addEventListener('pointermove', steer);
const arrows = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 };
addEventListener('keydown', (e) => { if (arrows[e.key] && (state === 'play' || state === 'count')) { keys = arrows[e.key]; e.preventDefault(); } });
addEventListener('keyup', (e) => { if (arrows[e.key] === keys) { keys = 0; if (you) target = you.x; } });

$('go').addEventListener('click', play);
$('again').addEventListener('click', play);
$('change').addEventListener('click', () => { state = 'idle'; deal(); game.classList.replace('over', 'idle'); $('end').hidden = true; $('menu').hidden = false; });
$('mute').addEventListener('click', (e) => { loud = !loud; e.target.textContent = loud ? 'sound on' : 'sound off'; e.target.setAttribute('aria-pressed', loud); });

$('rivals').innerHTML = bots.map((b, i) => `<label><input type="radio" name="rival" value="${i}"${i === 1 ? ' checked' : ''}><b>${b.name}</b><span>${b.rounds ? `${b.rounds.toLocaleString('en')} rounds of practice` : 'has never played'}</span></label>`).join('');
for (const el of document.querySelectorAll('[data-thing]')) {
  const k = el.getContext('2d'); el.width = el.height = 132; k.translate(66, 68); k.scale(4.6, 4.6); k.lineJoin = k.lineCap = 'round'; things[el.dataset.thing](k);
}

// The learning curve, straight from the training run.
const far = curve.at(-1)[0], X = (n) => 46 + (n / far) * 640, Y = (v) => 270 - (v / 43) * 240;
$('chart').innerHTML = `<g class="grid">${[0, 10, 20, 30, 40].map((v) => `<path d="M46 ${Y(v)}H686"/><text x="36" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}</g>
  <path class="curve" d="M${curve.map(([n, v]) => `${X(n).toFixed(1)} ${Y(v).toFixed(1)}`).join('L')}"/>
  ${bots.map((b, i) => `<circle cx="${X(b.rounds)}" cy="${Y(b.average)}" r="8"/><text class="name" x="${X(b.rounds) + [16, 16, 0][i]}" y="${Y(b.average) + [6, 8, 36][i]}" text-anchor="${i === 2 ? 'end' : 'start'}">${b.name}: ${Math.round(b.average)}</text>`).join('')}
  <text x="46" y="298">0 rounds</text><text x="686" y="298" text-anchor="end">${far.toLocaleString('en')} rounds</text>`;
$('total').textContent = far.toLocaleString('en');

deal(); layout();
new ResizeObserver(layout).observe(game);
document.fonts?.ready.then(paint);
requestAnimationFrame((now) => { last = now; frame(now); });
