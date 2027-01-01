/**
 * Base-path and canonical URL helpers shared by Astro pages and React islands.
 * Works identically under "/" (Vercel) and "/Calculus/" (GitHub Pages).
 */

export function normalizeBase(raw?: string): string {
  const input = (raw || '/').trim();
  if (!input || input === '/') return '/';
  const withLeading = input.startsWith('/') ? input : `/${input}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function getBaseUrl(): string {
  return normalizeBase(import.meta.env.BASE_URL);
}

/**
 * Joins a site-relative path onto the active Astro base URL without double slashes.
 */
export function withBase(path: string, baseOverride?: string): string {
  const base = normalizeBase(baseOverride ?? import.meta.env.BASE_URL);
  const clean = path.replace(/^\/+/, '');
  if (!clean) return base;
  return `${base}${clean}`;
}

/**
 * Builds an absolute canonical URL for the configured primary production origin.
 */
export function buildCanonicalUrl(siteOrigin: string, basePath: string, routePath: string): string {
  const origin = siteOrigin.replace(/\/+$/, '');
  const base = normalizeBase(basePath);
  const route = routePath.replace(/^\/+/, '');
  if (!route) return `${origin}${base}`;
  return `${origin}${base}${route}`;
}
