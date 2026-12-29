# createne.studio

The studio site. Astro, static output, no trackers and no server.

```bash
npm install
npm run dev      # work on it
npm run build    # writes dist/
npm test         # checks the game rules
```

## Where things are

| Folder | What's in it |
|---|---|
| `src/pages` | One file per page |
| `src/layouts/Base.astro` | The header, menu, footer and page details every page shares |
| `src/data` | Facts used in more than one place: email, menu, games, prices |
| `src/games` | The games. Rules, drawing and controls are kept apart |
| `src/scripts` | Everything else that moves |

## House rules

- createne is volt `#baf300`, black and white. Any other colour belongs to a project.
- Never put volt text on white. It can't be read.
- Only real, running things go in the windows. No stock pictures, no made-up clients or numbers.
- Every page must still make sense if 3D or sound doesn't load.

## Deploy on Cloudflare Pages

Build command `npm run build`, output folder `dist`.
