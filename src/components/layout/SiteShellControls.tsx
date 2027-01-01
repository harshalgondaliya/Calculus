import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Search, Sun, Monitor, X, Menu, ArrowRight } from 'lucide-react';
import { CALCULATORS, MODULES } from '@/content/registry';
import { FORMULAS } from '@/content/formulas';
import { withBase } from '@/lib/paths';
import { getStoredTheme, setStoredTheme, type ThemeMode } from '@/lib/storage';

export const ThemeToggle: React.FC = () => {
  const [mode, setMode] = useState<ThemeMode>('system');

  useEffect(() => {
    const saved = getStoredTheme();
    setMode(saved);
    applyTheme(saved);
  }, []);

  const applyTheme = (next: ThemeMode) => {
    const root = document.documentElement;
    if (next === 'system') {
      const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', next);
    }
  };

  const cycle = () => {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(mode) + 1) % order.length];
    setMode(next);
    setStoredTheme(next);
    applyTheme(next);
  };

  const label = mode === 'light' ? 'Light' : mode === 'dark' ? 'Dark' : 'System';
  return (
    <button
      onClick={cycle}
      className="btn-secondary !px-2 !py-1.5"
      aria-label={`Color theme: ${label}. Click to switch.`}
      title={`Theme: ${label}`}
      type="button"
    >
      {mode === 'light' ? <Sun size={15} /> : mode === 'dark' ? <Moon size={15} /> : <Monitor size={15} />}
    </button>
  );
};

interface SearchItem {
  title: string;
  subtitle: string;
  href: string;
  category: 'Calculator' | 'Module' | 'Formula';
  tag: string;
  keywords: string;
  titleLower: string;
}

function normalizeQuery(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/seidal/g, 'seidel')
    .replace(/coorelat/g, 'correlat')
    .replace(/simpsons/g, 'simpson')
    .replace(/\bp[\s-]?value\b/g, 'p-value')
    .replace(/\bchi[\s-]?square\b/g, 'chi-square')
    .replace(/\bz[\s-]?test\b/g, 'z-test')
    .replace(/\bt[\s-]?test\b/g, 't-test')
    .replace(/\bhmm\b/g, 'markov')
    .replace(/\brk4\b/g, 'rk4');
}

