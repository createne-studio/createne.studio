// Makes the 1200 x 630 picture that shows up when someone shares a page. Each one is taken from the real, running demo.
// Run it after changing a page: npm run build, serve dist on port 4200, then: node scripts/share.mjs
// Needs Playwright (npm i -D playwright), which the site itself doesn't, so it isn't in package.json.
import { chromium } from 'playwright';
const only = process.argv[2]?.split(','), browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 }), base = 'http://localhost:4200';
const brand = (n, c) => `#n=${encodeURIComponent(n)}&c=${c}`, wait = (ms) => page.waitForTimeout(ms);
const arcade = (id) => ['/arcade/', `[data-live=${id}]`], toy = (id, play) => ['/services/campaign-sites/', '.site canvas', async () => { await page.evaluate((v) => { const r = document.querySelector(`[value=${v}]`); r.checked = true; r.dispatchEvent(new Event('change')); }, id); }, play];
const lamps = async () => { await page.mouse.move(640, 440); await page.mouse.down(); await page.mouse.move(1190, 440, { steps: 40 }); await page.mouse.up(); await wait(900); };
const pages = [
  ['gallery', 'campaigns you can play.', 'claw'], ['gallery-claw', 'win something.', 'claw'], ['gallery-bunga-api', 'write your raya wish.', 'bunga-api'], ['gallery-buka', 'rip it open.', 'buka'], ['gallery-roti', 'how wide before it tears?', 'roti'], ['gallery-batik', 'draw your own batik.', 'batik'],
  ['home', 'we make brands playable.', '#baf300', ...arcade('tangkap')], ['arcade', 'three games. one thumb.', '#fff', ...arcade('chope')],
  ['play-tangkap', 'can you catch more than a bot?', '#ffb3d0', ...arcade('tangkap')], ['play-tarik', 'how high can you pull a teh tarik?', '#ffc21a', ...arcade('tarik')], ['play-chope', 'chope it before the aunties do.', '#aee4cd', ...arcade('chope')],
  ['your-brand', 'your brand, playable in ten seconds.', '#fff', '/your-brand/' + brand('nenek gym', 'd6186f'), '#booth'],
  ['tub', 'the tub.', '#baf300', '/tub/', '.stage', () => wait(2500)],
  ['services-branded-games', 'a game with your name on it.', '#fff', '/services/branded-games/' + brand('kucing cola', 'ff6a00'), '#mid'],
  ['services-3d-product-viewers', 'let them pick it up.', '#fff', '/services/3d-product-viewers/' + brand('kucing cola', 'ff6a00'), '#shelf'],
  ['services-campaign-sites', 'one page. one job.', '#fff', ...toy('raya', lamps)],
  ['open-source', "take these. they're free.", '#fff', '/open-source/', '#latih canvas', () => page.check('#fast'), () => wait(6000)],
  ['contact', 'tap, and your brief writes itself.', '#baf300', '/contact/', null],
  ['guides', 'things to know before you spend anything.', '#fff', null],
  ['guides-branded-game-malaysia', 'branded games in malaysia', '#fff', ...arcade('tarik')], ['guides-raya-campaign-game-ideas', 'six raya ideas people can play', '#fff', ...toy('raya', lamps)],
  ['guides-3d-product-viewer-online-shop', 'do you need a 3d product viewer?', '#fff', '/services/3d-product-viewers/' + brand('selipar laju', '0a8f5a'), '#shelf', () => page.click('label:has([value=boba])')],
  ['guides-campaign-site-cost', 'what does a campaign site cost?', '#fff', ...arcade('chope')], ['guides-campaign-calendar-2027', '2027 campaign calendar, malaysia and singapore', '#baf300', null],
  // Build notes. Drafts need: DRAFTS=1 npm run build
  ['notes', 'how we made it, and what broke.', '#fff', '/notes/', '.fig'],
  ['notes-chope', 'a thumb is faster than a mouse', '#fff', '/notes/chope/', '.fig'],
  ['notes-four-dates', 'a stack needs walls', '#fff', '/notes/four-dates/', '.fig'],
  ['notes-packs', 'the can showed us its back', '#fff', '/notes/packs/', '.fig'],
  ['notes-tangkap', 'the bot that got worse with practice', '#fff', '/notes/tangkap/', '.fig'],
  ['notes-tarik', 'twelve seconds is too long', '#fff', '/notes/tarik/', '.fig'],
  ['notes-the-tub', 'a launch page for nothing', '#fff', '/notes/the-tub/', '.fig'],
  ['notes-your-brand', 'your logo never leaves the room', '#fff', '/notes/your-brand/', '.fig'],
];
for (const [slug, title, ground, path, pick, prep, play] of pages) {
  if (only && !only.includes(slug)) continue;
  if (slug === 'home') { // the front page is its own best picture: in our own green, before it has eaten anything
    await page.goto(`${base}/`, { waitUntil: 'networkidle' }); await page.addStyleTag({ content: '.top, .dock, .hud { display: none !important; } main { padding: 0 !important; } .hero { height: 630px !important; border-radius: 0 !important; } .pitch { top: 54px !important; }' }); await page.evaluate(() => dispatchEvent(new Event('resize'))); await wait(5200);
    await page.evaluate(() => { document.querySelector('.hero h1').innerHTML = '<span>we make cool stuff.</span>'; }); await page.addStyleTag({ content: '.pitch, .pitch * { color: #000 !important; transition: none !important; }' }); await wait(+(process.env.WAVE || 500)); await page.screenshot({ path: 'public/share/home.jpg', type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 1200, height: 630 } }); console.log('home'); continue;
  }
  if (slug.startsWith('gallery')) { // the still from scripts/posters.mjs, with the question on top
    await page.goto(`${base}/gallery/`, { waitUntil: 'load' }); await page.evaluate(async ({ title, id }) => {
      const card = document.createElement('div'), img = new Image(), logo = document.querySelector('.top .home svg').cloneNode(true), text = document.createElement('p'), light = id === 'batik'; img.src = `/gallery/${id}-wide.jpg`; await img.decode();
      card.style.cssText = `position:fixed;inset:0;width:1200px;height:630px;z-index:2147483600;overflow:hidden;color:${light ? '#1a1246' : '#fff'};background:#000`; img.style.cssText = `position:absolute;width:1200px;height:auto;top:${light ? -10 : -20}px;left:${light ? 340 : 240}px;transform:scale(${light ? 1.05 : 1})`;
      const shade = document.createElement('div'); shade.style.cssText = `position:absolute;inset:0;background:linear-gradient(90deg, ${{ claw: '#2a0716', 'bunga-api': '#0b0a2c', buka: '#2b0a1e', roti: '#0a0820', batik: '#f1b7b4' }[id]} 24%, transparent 62%)`;
      text.textContent = title; text.style.cssText = 'position:absolute;left:52px;bottom:44px;margin:0;width:560px;font:700 98px/.88 "Gabarito Variable";letter-spacing:-.055em;text-wrap:balance'; logo.style.cssText = 'position:absolute;left:52px;top:46px;width:230px;height:auto'; card.append(img, shade, text, logo); document.documentElement.append(card);
    }, { title, id: ground }); await wait(500); await page.screenshot({ path: `public/share/${slug}.jpg`, type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: 1200, height: 630 } }); console.log(slug); continue;
  }
  await page.goto('about:blank'); await page.goto(base + (path ?? '/guides/'), { waitUntil: 'networkidle' }); await prep?.();
  await page.evaluate(({ title, ground, pick }) => {
    const card = document.createElement('div'), logo = document.querySelector('.top .home svg, .top .home').cloneNode(true), text = document.createElement('p'), dark = document.createElement('div');
    if (pick) { const c = document.querySelector(pick); const shade = getComputedStyle(document.querySelector('.stagebox') ?? document.body).getPropertyValue('--case'); document.body.append(c); const whole = pick === '.stage'; c.style.cssText = `position:fixed;left:${whole ? 0 : 600}px;top:0;width:${whole ? 1200 : 600}px;height:630px;max-width:none;z-index:2147483600;background:${shade || (pick === '.stage' ? ground : '#f1f1f1')}`; }
    card.style.cssText = `color:#000;position:fixed;inset:0;height:630px;width:${pick && ground !== '#baf300' ? 597 : pick ? 600 : 1200}px;z-index:2147483600;background:${pick === '.stage' ? 'none' : ground};box-sizing:border-box;padding:48px 44px;display:flex;flex-direction:column;justify-content:space-between;${pick && ground !== '#baf300' ? 'border-right:4px solid #000' : ''}`;
    text.textContent = title; text.style.cssText = `font:640 ${pick ? (title.length > 30 ? 74 : 92) : 118}px/.94 "Gabarito Variable";letter-spacing:-.045em;text-wrap:balance;margin:0`; logo.style.cssText = 'width:230px;height:auto;display:block'; card.append(logo, text); dark.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:2147483000'; document.body.append(dark, card);
  }, { title, ground, pick });
  await wait(1600); await play?.(); await page.screenshot({ path: `public/share/${slug}.jpg`, type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: 1200, height: 630 } }); console.log(slug);
}
await browser.close();
