/**
 * Local-first storage utilities with safe migration from legacy "mathlab-*" keys.
 */

export interface RecentTool {
  slug: string;
  title: string;
  ts: number;
}

export interface PracticeStats {
  attempted: number;
  correct: number;
  answeredIds?: string[];
  wrongIds?: string[];
}

export type ThemeMode = 'light' | 'dark' | 'system';

const KEYS = {
  theme: { next: 'calculus-theme', legacy: 'mathlab-theme' },
  favs: { next: 'calculus-favs', legacy: 'mathlab-favs' },
  recents: { next: 'calculus-recents', legacy: 'mathlab-recents' },
  practice: { next: 'calculus-practice', legacy: 'mathlab-practice' },
} as const;

function readRaw(key: keyof typeof KEYS): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const { next, legacy } = KEYS[key];
    const current = window.localStorage.getItem(next);
    if (current !== null) return current;
    const old = window.localStorage.getItem(legacy);
    if (old !== null) {
      window.localStorage.setItem(next, old);
      return old;
    }
  } catch {
    // Ignore restricted storage contexts (private mode, sandboxed iframes).
  }
  return null;
}

function writeRaw(key: keyof typeof KEYS, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS[key].next, value);
  } catch {
    // Ignore quota or privacy errors.
  }
}

export function getStoredTheme(): ThemeMode {
  const val = readRaw('theme');
  return val === 'light' || val === 'dark' || val === 'system' ? val : 'system';
}

export function setStoredTheme(mode: ThemeMode): void {
  writeRaw('theme', mode);
}

export function getFavorites(): string[] {
  const raw = readRaw('favs');
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(slug: string): boolean {
  const favs = getFavorites();
  const exists = favs.includes(slug);
  const next = exists ? favs.filter((s) => s !== slug) : [...favs, slug];
  writeRaw('favs', JSON.stringify(next));
  return !exists;
}

export function getRecents(): RecentTool[] {
  const raw = readRaw('recents');
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((r): r is RecentTool => r && typeof r.slug === 'string' && typeof r.title === 'string')
      : [];
  } catch {
    return [];
  }
}

export function recordRecent(slug: string, title: string): void {
  const list = getRecents();
  const next = [{ slug, title, ts: Date.now() }, ...list.filter((r) => r.slug !== slug)].slice(0, 12);
  writeRaw('recents', JSON.stringify(next));
}

export function getPracticeStats(): PracticeStats {
  const raw = readRaw('practice');
  if (!raw) return { attempted: 0, correct: 0, answeredIds: [], wrongIds: [] };
  try {
    const p = JSON.parse(raw);
    return {
      attempted: Number.isFinite(p?.attempted) ? p.attempted : 0,
      correct: Number.isFinite(p?.correct) ? p.correct : 0,
      answeredIds: Array.isArray(p?.answeredIds) ? p.answeredIds : [],
      wrongIds: Array.isArray(p?.wrongIds) ? p.wrongIds : [],
    };
  } catch {
    return { attempted: 0, correct: 0, answeredIds: [], wrongIds: [] };
  }
}

export function setPracticeStats(stats: PracticeStats): void {
  writeRaw('practice', JSON.stringify(stats));
}

export function exportProgressPayload() {
  return {
    app: 'calculus.',
    version: 2,
    exportedAt: new Date().toISOString(),
    theme: getStoredTheme(),
    favs: getFavorites(),
    recents: getRecents(),
    practice: getPracticeStats(),
  };
}

export function importProgressPayload(rawJson: string): { ok: boolean; message: string } {
  try {
    const data = JSON.parse(rawJson);
    if (!data || typeof data !== 'object') {
      return { ok: false, message: 'Selected file is not a valid JSON backup.' };
    }
    if (Array.isArray(data.favs)) {
      writeRaw('favs', JSON.stringify(data.favs.filter((x: unknown): x is string => typeof x === 'string')));
    }
    if (Array.isArray(data.recents)) {
      const valid = data.recents
        .filter((r: any) => r && typeof r.slug === 'string' && typeof r.title === 'string')
        .slice(0, 12);
      writeRaw('recents', JSON.stringify(valid));
    }
    if (data.practice && typeof data.practice.attempted === 'number' && typeof data.practice.correct === 'number') {
      setPracticeStats({
        attempted: Math.max(0, Math.floor(data.practice.attempted)),
        correct: Math.max(0, Math.floor(data.practice.correct)),
        answeredIds: Array.isArray(data.practice.answeredIds) ? data.practice.answeredIds : [],
        wrongIds: Array.isArray(data.practice.wrongIds) ? data.practice.wrongIds : [],
      });
    }
    return { ok: true, message: 'Progress imported successfully.' };
  } catch {
    return { ok: false, message: 'Could not read that file. Make sure it is a valid progress JSON export.' };
  }
}

export function clearAllLocalData(): void {
  if (typeof window === 'undefined') return;
  try {
    Object.values(KEYS).forEach(({ next, legacy }) => {
      window.localStorage.removeItem(next);
      window.localStorage.removeItem(legacy);
    });
  } catch {
    // Ignore storage errors.
  }
}