export const SearchPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<SearchItem[]>(() => {
    const calcs: SearchItem[] = CALCULATORS.map((c) => {
      const mod = MODULES.find((m) => m.id === c.moduleId);
      return {
        title: c.title,
        subtitle: c.description,
        href: withBase(`/calculators/${c.slug}/`),
        category: 'Calculator',
        tag: mod?.shortName || 'Calculator',
        titleLower: c.title.toLowerCase(),
        keywords: `${c.title} ${c.shortTitle} ${c.description} ${c.aliases.join(' ')} ${mod?.name || ''} ${mod?.symbol || ''}`.toLowerCase(),
      };
    });
    const mods: SearchItem[] = MODULES.map((m) => ({
      title: m.name,
      subtitle: m.description,
      href: withBase(`/modules/${m.slug}/`),
      category: 'Module',
      tag: 'Subject',
      titleLower: m.name.toLowerCase(),
      keywords: `${m.name} ${m.shortName} ${m.description} ${m.symbol}`.toLowerCase(),
    }));
    const forms: SearchItem[] = FORMULAS.map((f) => ({
      title: f.title,
      subtitle: f.meaning,
      href: withBase(`/formulas/#${f.id}`),
      category: 'Formula',
      tag: 'Formula',
      titleLower: f.title.toLowerCase(),
      keywords: `${f.title} ${f.meaning} ${f.conditions} ${f.latex}`.toLowerCase(),
    }));
    return [...calcs, ...mods, ...forms];
  }, []);

  const ranked = useMemo(() => {
    const q = normalizeQuery(query);
    if (!q) {
      return items.filter((i) => i.category === 'Calculator').slice(0, 8);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: { item: SearchItem; score: number }[] = [];

    for (const item of items) {
      const allMatch = tokens.every((t) => item.keywords.includes(t) || item.titleLower.includes(t));
      if (!allMatch) continue;
      let score = 0;
      if (item.titleLower === q) score += 100;
      else if (item.titleLower.startsWith(q)) score += 60;
      else if (item.titleLower.includes(q)) score += 35;
      for (const t of tokens) {
        if (item.titleLower.includes(t)) score += 15;
      }
      if (item.category === 'Calculator') score += 5;
      scored.push({ item, score });
    }

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 14)
      .map((s) => s.item);
  }, [query, items]);

  const grouped = useMemo(() => {
    const order: SearchItem['category'][] = ['Calculator', 'Module', 'Formula'];
    return order
      .map((cat) => ({
        category: cat,
        label: cat === 'Calculator' ? 'Calculators' : cat === 'Module' ? 'Subjects' : 'Formulas',
        items: ranked.filter((r) => r.category === cat),
      }))
      .filter((g) => g.items.length > 0);
  }, [ranked]);

  const flatList = useMemo(() => grouped.flatMap((g) => g.items), [grouped]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
      setActiveIdx(0);
    }
  }, [open]);

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(flatList.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && flatList[activeIdx]) {
      window.location.href = flatList[activeIdx].href;
    }
  };

  let runningIndex = -1;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-secondary !px-2.5 !py-1.5 text-sm"
        aria-label="Search calculators, subjects, and formulas"
      >
        <Search size={14} />
        <span className="hidden sm:inline text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>Search</span>
        <kbd className="hidden lg:inline-block ml-1 px-1 py-0.25 text-[10px] font-mono-num rounded border border-[var(--border-strong)]" style={{ color: 'var(--fg-subtle)' }}>
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-3 sm:px-4 bg-black/45"
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="surface-card w-full max-w-xl overflow-hidden shadow-lg">
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border)]">
              <Search size={16} style={{ color: 'var(--fg-subtle)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                onKeyDown={onInputKey}
                placeholder="Search Gauss Seidel, Simpson 1/3, RK4, inverse, p-value..."
                className="w-full bg-transparent text-sm outline-none text-[var(--fg)] placeholder:text-[var(--fg-subtle)]"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded hover:bg-[var(--bg-subtle)]"
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {grouped.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm" style={{ color: 'var(--fg-subtle)' }}>
                  No matching calculators, subjects, or formulas.
                </div>
              ) : (
                grouped.map((group) => (
                  <div key={group.category}>
                    <div className="px-4 py-1.5 text-[11px] font-mono-num uppercase tracking-wider border-b border-[var(--border)] bg-[var(--bg-subtle)]" style={{ color: 'var(--fg-subtle)' }}>
                      {group.label}
                    </div>
                    <ul className="divide-y divide-[var(--border)]">
                      {group.items.map((r) => {
                        runningIndex++;
                        const idx = runningIndex;
                        return (
                          <li key={r.href}>
                            <a
                              href={r.href}
                              className={`flex items-center justify-between gap-3 px-4 py-2.5 transition-colors ${
                                idx === activeIdx ? 'bg-[var(--primary-soft)]' : 'hover:bg-[var(--bg-subtle)]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium truncate">{r.title}</span>
                                  <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] shrink-0" style={{ color: 'var(--fg-subtle)' }}>
                                    {r.tag}
                                  </span>
                                </div>
                                <p className="text-xs truncate mt-0.5" style={{ color: 'var(--fg-subtle)' }}>
                                  {r.subtitle}
                                </p>
                              </div>
                              <ArrowRight size={13} className="shrink-0 opacity-60" />
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div className="hidden sm:flex items-center justify-between px-4 py-2 text-[11px] border-t border-[var(--border)] bg-[var(--bg-subtle)]" style={{ color: 'var(--fg-subtle)' }}>
              <span>Use ↑↓ to move, Enter to open</span>
              <span>Esc to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const MobileMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-secondary !p-1.5"
        aria-label="Open navigation menu"
      >
        <Menu size={17} />
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <nav className="w-72 max-w-[85vw] h-full bg-[var(--bg-elevated)] border-l border-[var(--border)] p-5 flex flex-col gap-1 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-[var(--border)]">
              <span className="font-serif font-bold text-lg">calculus<span style={{ color: 'var(--accent-2)' }}>.</span></span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="p-1 rounded hover:bg-[var(--bg-subtle)]">
                <X size={18} />
              </button>
            </div>
            {[
              { label: 'Home', href: withBase('/') },
              { label: 'All Calculators', href: withBase('/calculators/') },
              { label: 'Graphing Lab', href: withBase('/calculators/graphing-calculator/') },
              { label: 'Formula Reference', href: withBase('/formulas/') },
              { label: 'Distribution Tables', href: withBase('/tables/') },
              { label: 'Practice & Quiz', href: withBase('/practice/') },
              { label: 'Saved Progress', href: withBase('/progress/') },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded text-sm font-medium hover:bg-[var(--bg-subtle)]"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-[var(--border)]">
              <div className="text-[11px] font-mono-num uppercase tracking-wider mb-1.5 px-3" style={{ color: 'var(--fg-subtle)' }}>
                Subjects
              </div>
              {MODULES.map((m) => (
                <a
                  key={m.id}
                  href={withBase(`/modules/${m.slug}/`)}
                  className="block px-3 py-1.5 rounded text-sm hover:bg-[var(--bg-subtle)]"
                  style={{ color: 'var(--fg-muted)' }}
                >
                  {m.shortName}
                </a>
              ))}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
};
