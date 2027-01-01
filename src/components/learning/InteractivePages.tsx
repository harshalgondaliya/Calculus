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
    <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
      {favs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2.5">
          <span style={{ color: 'var(--fg-subtle)' }}>Saved:</span>
          {favs.map((slug) => {
            const c = CALCULATORS.find((x) => x.slug === slug);
            if (!c) return null;
            return (
              <a key={slug} href={withBase(`/calculators/${slug}/`)} className="font-medium text-[var(--fg)] hover:text-[var(--primary)] hover:underline">
                {c.shortTitle}
              </a>
            );
          })}
        </div>
      )}
      {recents.length > 0 && (
        <div className="flex flex-wrap items-center gap-2.5">
          <span style={{ color: 'var(--fg-subtle)' }}>Recent:</span>
          {recents.map((r) => (
            <a key={r.slug} href={withBase(`/calculators/${r.slug}/`)} className="hover:text-[var(--primary)] hover:underline" style={{ color: 'var(--fg-muted)' }}>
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
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row gap-3 no-print">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search formulas (e.g. Bayes, Simpson, Taylor, entropy)..."
          className="field-input flex-1 min-w-0"
        />
        <select value={mod} onChange={(e) => setMod(e.target.value)} className="field-input sm:w-56 shrink-0">
          <option value="all">All subjects ({FORMULAS.length})</option>
          {MODULES.filter((m) => FORMULAS.some((f) => f.moduleId === m.id)).map((m) => (
            <option key={m.id} value={m.id}>{m.shortName}</option>
          ))}
        </select>
        <button type="button" onClick={() => window.print()} className="btn-secondary min-h-[44px] shrink-0">
          <Printer size={15} /> Print
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2 border-t border-[var(--border)]">
        {filtered.map((f) => (
          <article key={f.id} id={f.id} className="py-5 border-b border-[var(--border)] flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold leading-snug">{f.title}</h2>
                <p className="text-[13px]" style={{ color: 'var(--fg-subtle)' }}>
                  {MODULES.find((m) => m.id === f.moduleId)?.shortName} · Condition: {f.conditions}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyLatex(f.id, f.latex)}
                className="btn-ghost text-xs no-print shrink-0"
              >
                <Copy size={13} /> {copiedId === f.id ? 'Copied' : 'Copy LaTeX'}
              </button>
            </div>
            <div className="py-1 overflow-x-auto">
              <KaTeX latex={f.latex} display />
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span style={{ color: 'var(--fg-muted)' }}>{f.meaning}</span>
              {f.calculatorSlug && (
                <a href={withBase(`/calculators/${f.calculatorSlug}/`)} className="text-[13px] font-medium text-[var(--primary)] hover:underline whitespace-nowrap no-print">
                  Open calculator
                </a>
              )}
            </div>
            {(f.example || f.mistake) && (
              <div className="space-y-0.5 text-[13px]" style={{ color: 'var(--fg-subtle)' }}>
                {f.example && <p><span className="font-medium" style={{ color: 'var(--fg-muted)' }}>Example:</span> {f.example}</p>}
                {f.mistake && <p><span className="font-medium" style={{ color: 'var(--fg-muted)' }}>Watch out:</span> {f.mistake}</p>}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};

export const PracticeEngineClient: React.FC = () => {
  const [topic, setTopic] = useState('all');
  const [diff, setDiff] = useState('all');
  const [missedOnly, setMissedOnly] = useState(false);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [hintCount, setHintCount] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string; alreadyCounted?: boolean } | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [stats, setStats] = useState<{ attempted: number; correct: number; answeredIds: string[]; wrongIds: string[] }>({
    attempted: 0,
    correct: 0,
    answeredIds: [],
    wrongIds: [],
  });

  useEffect(() => {
    const saved = getPracticeStats();
    setStats({
      attempted: saved.attempted,
      correct: saved.correct,
      answeredIds: saved.answeredIds || [],
      wrongIds: saved.wrongIds || [],
    });
  }, []);

  const pool = useMemo(() => {
    return PRACTICE_QUESTIONS.filter((q) => {
      if (topic !== 'all' && q.moduleId !== topic) return false;
      if (diff !== 'all' && q.difficulty !== diff) return false;
      if (missedOnly && !stats.wrongIds.includes(q.id)) return false;
      return true;
    });
  }, [topic, diff, missedOnly, stats.wrongIds]);

  const safeIdx = pool.length ? idx % pool.length : 0;
  const q = pool[safeIdx];

  const resetQuestionState = () => {
    setInput('');
    setHintCount(0);
    setFeedback(null);
    setShowSolution(false);
  };

  const checkAnswer = (chosen?: string) => {
    if (!q) return;
    const val = chosen ?? input.trim();
    if (!val) return;
    let ok = false;
    if (q.type === 'mcq') {
      ok = val === String(q.answer);
    } else {
      const num = Number(val);
      ok = Number.isFinite(num) && Math.abs(num - Number(q.answer)) <= (q.tolerance ?? 0.01);
    }

    const alreadyAnswered = stats.answeredIds.includes(q.id);
    if (!alreadyAnswered) {
      const nextWrong = ok ? stats.wrongIds.filter((id) => id !== q.id) : Array.from(new Set([...stats.wrongIds, q.id]));
      const nextStats = {
        attempted: stats.attempted + 1,
        correct: stats.correct + (ok ? 1 : 0),
        answeredIds: [...stats.answeredIds, q.id],
        wrongIds: nextWrong,
      };
      setStats(nextStats);
      setPracticeStats(nextStats);
    } else if (ok && stats.wrongIds.includes(q.id)) {
      const nextStats = { ...stats, wrongIds: stats.wrongIds.filter((id) => id !== q.id) };
      setStats(nextStats);
      setPracticeStats(nextStats);
    }

    setFeedback({
      correct: ok,
      alreadyCounted: alreadyAnswered,
      message: ok
        ? alreadyAnswered
          ? 'Correct (already recorded in your score).'
          : 'Correct.'
        : 'Not quite right — reveal a hint or compare with the worked solution.',
    });
  };

  const go = (nextIdx: number) => {
    if (!pool.length) return;
    setIdx((nextIdx + pool.length) % pool.length);
    resetQuestionState();
  };

  const moduleOptions = useMemo(
    () => MODULES.filter((m) => PRACTICE_QUESTIONS.some((pq) => pq.moduleId === m.id)),
    []
  );

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex flex-wrap gap-3 items-center">
        <select
          value={topic}
          onChange={(e) => { setTopic(e.target.value); setIdx(0); resetQuestionState(); }}
          className="field-input w-auto text-sm"
          aria-label="Filter by subject"
        >
          <option value="all">All subjects ({PRACTICE_QUESTIONS.length})</option>
          {moduleOptions.map((m) => (
            <option key={m.id} value={m.id}>{m.shortName}</option>
          ))}
        </select>
        <select
          value={diff}
          onChange={(e) => { setDiff(e.target.value); setIdx(0); resetQuestionState(); }}
          className="field-input w-auto text-sm"
          aria-label="Filter by difficulty"
        >
          <option value="all">All difficulties</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer ml-1" style={{ color: 'var(--fg-muted)' }}>
          <input
            type="checkbox"
            checked={missedOnly}
            onChange={(e) => { setMissedOnly(e.target.checked); setIdx(0); resetQuestionState(); }}
            className="accent-[var(--primary)]"
          />
          Missed only ({stats.wrongIds.length})
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 surface-subtle px-4 py-2.5 text-sm">
        <span>
          {pool.length ? (
            <>Problem <strong>{safeIdx + 1}</strong> of <strong>{pool.length}</strong></>
          ) : (
            'No matching problems'
          )}
        </span>
        <span className="font-mono-num text-xs sm:text-sm">
          First-attempt score: <strong>{stats.correct}/{stats.attempted}</strong> ({stats.attempted ? Math.round((stats.correct / stats.attempted) * 100) : 0}%)
        </span>
      </div>

      {!q ? (
        <div className="surface-card p-6 text-sm" style={{ color: 'var(--fg-muted)' }}>
          No problems match the current filters. Clear a filter or turn off &ldquo;Missed only&rdquo; to continue practicing.
        </div>
      ) : (
        <div className="surface-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)]">
                {MODULES.find((m) => m.id === q.moduleId)?.shortName}
              </span>
              <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)]" style={{ color: 'var(--fg-muted)' }}>
                {q.difficulty}
              </span>
            </div>
            <span className="font-mono-num text-[11px]" style={{ color: 'var(--fg-subtle)' }}>Original problem</span>
          </div>

          <h2 className="text-lg font-bold leading-snug">{q.prompt}</h2>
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
              className="px-3 py-2.5 rounded text-sm font-medium flex items-center gap-2"
              style={{ backgroundColor: feedback.correct ? 'var(--ok-soft)' : 'var(--err-soft)', color: feedback.correct ? 'var(--ok)' : 'var(--err)' }}
            >
              {feedback.correct ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              {feedback.message}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
            <button type="button" onClick={() => go(safeIdx - 1)} className="btn-secondary text-xs">
              Previous
            </button>
            {hintCount < q.hints.length && (
              <button type="button" onClick={() => setHintCount((h) => h + 1)} className="btn-secondary text-xs">
                <HelpCircle size={14} /> Hint {hintCount + 1} / {q.hints.length}
              </button>
            )}
            <button type="button" onClick={() => setShowSolution((s) => !s)} className="btn-secondary text-xs">
              {showSolution ? 'Hide Solution' : 'Show Solution'}
            </button>
            <button type="button" onClick={() => go(safeIdx + 1)} className="btn-primary text-xs ml-auto">
              Next <ArrowRight size={14} />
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
              <strong>Worked Solution:</strong> {q.solution}
            </div>
          )}
        </div>
      )}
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
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-[var(--border)]">
        <div>
          <div className="text-[13px]" style={{ color: 'var(--fg-subtle)' }}>Practice accuracy</div>
          <div className="text-2xl font-semibold mt-1 font-mono-num">
            {practice.attempted ? `${Math.round((practice.correct / practice.attempted) * 100)}%` : '—'}
          </div>
          <div className="text-[13px] mt-0.5" style={{ color: 'var(--fg-muted)' }}>{practice.correct} correct of {practice.attempted} attempted</div>
        </div>
        <div>
          <div className="text-[13px]" style={{ color: 'var(--fg-subtle)' }}>Saved tools</div>
          <div className="text-2xl font-semibold mt-1 font-mono-num">{favs.length}</div>
          <div className="text-[13px] mt-0.5" style={{ color: 'var(--fg-muted)' }}>Stored locally in this browser</div>
        </div>
        <div>
          <div className="text-[13px]" style={{ color: 'var(--fg-subtle)' }}>Recently opened</div>
          <div className="text-2xl font-semibold mt-1 font-mono-num">{recents.length}</div>
          <div className="text-[13px] mt-0.5" style={{ color: 'var(--fg-muted)' }}>Quick access history</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Saved calculators</h2>
          {favs.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--fg-subtle)' }}>Use the Save button on any calculator to pin it here.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {favs.map((slug) => {
                const c = CALCULATORS.find((x) => x.slug === slug);
                if (!c) return null;
                return (
                  <li key={slug} className="py-2.5">
                    <a href={withBase(`/calculators/${slug}/`)} className="text-sm font-medium text-[var(--primary)] hover:underline">
                      {c.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Recently used</h2>
          {recents.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--fg-subtle)' }}>Calculators you open will appear here.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {recents.map((r) => (
                <li key={r.slug} className="py-2.5 flex items-center justify-between text-sm">
                  <a href={withBase(`/calculators/${r.slug}/`)} className="font-medium text-[var(--primary)] hover:underline">{r.title}</a>
                  <span className="text-xs font-mono-num" style={{ color: 'var(--fg-subtle)' }}>{new Date(r.ts).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border)]">
        <button type="button" onClick={exportData} className="btn-secondary"><Download size={15} /> Export JSON</button>
        <label className="btn-secondary cursor-pointer">
          Import JSON
          <input type="file" accept="application/json,.json" onChange={handleImport} className="sr-only" />
        </label>
        <button type="button" onClick={clearData} className="btn-ghost" style={{ color: 'var(--err)' }}><Trash2 size={15} /> Clear local data</button>
      </div>
      {importMsg && (
        <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>{importMsg}</p>
      )}
    </div>
  );
};
