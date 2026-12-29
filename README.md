# createne.studio

The studio site. One page, plain HTML, CSS and JavaScript. No build step and nothing to install.

## Run it

```bash
npx serve .
```

Opening `index.html` by double-clicking won't work, because browsers block JavaScript modules on `file://`.

## What's where

| File | What it does |
|---|---|
| `index.html` | All the words, the project panels and the logo |
| `site.css` | The look. Each project has its own block under "projects" |
| `js/press.js` | The big C: opens the lid, makes a thing, draws the pile |
| `js/pile.js` | The physics. Knows nothing about the page |
| `js/things.js` | What the big C can make |
| `js/stamp.js` | Signs each project when you scroll to it |

## Add a project

1. Copy the `<article>` template from the comment in `index.html` and give it a new class.
2. Give that class its own background, text colour, typeface and column span in `site.css`.
3. Add the typeface to the font links in the `<head>`.
4. Keep the `signed` mark if it's real. Leave it out if it isn't yet.

## Add a thing the C can make

Add an entry to `js/things.js`: a drawing in a 100 x 100 box, and what the page says when it lands.

## House rules

- createne is volt `#baf300`, black and white. Any other colour belongs to a project.
- Never put volt text on white. It can't be read.
- Brands that stand alone don't go on this site.

## Deploy

Any static host. Leave the build command empty and serve the root folder.
