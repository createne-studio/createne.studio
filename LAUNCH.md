# Before this goes live

Things only the owner can do. Roughly in this order.

1. **Let Claude reach the repo** (optional): install the Claude GitHub App on the `createne-studio` organisation.
2. **Domain:** sort out createne.studio. The links in share pictures and briefs use it.
3. **Cloudflare Pages:** connect this repo. Build command `npm run build`, output folder `dist`, environment variable `NODE_VERSION` = `22`. Then add the domain.
4. **Email:** turn on Cloudflare Email Routing and send `hello@createne.studio` to your inbox. Every contact button uses that address.
5. **Prices:** fill in `prices` in `src/data/services.js`. Until then the pages say "tell me the job, i'll send you a number".
6. **WhatsApp** (optional): set `WHATSAPP` in `src/data/site.js`.
7. **Build notes:** read the seven drafts in the open pull request. Set `draft: false` on the ones you like, then merge.
8. **Open source:** make the repo public so the GitHub links work for visitors. Check the name in `packages/*/LICENSE`. `npm publish` from each folder in `packages/` if you want them on npm.
9. **Google Search Console:** add the site and submit `https://createne.studio/sitemap-index.xml`.

## Check on real phones

This was tested in a desktop browser pretending to be a phone, not on a real one.

- a mid-range Android: `/tub/`, `/services/3d-product-viewers/` and all three games. Is it smooth?
- an iPhone: sound, the games, and saving a picture from `/your-brand/`
- send a link in WhatsApp and see if the picture shows up

## Every December

Update `src/data/calendar.js`, the calendar guide and the Raya guide.
