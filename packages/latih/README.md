# latih

Teach a tiny brain to play your game. Many of them try, the best ones teach the next round, repeat.

*Latih* is Malay for "train".

```js
import { brain, school } from './latih.js';

const mind = brain(4, 6);                    // 4 numbers in, 6 cells in the middle, 1 number out
const lessons = school({ size: mind.size });

for (let round = 0; round < 40; round++) {
  const pupils = lessons.next();             // 80 slightly different brains
  lessons.learn(pupils.map(playOneGame));    // you score each one. Higher is better
}
save(lessons.best);
```

In your game: `const move = mind.think(weights, [ballX, ballY, myX, mySpeed])` gives a number from -1 to 1.

| | |
|---|---|
| `people`, `keep` | 80 try, the best 12 teach. Both can change |
| `spread` | how different the first ones are. Default 0.8 |
| `shake`, `calm` | extra randomness that fades out over `calm` rounds |
| `random` | pass your own so you can get the same result twice |

**Test it on rounds it has never practised.** Ours looked better and better while it was getting worse.

**Good for** a rival in a small game: a few hundred numbers, a few minutes of training. **Not good for** anything you'd call AI in a meeting.

MIT. It trained the bot in [Tangkap](https://createne.studio/play/tangkap/): 217 numbers, 35,600 rounds, 50 seconds on one computer.
