# createne.studio

The website of createne, a one-person studio that makes brands playable. Built with [Astro](https://astro.build). It comes out as plain files, with no server and nothing loaded from anyone else.

```
npm install
npm run dev        # work on it
npm run build      # make the site in dist/
npm test           # the rules of the games, the brief builder and the packages
npm run check      # after a build: titles, links, share pictures, sitemap
```

**Cloudflare Pages:** build command `npm run build`, output folder `dist`, Node 22. Security headers are in `public/_headers`.

**Vercel:** needs no settings. Security headers are in `vercel.json`. Keep the two the same.

## Where things are

| | |
|---|---|
| `src/data/site.js` | email, WhatsApp, menu |
| `src/data/services.js` | words and **prices** for the service pages |
| `src/data/brief.js` | the questions on the contact page |
| `src/data/calendar.js` | festive dates. Update once a year |
| `src/games/` | the three games. `rules.js` or `sim.js` is the game, `art.js` is the drawing |
| `src/scripts/toys.js` | the four campaign toys |
| `src/scripts/wall.js`, `dots.js` | the wall of tiles, and the small game that runs on it |
| `src/scripts/console3d.js` | the big C that eats cartridges |
| `src/scripts/plugged.js` | which colour the whole site runs on |
| `src/scripts/tub3d.js`, `shelf3d.js` | the tub, the can and the other packs in 3D |
| `src/guides/` | the guides, as Markdown |
| `packages/` | the open source pieces. The site uses these exact files |
| `scripts/share.mjs` | makes the pictures people see when a page is shared |
| `scripts/posters.mjs` | makes the still picture behind every gallery piece |
| `src/gallery/` | the 3D pieces: `claw`, `bunga`, `buka` (its characters are in `cards.js`), `roti`, `batik`, and `stage.js`, which runs them |
| `src/data/gallery.js` | the gallery's order and words |

## Rules this site keeps

- One lime, `#baf300`, plus black and white. Any other colour belongs to a game or a visitor's brand.
- Every demo is our own concept. No real brands, clients, numbers or quotes that aren't true.
- Logos people add stay in their browser.
- Every page has to make sense without 3D, without sound and with animation turned off.

The code in `packages/` is MIT. The games, drawings, words and the createne name are not.
