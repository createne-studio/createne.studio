import { defineConfig } from 'astro/config';

// Plain static files. On Cloudflare Pages: build command "npm run build", output folder "dist".
export default defineConfig({
  site: 'https://createne.studio',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Keep every script in its own file, so the security headers can ban inline ones.
  vite: { build: { assetsInlineLimit: 0 } },
});
