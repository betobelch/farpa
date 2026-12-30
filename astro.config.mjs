import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import barbearia from './src/dados/barbearia.json' with { type: 'json' };

export default defineConfig({
  site: barbearia.url,
  trailingSlash: 'always',
  integrations: [sitemap()],
  // CSS embutido: uma requisição a menos antes da primeira pintura.
  build: { inlineStylesheets: 'always' },
  // Nenhum script embutido, para a CSP dispensar 'unsafe-inline' em scripts.
  vite: { build: { assetsInlineLimit: 0 } },
});
