# timbun

Circles that fall, bounce, roll and pile up. It does the numbers, you do the drawing.

*Timbun* is Malay for "pile up".

```js
import { createPile } from './timbun.js';

const pile = createPile({ bounce: 0.3 });
pile.resize(400, 300);
pile.add({ x: 200, y: 0, r: 24 });

function frame() {
  pile.step(); pile.step();              // each step is 1/120 of a second
  for (const b of pile.bodies) draw(b.x, b.y, b.a, b.r * b.size);
  if (!pile.asleep()) requestAnimationFrame(frame);
}
frame();
```

| | |
|---|---|
| `createPile({ gravity, bounce, topSpeed, grip })` | all optional. Change them later through `pile.set` |
| `resize(width, height, posts, radius)` | the room, some fixed circles to bump into, and a new size for everyone |
| `add({ x, y, r, vx, vy, w })` | drop one in. You get the body back |
| `remove(body)` | take one out |
| `step()` | move everything on by 1/120 of a second |
| `settle()` | skip ahead until nothing moves. Good for people who turned animation off |
| `asleep()` | true when nothing is moving, so you can stop drawing |

Set `body.held = true` while someone drags one, and give it a speed when they let go.

**Good for** up to about 60 circles. It checks every pair, so hundreds will be slow. **Not good for** boxes. Everything is round.

MIT. Used at the bottom of [createne.studio](https://createne.studio).
