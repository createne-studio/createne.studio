# createne.studio

The studio site and its first demo. Plain HTML, CSS and JavaScript, with no build step and nothing to install.

## Run it

```bash
npx serve .
```

Opening `index.html` by double-clicking won't work, because browsers block JavaScript modules on `file://`.

## What's where

| File | What it does |
|---|---|
| `index.html` | All the words, and the logo |
| `site.css` | The look |
| `js/main.js` | Connects everything: the big C, its cables, the flavours, the side menu |
| `js/live.js` | Tangkap playing itself, and the drawing of the bot's brain |
| `js/tub.js` | The 3D tub. No 3D library, so it works on every phone |
| `js/heap.js` | The lime band where things land |
| `js/pile.js` | The physics. Knows nothing about the page |
| `js/things.js` | What the big C can make |
| `js/run.js` | Runs each drawing only while it's on screen |
| `tangkap/` | The game. Works on its own at `/tangkap/` |
| `tangkap/train.mjs` | Teaches the bot from zero and writes `bot.js`. Run `node train.mjs` in that folder |

## House rules

- createne is volt `#baf300`, black and white. Any other colour belongs to a project.
- Never put volt text on white. It can't be read.
- Only real, running things go in the windows. No stock pictures, and no made-up clients or numbers.
- Brands that stand alone don't go on this site.

## Deploy

Any static host. Leave the build command empty and serve the root folder.
