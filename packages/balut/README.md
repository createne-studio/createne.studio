# balut

Wrap a flat picture round a cylinder, on a plain 2D canvas. No WebGL and no 3D library.

*Balut* is Malay for "wrap".

```js
import { wrap, shine } from './balut.js';

const can = { x: 200, y: 60, r: 90, tall: 180, turn: 0 };
wrap(ctx, label, can);
shine(ctx, can);
```

`label` is any image or canvas. Its left and right edges meet at the back. Change `turn` to spin it.

| | |
|---|---|
| `x`, `y` | the middle of the top edge |
| `r`, `tall` | radius and height |
| `turn` | in radians. At 0 the middle of the label faces you |
| `tilt` | 0 is eye level, 0.3 is looking down at it. Default 0.17 |
| `slice` | how wide each strip is. Smaller is smoother and slower. Default 0.5 |

`drum(ctx, can)` gives you the outline, if you want to fill or clip it yourself.

**Good for** one or two cans, tubs or cups, and as the spare for phones that can't show 3D. **Not good for** a whole shelf: it draws a few hundred strips for each one.

MIT. Used for the spare tub on [createne.studio/tub](https://createne.studio/tub/).
