import React from 'react';
import { formatNumber } from '@/math/core/numeric';
import type { SolverStep } from '@/math/core/types';
import { KaTeX } from '../math/KaTeX';

export const StepView: React.FC<{ step: SolverStep; index: number }> = ({ step, index }) => (
  <div className="space-y-2 pb-4 border-b border-[var(--border)] last:border-b-0 last:pb-0">
    <div className="flex items-baseline gap-2.5">
      <span className="font-mono-num text-xs font-semibold w-5 shrink-0" style={{ color: 'var(--accent-2)' }}>
        {String(index).padStart(2, '0')}
      </span>
      <h3 className="text-sm font-semibold">{step.title}</h3>
    </div>
    {step.description && (
      <p className="text-sm leading-relaxed pl-7" style={{ color: 'var(--fg-muted)' }}>
        {step.description}
      </p>
    )}
    {step.latex && (
      <div className="pl-7 overflow-x-auto">
        <KaTeX latex={step.latex} display />
      </div>
    )}
    {step.matrix && (
      <div className="pl-7 overflow-x-auto">
        <table className="text-xs font-mono-num border border-[var(--border)]">
          <tbody>
            {step.matrix.map((row, ri) => (
              <tr key={ri} className="border-b border-[var(--border)] last:border-b-0">
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`px-2.5 py-1.5 text-right ${
                      step.augCol !== undefined && ci === step.augCol
                        ? 'border-l-2 border-[var(--primary)]'
                        : ''
                    }`}
                  >
                    {formatNumber(cell, 4)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    {step.table && (
      <div className="pl-7 overflow-x-auto">
        <table className="w-full text-xs font-mono-num border border-[var(--border)]">
          <thead className="bg-[var(--bg-subtle)]">
            <tr>
              {step.table.headers.map((h, i) => (
                <th
                  key={i}
                  className="px-2.5 py-2 text-left font-semibold border-b border-[var(--border)]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {step.table.rows.map((row, ri) => (
              <tr key={ri} className="border-b border-[var(--border)] last:border-b-0">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-2.5 py-1.5">
                    {String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);
