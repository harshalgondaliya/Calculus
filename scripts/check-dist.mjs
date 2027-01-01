/**
 * Verifies generated dist/ output for a given base path ("/" or "/Calculus/").
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const expectedBase = (process.argv[2] || '/Calculus/').trim();
const base = expectedBase.endsWith('/') ? expectedBase : `${expectedBase}/`;
const distDir = resolve(process.cwd(), 'dist');

if (!existsSync(distDir)) {
  console.error('dist/ does not exist. Run a build first.');
  process.exit(1);
}

const errors = [];

const manifest = JSON.parse(readFileSync(resolve(distDir, 'manifest.webmanifest'), 'utf8'));
if (manifest.start_url !== base || manifest.scope !== base) {
  errors.push(`manifest mismatch: start_url=${manifest.start_url}, scope=${manifest.scope}, expected=${base}`);
}

const sw = readFileSync(resolve(distDir, 'sw.js'), 'utf8');
if (!sw.includes(`const BASE = ${JSON.stringify(base)};`)) {
  errors.push(`sw.js BASE mismatch; expected ${base}`);
}

const robots = readFileSync(resolve(distDir, 'robots.txt'), 'utf8');
if (!robots.includes('sitemap-index.xml')) {
  errors.push('robots.txt missing sitemap-index.xml reference');
}

const indexHtml = readFileSync(resolve(distDir, 'index.html'), 'utf8');
if (base === '/' && indexHtml.includes('href="/Calculus/')) {
  errors.push('index.html contains hardcoded /Calculus/ link during root build');
}
if (base === '/Calculus/' && !indexHtml.includes('href="/Calculus/calculators/')) {
  errors.push('index.html missing /Calculus/ prefixed links during GitHub Pages build');
}

const legacySample = readFileSync(resolve(distDir, '7.Inverse/IJE.html'), 'utf8');
const expectedRedirect = `${base}calculators/matrix-inverse/`;
if (!legacySample.includes(`url=${expectedRedirect}`)) {
  errors.push(`Legacy redirect mismatch in IJE.html; expected ${expectedRedirect}`);
}

// Count HTML files
let htmlCount = 0;
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (entry.endsWith('.html')) htmlCount++;
  }
}
walk(distDir);

if (errors.length > 0) {
  console.error(`Build check FAILED for base="${base}":`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Build check PASSED for base="${base}" (${htmlCount} HTML files, manifest, sw, robots, legacy redirects OK).`);
