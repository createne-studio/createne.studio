// Checks the finished site: npm run build, then npm run check.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const DIST = new URL('../dist', import.meta.url).pathname, files = readdirSync(DIST, { recursive: true }).filter((f) => f.endsWith('.html')), pages = files.map((f) => ({ f, html: readFileSync(join(DIST, f), 'utf8') })), get = (h, re) => h.match(re)?.[1];
const real = pages.filter((p) => !p.html.includes('content="noindex"'));

test('every page has its own title and description, at a length that isn\'t cut off', () => {
  const titles = new Set(), abouts = new Set();
  for (const { f, html } of real) { const t = get(html, /<title>([^<]*)</), d = get(html, /name="description" content="([^"]*)"/); assert.ok(t && t.length <= 75, `${f} title ${t?.length}`); assert.ok(d && d.length >= 70 && d.length <= 170, `${f} description ${d?.length}`); assert.ok(!titles.has(t) && !abouts.has(d), f); titles.add(t); abouts.add(d); }
});
test('every page has one h1, a share picture that exists, and readable structured data', () => {
  for (const { f, html } of real) { assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, f); const pic = get(html, /og:image" content="https:\/\/createne\.studio([^"?]*)[^"]*"/); assert.ok(existsSync(join(DIST, pic)), `${f} ${pic}`); assert.ok(JSON.parse(get(html, /ld\+json">(.*?)<\/script>/s))['@graph'].length, f); }
});
test('every link inside the site goes somewhere', () => {
  for (const { f, html } of pages) for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) { const [path, hash] = link.split('#'), clean = path.split('?')[0], file = join(DIST, clean.endsWith('/') ? `${clean}index.html` : clean); assert.ok(existsSync(file) && statSync(file).isFile(), `${f} -> ${link}`); if (hash) assert.ok(readFileSync(file, 'utf8').includes(`id="${hash}"`), `${f} -> ${link}`); }
});
test('no inline scripts, so the security header can block them', () => { for (const { f, html } of pages) for (const [tag] of html.matchAll(/<script[^>]*>/g)) assert.ok(/src=|ld\+json/.test(tag), `${f} ${tag}`); });
test('nothing is loaded from another company', () => { for (const { f, html } of pages) for (const [, url] of html.matchAll(/(?:src|srcset)="(https?:[^"]*)"/g)) assert.fail(`${f} ${url}`); });
test('every page is in the sitemap', () => { const map = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8'); for (const { f } of real) assert.ok(map.includes(`https://createne.studio/${f.replace(/index\.html$/, '')}<`), f); });
