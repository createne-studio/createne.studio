import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const HOME = 'https://createne.studio';

// Share pictures and search engines need full addresses, and those must be addresses that exist.
// Vercel says which address this project is on. Connect createne.studio there and this does nothing any more.
const real = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : HOME;
const realAddress = {
  name: 'real-address',
  hooks: { 'astro:build:done': ({ dir }) => {
    if (real === HOME) return; const root = fileURLToPath(dir);
    for (const f of readdirSync(root, { recursive: true })) if (/\.(html|xml|txt)$/.test(f)) { const at = join(root, f), was = readFileSync(at, 'utf8'), now = was.replaceAll(HOME, real); if (now !== was) writeFileSync(at, now); }
  } },
};

// Plain static files. On Cloudflare Pages: build command "npm run build", output folder "dist".
export default defineConfig({
  site: HOME,
  trailingSlash: 'always',
  integrations: [sitemap(), realAddress],
  build: { format: 'directory' },
  // Keep every script in its own file, so the security headers can ban inline ones.
  vite: { build: { assetsInlineLimit: 0 } },
});
