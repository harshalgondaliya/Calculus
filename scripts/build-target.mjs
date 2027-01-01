/**
 * Cross-platform Astro build runner for GitHub Pages (/Calculus/) and Vercel (/).
 * Also emits host-specific manifest.webmanifest, sw.js, robots.txt, and legacy redirects into dist/.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const target = process.argv[2] || 'auto';

function normalizeBase(raw) {
  const input = (raw || '/').trim();
  if (!input || input === '/') return '/';
  const lead = input.startsWith('/') ? input : `/${input}`;
  return lead.endsWith('/') ? lead : `${lead}/`;
}

let site = process.env.ASTRO_SITE;
let base = process.env.ASTRO_BASE;

if (target === 'pages') {
  site = site || 'https://harshalgondaliya.github.io';
  base = base || '/Calculus';
} else if (target === 'vercel') {
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  site = site || (vercelUrl ? `https://${vercelUrl}` : 'https://harshalgondaliya.github.io');
  base = base || '/';
} else if (process.env.VERCEL) {
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  site = site || (vercelUrl ? `https://${vercelUrl}` : 'https://harshalgondaliya.github.io');
  base = base || '/';
} else {
  site = site || 'https://harshalgondaliya.github.io';
  base = base || '/Calculus';
}

const cleanSite = site.replace(/\/+$/, '');
const cleanBase = normalizeBase(base);
const canonicalSite = (process.env.CANONICAL_SITE || cleanSite).replace(/\/+$/, '');
const canonicalBase = normalizeBase(process.env.CANONICAL_BASE || cleanBase);

const distDir = resolve(process.cwd(), 'dist');
rmSync(distDir, { recursive: true, force: true });

console.log(`Building for target="${target}" site="${cleanSite}" base="${cleanBase}" canonical="${canonicalSite}${canonicalBase}"`);

const astroBin = resolve(process.cwd(), 'node_modules/astro/astro.js');
const result = spawnSync(process.execPath, [astroBin, 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ASTRO_SITE: cleanSite,
    ASTRO_BASE: cleanBase,
    CANONICAL_SITE: canonicalSite,
    CANONICAL_BASE: canonicalBase,
  },
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

// Write host-specific manifest.webmanifest
const manifest = {
  name: 'calculus. — Computational Mathematics Workbook',
  short_name: 'calculus.',
  description: 'Verified calculators, step-by-step derivations, interactive graphs, formula sheets, and exam practice for calculus, linear algebra, numerical methods, statistics, and AI/ML math.',
  start_url: cleanBase,
  scope: cleanBase,
  display: 'standalone',
  background_color: '#111113',
  theme_color: '#2563EB',
  icons: [
    {
      src: `${cleanBase}icons/icon.svg`,
      sizes: 'any',
      type: 'image/svg+xml',
      purpose: 'any maskable',
    },
  ],
};
writeFileSync(resolve(distDir, 'manifest.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

// Write host-specific service worker
const sw = `const CACHE_NAME = 'calculus-v3.0.0';
const BASE = ${JSON.stringify(cleanBase)};
const CORE_ASSETS = [
  BASE,
  BASE + 'offline/',
  BASE + 'formulas/',
  BASE + 'practice/',
  BASE + 'icons/icon.svg',
  BASE + 'manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => undefined))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request).then((r) => r || caches.match(BASE + 'offline/')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        })
    )
  );
});
`;
writeFileSync(resolve(distDir, 'sw.js'), sw, 'utf8');

// Write host-specific robots.txt pointing to canonical sitemap
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${canonicalSite}${canonicalBase}sitemap-index.xml\n`;
writeFileSync(resolve(distDir, 'robots.txt'), robots, 'utf8');

// Write host-specific legacy redirect stubs preserving all original v1 HTML URLs
const legacyRedirects = [
  ['1.Lagrange/lagrange.html', 'calculators/lagrange-interpolation/'],
  ['1.Newton_Divided_difference/newton_divided.html', 'calculators/newton-divided-difference/'],
  ['1.Newton_interpolation/newton_interpolation.html', 'calculators/newton-forward/'],
  ['2.Gauss/gauss_jacobi.html', 'calculators/gauss-jacobi/'],
  ['2.Gauss/gauss_seidal.html', 'calculators/gauss-seidel/'],
  ['3.Coorelation/kp.html', 'calculators/pearson-correlation/'],
  ['3.Coorelation/sr.html', 'calculators/spearman-correlation/'],
  ['4.Numerical_Integration/si1.html', 'calculators/simpsons-1-3-rule/'],
  ['4.Numerical_Integration/si2.html', 'calculators/simpsons-3-8-rule/'],
  ['4.Numerical_Integration/tr.html', 'calculators/trapezoidal-rule/'],
  ['5.Gauss_Rank/r.html', 'calculators/matrix-rank/'],
  ['6.Elimination/el.html', 'calculators/gaussian-elimination/'],
  ['7.Inverse/IJE.html', 'calculators/matrix-inverse/'],
  ['7.Inverse/LJE.html', 'calculators/gauss-jordan-linear/'],
];

for (const [legacyFile, destRel] of legacyRedirects) {
  const localDest = `${cleanBase}${destRel}`;
  const canonicalDest = `${canonicalSite}${canonicalBase}${destRel}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${localDest}"><link rel="canonical" href="${canonicalDest}"><title>Redirecting…</title></head><body><p>Moved to <a href="${localDest}">${localDest}</a>.</p><script>location.replace(${JSON.stringify(localDest)})</script></body></html>\n`;
  const outPath = resolve(distDir, legacyFile);
  mkdirSync(resolve(outPath, '..'), { recursive: true });
  writeFileSync(outPath, html, 'utf8');
}

console.log(`Generated host-specific manifest, service worker, robots.txt, and ${legacyRedirects.length} legacy redirects in dist/.`);
