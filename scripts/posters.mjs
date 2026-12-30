// Makes the still picture that shows while a gallery piece is loading (and instead of it, where 3D can't run).
// npm run build, serve dist on port 4200, then: node scripts/posters.mjs [id]
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const only = process.argv[2]?.split(','), browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
const ff = (page, sec) => page.evaluate((s) => { for (let i = 0; i < s * 60; i++) piece.piece.step(1 / 60); }, sec), until = (page, state) => page.evaluate((s) => { let n = 0; while (piece.piece.now() !== s && n++ < 2400) piece.piece.step(1 / 60); }, state);
const moments = {
  claw: async (page) => { for (let i = 0; i < 6; i++) { await page.evaluate(() => piece.piece.skip()); await page.evaluate(() => { let n = 0; while (!['carry', 'aim'].includes(piece.piece.now()) && n++ < 2400) piece.piece.step(1 / 60); }); if (await page.evaluate(() => piece.piece.now()) === 'carry') break; } await ff(page, 0.25); },
  'bunga-api': async (page) => { await page.evaluate(() => piece.piece.skip()); await ff(page, 6); const { width: W, height: H } = page.viewportSize(), k = H / 1440, pts = Array.from({ length: 60 }, (_, i) => { const t = 0.15 + (i / 59) * 5.9; return [W / 2 + 175 * k * Math.sin(t) ** 3, H * (W > H ? 0.6 : 0.565) - 10.5 * k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }); await page.mouse.move(...pts[0]); await page.mouse.down(); for (const q of pts) { await page.mouse.move(...q); await ff(page, 0.034); } },
  buka: async (page) => { await page.evaluate(() => { const q = piece.piece; q.step(0.4); q.down({ x: 0, y: 0, nx: -0.45, ny: 0.2, w: 390 }); q.move({ x: 142, y: 0, nx: -0.45, ny: 0.2, w: 390 }, true); }); await ff(page, 0.6); },
  roti: async (page) => { for (const f of [0.8, 0.8, 0.7, 0.55, 0.45, 0.4, 0.32]) { await until(page, 'table'); await page.evaluate((k) => piece.piece.toss(k), f); } await until(page, 'table'); await page.evaluate(() => piece.piece.toss(0.27, -1)); await ff(page, 0.52); },
  batik: async (page) => { await page.evaluate(() => piece.piece.go()); await page.evaluate(() => piece.piece.ahead(2)); for (const [x, y] of [[0.3, 0.3], [0.42, 0.06], [0.06, 0.42], [0.03, 0.03], [0.8, 0.2], [0.2, 0.8], [0.86, 0.86], [0.97, 0.76], [0.76, 0.97], [0.79, 0.79]]) { await page.evaluate(([a, b]) => { piece.piece.tap(a, b); piece.piece.ahead(0.4); }, [x, y]); } await page.evaluate(() => { piece.piece.go(); piece.piece.ahead(9); }); },
};
for (const [id, prep] of Object.entries(moments)) {
  if (only && !only.includes(id)) continue;
  for (const [tail, w, h] of [['', 720, 1440], ['-wide', 1440, 860]]) {
    const page = await browser.newPage({ viewport: { width: tail ? 1440 : 720, height: tail ? 860 : 1440 } }); await page.goto(`http://localhost:4200/gallery/${id}/`); await page.waitForFunction(() => globalThis.piece, null, { timeout: 60000 }); await page.waitForTimeout(500); await prep(page);
    const url = await page.evaluate(([a, b]) => piece.photo(a, b).toDataURL('image/jpeg', 0.8), [w, h]); writeFileSync(`public/gallery/${id}${tail}.jpg`, Buffer.from(url.split(',')[1], 'base64')); await page.close(); console.log(id + tail);
  }
}
await browser.close();
