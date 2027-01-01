import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

function normalizeBase(raw) {
  const value = (raw || '/').trim();
  if (!value || value === '/') return '/';
  const withLead = value.startsWith('/') ? value : `/${value}`;
  return withLead.endsWith('/') ? withLead.slice(0, -1) : withLead;
}

const site = (process.env.ASTRO_SITE || 'https://harshalgondaliya.github.io').replace(/\/+$/, '');
const base = normalizeBase(process.env.ASTRO_BASE || (process.env.VERCEL ? '/' : '/Calculus'));

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/offline/') && !page.includes('/404'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      chunkSizeWarningLimit: 700,
    },
  },
});
