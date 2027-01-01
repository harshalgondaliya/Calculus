import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Copy, Download, HelpCircle, Printer, Trash2, XCircle, ArrowRight } from 'lucide-react';
import { FORMULAS } from '@/content/formulas';
import { CALCULATORS, MODULES } from '@/content/registry';
import { PRACTICE_QUESTIONS } from '@/content/questions';
import { KaTeX } from '../math/KaTeX';
import { MathChart } from '../charts/MathCharts';
import { newtonRaphsonMethod, numericalIntegration } from '@/math/algorithms/numerical';
import { continuousDistribution } from '@/math/algorithms/probability';
import { gradientDescent1D } from '@/math/algorithms/advanced';
import { withBase } from '@/lib/paths';
import {
  clearAllLocalData,
  exportProgressPayload,
  getFavorites,
  getPracticeStats,
  getRecents,
  importProgressPayload,
  setPracticeStats,
} from '@/lib/storage';

export const RecentToolsStrip: React.FC = () => {
  const [recents, setRecents] = useState<{ slug: string; title: string; ts: number }[]>([]);
  const [favs, setFavs] = useState<string[]>([]);

  useEffect(() => {
    setRecents(getRecents().slice(0, 4));
    setFavs(getFavorites().slice(0, 4));
  }, []);

  if (recents.length === 0 && favs.length === 0) return null;

  return (
    <div className="pt-4 mt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
      {favs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-num uppercase tracking-wider" style={{ color: 'var(--fg-subtle)' }}>Saved:</span>
          {favs.map((slug) => {
            const c = CALCULATORS.find((x) => x.slug === slug);
            if (!c) return null;
            return (
              <a key={slug} href={withBase(`/calculators/${slug}/`)} className="font-medium underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--primary)]">
                {c.shortTitle}
              </a>
            );
          })}
        </div>
      )}
      {recents.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-num uppercase tracking-wider" style={{ color: 'var(--fg-subtle)' }}>Recent:</span>
          {recents.map((r) => (
            <a key={r.slug} href={withBase(`/calculators/${r.slug}/`)} className="underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--primary)]" style={{ color: 'var(--fg-muted)' }}>
              {r.title}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export const HeroPreviewWidget: React.FC = () => {
  const [tab, setTab] = useState<'nr' | 'int' | 'norm' | 'gd'>('nr');
  const [param, setParam] = useState(1.5);

  const preview = useMemo(() => {
    if (tab === 'nr') return newtonRaphsonMethod('x^2 - 2', Math.max(0.4, param));
    if (tab === 'int') return numericalIntegration('simpson13', { expr: 'sin(x)', a: 0, b: Math.PI, n: Math.max(2, Math.round(param) * 2) });
    if (tab === 'norm') return continuousDistribution('normal', { mu: 0, sigma: 1, x: param, mode: 'le' });
    return gradientDescent1D('x^2 + sin(x)', param, 0.15, 25);
  }, [tab, param]);

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--bg-subtle)]">
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'nr', label: 'Newton-Raphson', def: 1.5 },
            { id: 'int', label: "Simpson's 1/3", def: 4 },
            { id: 'norm', label: 'Normal CDF', def: 1.2 },
            { id: 'gd', label: 'Gradient Descent', def: 3 },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { setTab(t.id as 'nr' | 'int' | 'norm' | 'gd'); setParam(t.def); }}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                tab === t.id ? 'bg-[var(--bg-elevated)] text-[var(--primary)] border border-[var(--border-strong)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg)] border border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="text-[10px] font-mono-num uppercase tracking-wider" style={{ color: 'var(--accent-2)' }}>Interactive</span>
      </div>

      <div className="p-4 space-y-3">
        {preview.plot && <MathChart plot={preview.plot} height={225} />}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs pt-2 border-t border-[var(--border)]">
          <label className="flex items-center gap-2.5 flex-1">
            <span className="font-mono-num whitespace-nowrap" style={{ color: 'var(--fg-muted)' }}>
              {tab === 'nr' ? `x₀ = ${param.toFixed(1)}` : tab === 'int' ? `n = ${Math.max(2, Math.round(param) * 2)}` : tab === 'norm' ? `z = ${param.toFixed(2)}` : `x₀ = ${param.toFixed(1)}`}
            </span>
            <input
              type="range"
              className="flex-1 accent-[var(--primary)]"
              min={tab === 'int' ? 1 : tab === 'norm' ? -3 : 0.4}
              max={tab === 'int' ? 10 : tab === 'norm' ? 3 : 4}
              step={tab === 'int' ? 1 : 0.1}
              value={param}
              onChange={(e) => setParam(Number(e.target.value))}
              aria-label="Adjust preview parameter"
            />
          </label>
          <span className="font-mono-num font-semibold" style={{ color: 'var(--fg)' }}>{preview.summary}</span>
        </div>
      </div>
    </div>
  );
};

