import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Search, Sun, Monitor, X, Menu, ArrowRight } from 'lucide-react';
import { CALCULATORS, MODULES } from '@/content/registry';
import { FORMULAS } from '@/content/formulas';

const BASE = '/Calculus/';

export const ThemeToggle: React.FC = () => {
  const [mode, setMode] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    const saved = (localStorage.getItem('mathlab-theme') as 'light' | 'dark' | 'system' | null) || 'system';
    setMode(saved);
    applyTheme(saved);
  }, []);

  const applyTheme = (next: 'light' | 'dark' | 'system') => {
    const root = document.documentElement;
    if (next === 'system') {
      const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', dark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', next);
    }
  };

  const cycle = () => {
    const order: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(mode) + 1) % order.length];
    setMode(next);
    localStorage.setItem('mathlab-theme', next);
    applyTheme(next);
  };

  const label = mode === 'light' ? 'Light theme' : mode === 'dark' ? 'Dark theme' : 'System theme';
  return (
    <button
      onClick={cycle}
      className="btn-secondary !px-2.5 !py-2"
      aria-label={`Switch theme (current: ${label})`}
      title={label}
      type="button"
    >
      {mode === 'light' ? <Sun size={16} /> : mode === 'dark' ? <Moon size={16} /> : <Monitor size={16} />}
    </button>
  );
};

interface SearchItem {
  title: string;
  subtitle: string;
  href: string;
  tag: string;
  keywords: string;
}

export const SearchPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<SearchItem[]>(() => {
    const calcs: SearchItem[] = CALCULATORS.map((c) => ({
      title: c.title,
      subtitle: c.description,
      href: `${BASE}calculators/${c.slug}/`,
      tag: MODULES.find((m) => m.id === c.moduleId)?.shortName || 'Tool',
      keywords: `${c.title} ${c.shortTitle} ${c.description} ${c.aliases.join(' ')}`.toLowerCase(),
    }));
    const mods: SearchItem[] = MODULES.map((m) => ({
      title: m.name,
      subtitle: m.description,
      href: `${BASE}modules/${m.slug}/`,
      tag: 'Module',
      keywords: `${m.name} ${m.shortName} ${m.description}`.toLowerCase(),
    }));
    const forms: SearchItem[] = FORMULAS.map((f) => ({
      title: f.title,
      subtitle: f.meaning,
      href: `${BASE}formulas/#${f.id}`,
      tag: 'Formula',
      keywords: `${f.title} ${f.meaning} ${f.conditions}`.toLowerCase(),
    }));
    return [...calcs, ...mods, ...forms];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    // Fuzzy-friendly tokenization + spelling normalization
    const norm = q.replace(/seidal/g, 'seidel').replace(/coorelat/g, 'correlat');
    const tokens = norm.split(/\s+/).filter(Boolean);
    return items
      .filter((it) => tokens.every((t) => it.keywords.includes(t)))
      .slice(0, 12);
  }, [query, items]);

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
      setActiveIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      window.location.href = results[activeIdx].href;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-secondary !px-3 !py-1.5 text-sm"
        aria-label="Search calculators, formulas, and topics"
      >
        <Search size={15} />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden md:inline-block ml-1 px-1.5 py-0.5 text-[10px] rounded border border-[var(--border-strong)] text-[var(--fg-subtle)]">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="surface-card w-full max-w-xl overflow-hidden shadow-xl">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border)]">
              <Search size={18} style={{ color: 'var(--fg-subtle)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIdx(0);
                }}
                onKeyDown={onInputKey}
                placeholder="Search e.g. Gauss Seidel, Simpson 1/3, RK4, p-value, Pearson r..."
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
            <ul className="max-h-96 overflow-y-auto divide-y divide-[var(--border)]">
              {results.length === 0 ? (
                <li className="px-4 py-8 text-center text-sm" style={{ color: 'var(--fg-subtle)' }}>
                  No matching calculators, modules, or formulas found.
                </li>
              ) : (
                results.map((r, i) => (
                  <li key={r.href}>
                    <a
                      href={r.href}
                      className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors ${
                        i === activeIdx ? 'bg-[var(--primary-soft)]' : 'hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold truncate">{r.title}</span>
                          <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--fg-muted)] shrink-0">
                            {r.tag}
                          </span>
                        </div>
                        <p className="text-xs truncate mt-0.5" style={{ color: 'var(--fg-subtle)' }}>
                          {r.subtitle}
                        </p>
                      </div>
                      <ArrowRight size={14} className="shrink-0 opacity-60" />
                    </a>
                  </li>
                ))
              )}
            </ul>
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
        className="btn-secondary !p-2"
        aria-label="Open navigation menu"
      >
        <Menu size={18} />
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <nav className="w-72 max-w-[85vw] h-full bg-[var(--bg-elevated)] border-l border-[var(--border)] p-5 flex flex-col gap-2 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-[var(--border)]">
              <span className="font-bold">Navigation</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="p-1">
                <X size={18} />
              </button>
            </div>
            {[
              { label: 'Home', href: BASE },
              { label: 'All Calculators', href: `${BASE}calculators/` },
              { label: 'Graphing Lab', href: `${BASE}calculators/graphing-calculator/` },
              { label: 'Formula Library', href: `${BASE}formulas/` },
              { label: 'Practice & Quiz', href: `${BASE}practice/` },
              { label: 'Distribution Tables', href: `${BASE}tables/` },
              { label: 'My Progress', href: `${BASE}progress/` },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm font-medium hover:bg-[var(--bg-subtle)]"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 mt-2 border-t border-[var(--border)]">
              <div className="text-xs font-semibold uppercase tracking-wide mb-2 px-3" style={{ color: 'var(--fg-subtle)' }}>
                Modules
              </div>
              {MODULES.map((m) => (
                <a
                  key={m.id}
                  href={`${BASE}modules/${m.slug}/`}
                  className="block px-3 py-1.5 rounded text-sm hover:bg-[var(--bg-subtle)]"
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
