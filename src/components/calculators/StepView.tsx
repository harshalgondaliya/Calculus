import React from 'react';
import { formatNumber } from '@/math/core/numeric';
import type { SolverStep } from '@/math/core/types';
import { KaTeX } from '../math/KaTeX';

export const StepView: React.FC<{ step: SolverStep; index: number }> = ({ step, index }) => (
  <div className="space-y-2.5 pb-5 border-b border-[var(--border)] last:border-b-0 last:pb-0">
    <div className="flex items-baseline gap-2.5">
      <span className="font-mono-num text-sm font-medium shrink-0" style={{ color: 'var(--fg-subtle)' }}>
        Step {index}.
      </span>
      <h3 className="text-base font-medium leading-snug">{step.title}</h3>
    </div>
    {step.description && (
      <p className="text-[15px] leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
        {step.description}
      </p>
    )}
    {step.latex && (
      <div className="overflow-x-auto py-1">
        <KaTeX latex={step.latex} display />
      </div>
    )}
    {step.matrix && (
      <div className="overflow-x-auto">
        <table className="text-sm font-mono-num border border-[var(--border)]">
          <tbody>
            {step.matrix.map((row, ri) => (
              <tr key={ri} className="border-b border-[var(--border)] last:border-b-0">
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`px-3 py-1.5 text-right ${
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
      <div className="overflow-x-auto">
        <table className="w-full text-sm font-mono-num">
          <thead>
            <tr className="border-b border-[var(--border-strong)]">
              {step.table.headers.map((h, i) => (
                <th
                  key={i}
                  className="px-3 py-2 text-left text-[13px] font-medium whitespace-nowrap"
                  style={{ color: 'var(--fg-muted)' }}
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
                  <td key={ci} className="px-3 py-2 whitespace-nowrap">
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