export const FormulaLibraryClient: React.FC = () => {
  const [query, setQuery] = useState('');
  const [mod, setMod] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((f) => {
      if (mod !== 'all' && f.moduleId !== mod) return false;
      if (!q) return true;
      return `${f.title} ${f.meaning} ${f.conditions} ${f.latex}`.toLowerCase().includes(q);
    });
  }, [query, mod]);

  const copyLatex = async (id: string, latex: string) => {
    try {
      await navigator.clipboard.writeText(latex);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 no-print">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search formulas (e.g., Bayes, Simpson, Taylor, entropy)..."
          className="field-input flex-1"
        />
        <select value={mod} onChange={(e) => setMod(e.target.value)} className="field-input sm:w-60">
          <option value="all">All Modules ({FORMULAS.length})</option>
          {MODULES.filter((m) => FORMULAS.some((f) => f.moduleId === m.id)).map((m) => (
            <option key={m.id} value={m.id}>{m.shortName}</option>
          ))}
        </select>
        <button type="button" onClick={() => window.print()} className="btn-secondary shrink-0">
          <Printer size={15} /> Print Sheet
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((f) => (
          <article key={f.id} id={f.id} className="surface-card p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">{f.title}</h2>
                <p className="text-xs" style={{ color: 'var(--fg-subtle)' }}>
                  {MODULES.find((m) => m.id === f.moduleId)?.shortName} • Condition: {f.conditions}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyLatex(f.id, f.latex)}
                className="btn-secondary !px-2 !py-1 text-xs no-print shrink-0"
              >
                <Copy size={12} /> {copiedId === f.id ? 'Copied' : 'LaTeX'}
              </button>
            </div>
            <div className="surface-subtle p-3 overflow-x-auto">
              <KaTeX latex={f.latex} display />
            </div>
            <div className="flex items-center justify-between gap-2 text-sm mt-auto">
              <span style={{ color: 'var(--fg-muted)' }}>{f.meaning}</span>
              {f.calculatorSlug && (
                <a href={withBase(`/calculators/${f.calculatorSlug}/`)} className="text-xs font-semibold text-[var(--primary)] hover:underline whitespace-nowrap no-print">
                  Open tool →
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const PracticeEngineClient: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [hintCount, setHintCount] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [stats, setStats] = useState({ attempted: 0, correct: 0 });

  useEffect(() => {
    setStats(getPracticeStats());
  }, []);

  const q = PRACTICE_QUESTIONS[idx];

  const checkAnswer = (chosen?: string) => {
    const val = chosen ?? input.trim();
    if (!val) return;
    let ok = false;
    if (q.type === 'mcq') {
      ok = val === String(q.answer);
    } else {
      const num = Number(val);
      ok = Number.isFinite(num) && Math.abs(num - Number(q.answer)) <= (q.tolerance ?? 0.01);
    }
    const nextStats = { attempted: stats.attempted + 1, correct: stats.correct + (ok ? 1 : 0) };
    setStats(nextStats);
    setPracticeStats(nextStats);
    setFeedback({
      correct: ok,
      message: ok ? 'Correct! Well reasoned.' : 'Not quite right — try a hint or inspect the solution.',
    });
  };

  const go = (nextIdx: number) => {
    setIdx((nextIdx + PRACTICE_QUESTIONS.length) % PRACTICE_QUESTIONS.length);
    setInput('');
    setHintCount(0);
    setFeedback(null);
    setShowSolution(false);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 surface-subtle px-4 py-3 text-sm">
        <span>Question <strong>{idx + 1}</strong> of <strong>{PRACTICE_QUESTIONS.length}</strong></span>
        <span className="font-mono-num">
          Score: <strong>{stats.correct}/{stats.attempted}</strong> ({stats.attempted ? Math.round((stats.correct / stats.attempted) * 100) : 0}%)
        </span>
      </div>

      <div className="surface-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-2 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)]">
            {MODULES.find((m) => m.id === q.moduleId)?.shortName}
          </span>
          <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)]" style={{ color: 'var(--fg-muted)' }}>
            {q.difficulty}
          </span>
        </div>

        <h2 className="text-lg font-bold">{q.prompt}</h2>
        {q.latex && (
          <div className="surface-subtle p-3">
            <KaTeX latex={q.latex} display />
          </div>
        )}

        {q.type === 'mcq' && q.options ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {q.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => checkAnswer(opt)}
                className="btn-secondary !justify-start text-left !py-3"
              >
                {opt}
              </button>
            ))}
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); checkAnswer(); }} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter numeric answer..."
              className="field-input font-mono-num"
            />
            <button type="submit" className="btn-primary shrink-0">Check</button>
          </form>
        )}

        {feedback && (
          <div
            className="px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2"
            style={{ backgroundColor: feedback.correct ? 'var(--ok-soft)' : 'var(--err-soft)', color: feedback.correct ? 'var(--ok)' : 'var(--err)' }}
          >
            {feedback.correct ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {feedback.message}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
          {hintCount < q.hints.length && (
            <button type="button" onClick={() => setHintCount((h) => h + 1)} className="btn-secondary text-xs">
              <HelpCircle size={14} /> Hint {hintCount + 1} / {q.hints.length}
            </button>
          )}
          <button type="button" onClick={() => setShowSolution((s) => !s)} className="btn-secondary text-xs">
            {showSolution ? 'Hide Solution' : 'Show Full Solution'}
          </button>
          <button type="button" onClick={() => go(idx + 1)} className="btn-primary text-xs ml-auto">
            Next Question <ArrowRight size={14} />
          </button>
        </div>

        {hintCount > 0 && (
          <div className="space-y-1.5 text-sm surface-subtle p-3">
            {q.hints.slice(0, hintCount).map((h, i) => (
              <p key={i}><strong>Hint {i + 1}:</strong> {h}</p>
            ))}
          </div>
        )}

        {showSolution && (
          <div className="surface-subtle p-4 text-sm border-l-4" style={{ borderLeftColor: 'var(--ok)' }}>
            <strong>Full Solution:</strong> {q.solution}
          </div>
        )}
      </div>
    </div>
  );
};

export const ProgressDashboardClient: React.FC = () => {
  const [favs, setFavs] = useState<string[]>([]);
  const [recents, setRecents] = useState<{ slug: string; title: string; ts: number }[]>([]);
  const [practice, setPractice] = useState({ attempted: 0, correct: 0 });
  const [importMsg, setImportMsg] = useState<string | null>(null);

  useEffect(() => {
    setFavs(getFavorites());
    setRecents(getRecents());
    setPractice(getPracticeStats());
  }, []);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(exportProgressPayload(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calculus-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearData = () => {
    clearAllLocalData();
    setFavs([]);
    setRecents([]);
    setPractice({ attempted: 0, correct: 0 });
    setImportMsg(null);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importProgressPayload(text);
    setImportMsg(res.message);
    if (res.ok) {
      setFavs(getFavorites());
      setRecents(getRecents());
      setPractice(getPracticeStats());
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="surface-card p-5">
          <div className="text-xs font-semibold uppercase" style={{ color: 'var(--fg-subtle)' }}>Practice Accuracy</div>
          <div className="text-2xl font-bold mt-1 font-mono-num">
            {practice.attempted ? `${Math.round((practice.correct / practice.attempted) * 100)}%` : '—'}
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>{practice.correct} correct of {practice.attempted} attempted</div>
        </div>
        <div className="surface-card p-5">
          <div className="text-xs font-semibold uppercase" style={{ color: 'var(--fg-subtle)' }}>Favorites</div>
          <div className="text-2xl font-bold mt-1 font-mono-num">{favs.length}</div>
          <div className="text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>Saved locally in your browser</div>
        </div>
        <div className="surface-card p-5">
          <div className="text-xs font-semibold uppercase" style={{ color: 'var(--fg-subtle)' }}>Recent Tools</div>
          <div className="text-2xl font-bold mt-1 font-mono-num">{recents.length}</div>
          <div className="text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>Quick access history</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface-card p-5 space-y-3">
          <h2 className="text-base font-bold">Favorite Calculators</h2>
          {favs.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--fg-subtle)' }}>Click the bookmark icon on any calculator to pin it here.</p>
          ) : (
            <ul className="space-y-2">
              {favs.map((slug) => {
                const c = CALCULATORS.find((x) => x.slug === slug);
                if (!c) return null;
                return (
                  <li key={slug}>
                    <a href={withBase(`/calculators/${slug}/`)} className="text-sm font-medium text-[var(--primary)] hover:underline">
                      {c.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="surface-card p-5 space-y-3">
          <h2 className="text-base font-bold">Recently Used</h2>
          {recents.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--fg-subtle)' }}>Your recently opened calculators will appear here.</p>
          ) : (
            <ul className="space-y-2">
              {recents.map((r) => (
                <li key={r.slug} className="flex items-center justify-between text-sm">
                  <a href={withBase(`/calculators/${r.slug}/`)} className="font-medium text-[var(--primary)] hover:underline">{r.title}</a>
                  <span className="text-xs" style={{ color: 'var(--fg-subtle)' }}>{new Date(r.ts).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={exportData} className="btn-secondary"><Download size={15} /> Export Progress JSON</button>
        <label className="btn-secondary cursor-pointer">
          Import Progress JSON
          <input type="file" accept="application/json,.json" onChange={handleImport} className="sr-only" />
        </label>
        <button type="button" onClick={clearData} className="btn-secondary" style={{ color: 'var(--err)' }}><Trash2 size={15} /> Clear Local Data</button>
      </div>
      {importMsg && (
        <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>{importMsg}</p>
      )}
    </div>
  );
};
