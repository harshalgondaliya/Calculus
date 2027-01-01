import React, { useMemo, useState } from 'react';
import { compileExpression } from '@/math/expression-parser';
import { chi2PDF, fPDF, normalPDF, tPDF } from '@/math/core/special';
import { formatNumber } from '@/math/core/numeric';
import type { SolverPlotData } from '@/math/core/types';

function evalLagrange(xs: number[], ys: number[], x: number): number {
  let s = 0;
  for (let i = 0; i < xs.length; i++) {
    let L = 1;
    for (let j = 0; j < xs.length; j++) if (i !== j) L *= (x - xs[j]) / (xs[i] - xs[j]);
    s += ys[i] * L;
  }
  return s;
}

interface ChartProps {
  plot: SolverPlotData;
  height?: number;
}

export const MathChart: React.FC<ChartProps> = ({ plot, height = 270 }) => {
  const [hoverX, setHoverX] = useState<number | null>(null);
  const W = 600;
  const H = height;
  const P = { top: 20, right: 20, bottom: 32, left: 48 };
  const iw = W - P.left - P.right;
  const ih = H - P.top - P.bottom;

  const hoverInfo = useMemo(() => {
    if (hoverX === null || plot.type !== 'function') return null;
    const p = plot.payload as Record<string, any>;
    const f1 = p.expr ? compileSafe(p.expr) : null;
    if (!f1) return null;
    const y1 = f1(hoverX);
    const f2 = p.expr2 ? compileSafe(p.expr2) : null;
    const y2 = f2 ? f2(hoverX) : null;
    return {
      x: hoverX,
      y1: Number.isFinite(y1) ? y1 : null,
      y2: y2 !== null && Number.isFinite(y2) ? y2 : null,
    };
  }, [hoverX, plot]);

  const content = useMemo(() => {
    const p = plot.payload as Record<string, any>;

    // 1. FUNCTION / INTEGRATION PLOT
    if (plot.type === 'function') {
      const xsIn: number[] | undefined = p.xs;
      const ysIn: number[] | undefined = p.ys;
      const xMin = Number.isFinite(p.xMin) ? p.xMin : xsIn ? xsIn[0] : -5;
      const xMax = Number.isFinite(p.xMax) ? p.xMax : xsIn ? xsIn[xsIn.length - 1] : 5;
      const samples = 220;
      const dx = (xMax - xMin) / samples;
      const f1 = p.expr ? compileSafe(p.expr) : null;
      const f2 = p.expr2 ? compileSafe(p.expr2) : null;

      const pts1: ({ x: number; y: number } | null)[] = [];
      const pts2: ({ x: number; y: number } | null)[] = [];
      const validYs: number[] = [0];

      if (f1) {
        for (let i = 0; i <= samples; i++) {
          const x = xMin + i * dx;
          const y = f1(x);
          if (Number.isFinite(y) && Math.abs(y) < 1e4) {
            pts1.push({ x, y });
            validYs.push(y);
          } else {
            pts1.push(null);
          }
        }
      } else if (xsIn && ysIn) {
        for (let i = 0; i < xsIn.length; i++) {
          pts1.push({ x: xsIn[i], y: ysIn[i] });
          validYs.push(ysIn[i]);
        }
      }
      if (f2) {
        for (let i = 0; i <= samples; i++) {
          const x = xMin + i * dx;
          const y = f2(x);
          if (Number.isFinite(y) && Math.abs(y) < 1e4) {
            pts2.push({ x, y });
            validYs.push(y);
          } else {
            pts2.push(null);
          }
        }
      }

      const rawMinY = Math.min(...validYs);
      const rawMaxY = Math.max(...validYs);
      const yPad = Math.max(0.5, (rawMaxY - rawMinY) * 0.12);
      const yMin = rawMinY - yPad;
      const yMax = rawMaxY + yPad;
      const sx = (x: number) => P.left + ((x - xMin) / (xMax - xMin || 1)) * iw;
      const sy = (y: number) => P.top + ih - ((y - yMin) / (yMax - yMin || 1)) * ih;

      const buildPath = (arr: ({ x: number; y: number } | null)[]) => {
        let d = '';
        let open = false;
        let prevY = 0;
        for (const pt of arr) {
          if (!pt) { open = false; continue; }
          const yJump = open && Math.abs(pt.y - prevY) > (yMax - yMin) * 0.85;
          if (!open || yJump) {
            d += `M ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)} `;
            open = true;
          } else {
            d += `L ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)} `;
          }
          prevY = pt.y;
        }
        return d;
      };

      let shadePath = '';
      if (p.shade) {
        const a = Number.isFinite(p.a) ? p.a : xMin;
        const b = Number.isFinite(p.b) ? p.b : xMax;
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        const sub = pts1.filter((pt): pt is { x: number; y: number } => !!pt && pt.x >= lo - 1e-9 && pt.x <= hi + 1e-9);
        if (sub.length >= 2) {
          const y0 = sy(0);
          shadePath = `M ${sx(sub[0].x).toFixed(1)} ${y0.toFixed(1)} ` + sub.map((pt) => `L ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ') + ` L ${sx(sub[sub.length - 1].x).toFixed(1)} ${y0.toFixed(1)} Z`;
        }
      }

      return (
        <>
          {drawAxes(sx, sy, xMin, xMax, yMin, yMax, P, iw, ih)}
          {shadePath && <path d={shadePath} fill="var(--graph-shade)" />}
          <path d={buildPath(pts1)} fill="none" stroke="var(--graph-line-1)" strokeWidth="2.4" strokeLinecap="round" />
          {pts2.length > 0 && <path d={buildPath(pts2)} fill="none" stroke="var(--graph-line-2)" strokeWidth="2" strokeDasharray="6 4" />}
        </>
      );
    }

    // 2. SCATTER + OPTIONAL LINE OR LAGRANGE CURVE
    if (plot.type === 'scatter') {
      const pts: { x: number; y: number }[] = p.points || [];
      if (pts.length === 0) return null;
      const allX = pts.map((pt) => pt.x);
      const allY = pts.map((pt) => pt.y);
      if (p.highlight) { allX.push(p.highlight.x); allY.push(p.highlight.y); }
      const xMin0 = Math.min(...allX);
      const xMax0 = Math.max(...allX);
      const yMin0 = Math.min(...allY);
      const yMax0 = Math.max(...allY);
      const xPad = Math.max(0.5, (xMax0 - xMin0) * 0.14);
      const yPad = Math.max(0.5, (yMax0 - yMin0) * 0.14);
      const xMin = xMin0 - xPad;
      const xMax = xMax0 + xPad;
      const yMin = yMin0 - yPad;
      const yMax = yMax0 + yPad;
      const sx = (x: number) => P.left + ((x - xMin) / (xMax - xMin || 1)) * iw;
      const sy = (y: number) => P.top + ih - ((y - yMin) / (yMax - yMin || 1)) * ih;

      let curvePath = '';
      if (p.curveType === 'lagrange' && Array.isArray(p.curveXs) && p.curveXs.length >= 2) {
        const segs: string[] = [];
        for (let i = 0; i <= 120; i++) {
          const x = xMin + (i / 120) * (xMax - xMin);
          const y = evalLagrange(p.curveXs, p.curveYs, x);
          if (Number.isFinite(y) && y >= yMin - (yMax - yMin) && y <= yMax + (yMax - yMin)) {
            segs.push(`${segs.length === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
          }
        }
        curvePath = segs.join(' ');
      }

      return (
        <>
          {drawAxes(sx, sy, xMin, xMax, yMin, yMax, P, iw, ih)}
          {p.line && (
            <line
              x1={sx(xMin)}
              y1={sy(p.line.slope * xMin + p.line.intercept)}
              x2={sx(xMax)}
              y2={sy(p.line.slope * xMax + p.line.intercept)}
              stroke="var(--graph-line-2)"
              strokeWidth="2.2"
            />
          )}
          {curvePath && <path d={curvePath} fill="none" stroke="var(--graph-line-2)" strokeWidth="2.2" />}
          {pts.map((pt, i) => (
            <circle key={i} cx={sx(pt.x)} cy={sy(pt.y)} r="4.5" fill="var(--graph-line-1)" stroke="var(--bg-elevated)" strokeWidth="1.5" />
          ))}
          {p.highlight && (
            <circle cx={sx(p.highlight.x)} cy={sy(p.highlight.y)} r="6" fill="var(--err)" stroke="var(--bg-elevated)" strokeWidth="2" />
          )}
        </>
      );
    }

    // 3. BAR CHART (PMF, DFT, SOFTMAX, MARKOV)
    if (plot.type === 'bar') {
      const bars: { x: number | string; y: number; active?: boolean }[] = p.bars || [];
      if (bars.length === 0) return null;
      const maxY = Math.max(1e-6, ...bars.map((b) => b.y)) * 1.15;
      const bw = iw / bars.length;
      return (
        <>
          <line x1={P.left} y1={P.top + ih} x2={P.left + iw} y2={P.top + ih} stroke="var(--graph-axis)" strokeWidth="1.2" />
          <line x1={P.left} y1={P.top} x2={P.left} y2={P.top + ih} stroke="var(--graph-axis)" strokeWidth="1.2" />
          {bars.map((b, i) => {
            const h = (b.y / maxY) * ih;
            const bx = P.left + i * bw + Math.max(1, bw * 0.14);
            const width = Math.max(2, bw * 0.72);
            return (
              <g key={i}>
                <rect
                  x={bx}
                  y={P.top + ih - h}
                  width={width}
                  height={Math.max(1, h)}
                  rx="2"
                  fill={b.active ? 'var(--primary)' : 'var(--border-strong)'}
                />
                {bars.length <= 20 && (
                  <text x={bx + width / 2} y={P.top + ih + 14} textAnchor="middle" fontSize="10" fill="var(--fg-subtle)">
                    {b.x}
                  </text>
                )}
              </g>
            );
          })}
          <text x={P.left - 6} y={P.top + 8} textAnchor="end" fontSize="10" fill="var(--fg-subtle)">{formatNumber(maxY / 1.15, 2)}</text>
          <text x={P.left - 6} y={P.top + ih} textAnchor="end" fontSize="10" fill="var(--fg-subtle)">0</text>
        </>
      );
    }

    // 4. HISTOGRAM
    if (plot.type === 'histogram') {
      const vals: number[] = p.values || [];
      if (vals.length < 2) return null;
      const min = Math.min(...vals);
      const max = Math.max(...vals);
      const bins = Math.max(4, Math.min(12, Math.ceil(Math.sqrt(vals.length))));
      const span = Math.max(1e-6, max - min);
      const width = span / bins;
      const counts = new Array(bins).fill(0);
      for (const v of vals) {
        const idx = Math.min(bins - 1, Math.floor((v - min) / width));
        counts[idx]++;
      }
      const maxC = Math.max(1, ...counts);
      const bw = iw / bins;
      return (
        <>
          <line x1={P.left} y1={P.top + ih} x2={P.left + iw} y2={P.top + ih} stroke="var(--graph-axis)" strokeWidth="1.2" />
          {counts.map((c, i) => {
            const h = (c / maxC) * ih;
            return (
              <g key={i}>
                <rect x={P.left + i * bw + 1} y={P.top + ih - h} width={Math.max(2, bw - 2)} height={h} fill="var(--graph-line-1)" opacity="0.82" rx="2" />
                <text x={P.left + i * bw + bw / 2} y={P.top + ih + 14} textAnchor="middle" fontSize="9.5" fill="var(--fg-subtle)">
                  {formatNumber(min + (i + 0.5) * width, 1)}
                </text>
              </g>
            );
          })}
          <text x={P.left - 6} y={P.top + 10} textAnchor="end" fontSize="10" fill="var(--fg-subtle)">{maxC}</text>
        </>
      );
    }

    // 5. DISTRIBUTION PDF / REJECTION REGION
    if (plot.type === 'distribution') {
      const dist = p.dist;
      const pdfFn = (x: number) => {
        if (dist === 'normal' || dist === 'z') return normalPDF(x, p.mu ?? 0, p.sigma ?? 1);
        if (dist === 't') return tPDF(x, p.df ?? 10);
        if (dist === 'chi2') return chi2PDF(x, p.df ?? 5);
        if (dist === 'f') return fPDF(x, p.df ?? 5, p.df2 ?? 10);
        if (dist === 'uniform') return x >= (p.a ?? 0) && x <= (p.b ?? 1) ? 1 / ((p.b ?? 1) - (p.a ?? 0)) : 0;
        if (dist === 'exponential') return x < 0 ? 0 : (p.lambda ?? 1) * Math.exp(-(p.lambda ?? 1) * x);
        return normalPDF(x);
      };
      const xMin = p.xMin ?? (dist === 'chi2' || dist === 'f' ? 0 : -4);
      const xMax = p.xMax ?? (dist === 'chi2' ? Math.max(12, (p.df ?? 5) + 4 * Math.sqrt(2 * (p.df ?? 5))) : dist === 'f' ? 6 : 4);
      const pts: { x: number; y: number }[] = [];
      let maxY = 0;
      for (let i = 0; i <= 180; i++) {
        const x = xMin + (i / 180) * (xMax - xMin);
        const y = pdfFn(x);
        const safeY = Number.isFinite(y) ? Math.min(y, 10) : 0;
        pts.push({ x, y: safeY });
        if (safeY > maxY) maxY = safeY;
      }
      maxY = Math.max(1e-6, maxY * 1.12);
      const sx = (x: number) => P.left + ((x - xMin) / (xMax - xMin || 1)) * iw;
      const sy = (y: number) => P.top + ih - (y / maxY) * ih;
      const linePath = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ');

      const x1 = p.x1 ?? p.stat ?? 0;
      const x2 = p.x2 ?? x1;
      const mode = p.mode ?? (p.tail === 'left' ? 'le' : p.tail === 'right' ? 'ge' : undefined);
      const shadePts = pts.filter((pt) => {
        if (mode === 'le') return pt.x <= x1;
        if (mode === 'ge') return pt.x >= x1;
        if (mode === 'between') return pt.x >= x1 && pt.x <= x2;
        return false;
      });
      const shadePath =
        shadePts.length >= 2
          ? `M ${sx(shadePts[0].x).toFixed(1)} ${sy(0).toFixed(1)} ` +
            shadePts.map((pt) => `L ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ') +
            ` L ${sx(shadePts[shadePts.length - 1].x).toFixed(1)} ${sy(0).toFixed(1)} Z`
          : '';

      return (
        <>
          <line x1={P.left} y1={sy(0)} x2={P.left + iw} y2={sy(0)} stroke="var(--graph-axis)" strokeWidth="1.2" />
          {shadePath && <path d={shadePath} fill="var(--graph-shade)" />}
          <path d={linePath} fill="none" stroke="var(--graph-line-1)" strokeWidth="2.4" />
          {Number.isFinite(p.stat) && p.stat >= xMin && p.stat <= xMax && (
            <line x1={sx(p.stat)} y1={P.top} x2={sx(p.stat)} y2={sy(0)} stroke="var(--err)" strokeWidth="2" strokeDasharray="4 3" />
          )}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const v = xMin + t * (xMax - xMin);
            return (
              <text key={t} x={sx(v)} y={P.top + ih + 15} textAnchor="middle" fontSize="10" fill="var(--fg-subtle)">
                {formatNumber(v, 2)}
              </text>
            );
          })}
        </>
      );
    }

    // 6. CONVERGENCE PLOT
    if (plot.type === 'convergence') {
      const pts: { x: number; y: number; err?: number }[] = p.points || [];
      if (pts.length === 0) return null;
      const ys = pts.map((pt) => pt.y);
      const xMin = pts[0].x;
      const xMax = Math.max(xMin + 1, pts[pts.length - 1].x);
      const yMin0 = Math.min(...ys);
      const yMax0 = Math.max(...ys);
      const pad = Math.max(1e-3, (yMax0 - yMin0) * 0.15);
      const yMin = yMin0 - pad;
      const yMax = yMax0 + pad;
      const sx = (x: number) => P.left + ((x - xMin) / (xMax - xMin || 1)) * iw;
      const sy = (y: number) => P.top + ih - ((y - yMin) / (yMax - yMin || 1)) * ih;
      const d = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ');
      return (
        <>
          {drawAxes(sx, sy, xMin, xMax, yMin, yMax, P, iw, ih)}
          <path d={d} fill="none" stroke="var(--graph-line-1)" strokeWidth="2.2" />
          {pts.map((pt, i) => (
            <circle key={i} cx={sx(pt.x)} cy={sy(pt.y)} r="3.5" fill="var(--graph-line-2)" />
          ))}
        </>
      );
    }

    // 7. FEASIBLE REGION (LPP)
    if (plot.type === 'feasible') {
      const verts: { x: number; y: number; z: number }[] = p.vertices || [];
      if (verts.length === 0) return null;
      const cx = verts.reduce((a, v) => a + v.x, 0) / verts.length;
      const cy = verts.reduce((a, v) => a + v.y, 0) / verts.length;
      const sorted = [...verts].sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
      const maxX = Math.max(1, ...verts.map((v) => v.x)) * 1.25;
      const maxY = Math.max(1, ...verts.map((v) => v.y)) * 1.25;
      const sx = (x: number) => P.left + (x / maxX) * iw;
      const sy = (y: number) => P.top + ih - (y / maxY) * ih;
      const poly = sorted.map((v) => `${sx(v.x).toFixed(1)},${sy(v.y).toFixed(1)}`).join(' ');
      return (
        <>
          {drawAxes(sx, sy, 0, maxX, 0, maxY, P, iw, ih)}
          <polygon points={poly} fill="var(--graph-shade)" stroke="var(--graph-line-1)" strokeWidth="2" />
          {sorted.map((v, i) => (
            <circle key={i} cx={sx(v.x)} cy={sy(v.y)} r="4" fill="var(--graph-line-1)" />
          ))}
          {p.optimal && (
            <circle cx={sx(p.optimal.x)} cy={sy(p.optimal.y)} r="6.5" fill="var(--err)" stroke="var(--bg-elevated)" strokeWidth="2" />
          )}
        </>
      );
    }

    // 8. GRAPH (DIJKSTRA / BFS)
    if (plot.type === 'graph') {
      const adj: number[][] = p.adj || [];
      const n = adj.length;
      const path: number[] = p.path || [];
      const pathEdges = new Set<string>();
      for (let i = 0; i < path.length - 1; i++) {
        pathEdges.add(`${path[i]}-${path[i + 1]}`);
        pathEdges.add(`${path[i + 1]}-${path[i]}`);
      }
      const cx = W / 2;
      const cy = H / 2;
      const r = Math.min(iw, ih) * 0.4;
      const coords = Array.from({ length: n }, (_, i) => {
        const ang = (2 * Math.PI * i) / n - Math.PI / 2;
        return { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang) };
      });
      return (
        <>
          {adj.map((row, i) =>
            row.map((w, j) => {
              if (j <= i || w <= 0) return null;
              const isPath = pathEdges.has(`${i}-${j}`);
              const mx = (coords[i].x + coords[j].x) / 2;
              const my = (coords[i].y + coords[j].y) / 2;
              return (
                <g key={`${i}-${j}`}>
                  <line x1={coords[i].x} y1={coords[i].y} x2={coords[j].x} y2={coords[j].y} stroke={isPath ? 'var(--primary)' : 'var(--border-strong)'} strokeWidth={isPath ? 3 : 1.5} />
                  <text x={mx} y={my - 4} textAnchor="middle" fontSize="11" fill="var(--fg-muted)" fontWeight="600">{w}</text>
                </g>
              );
            })
          )}
          {coords.map((pt, i) => (
            <g key={i}>
              <circle cx={pt.x} cy={pt.y} r="16" fill={path.includes(i) ? 'var(--primary)' : 'var(--bg-elevated)'} stroke="var(--primary)" strokeWidth="2" />
              <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill={path.includes(i) ? 'var(--bg)' : 'var(--fg)'}>{i}</text>
            </g>
          ))}
        </>
      );
    }

    // 9. SLOPE FIELD & ODE TRAJECTORY
    if (plot.type === 'field') {
      const pts: { x: number; y: number; exact?: number }[] = p.points || [];
      if (pts.length === 0) return null;
      const f = compileSafe2D(p.expr);
      const xMin = Math.min(...pts.map((pt) => pt.x));
      const xMax = Math.max(xMin + 0.5, ...pts.map((pt) => pt.x));
      const ys = pts.flatMap((pt) => (pt.exact !== undefined && Number.isFinite(pt.exact) ? [pt.y, pt.exact] : [pt.y]));
      const yMin0 = Math.min(...ys);
      const yMax0 = Math.max(...ys);
      const yPad = Math.max(0.5, (yMax0 - yMin0) * 0.2);
      const yMin = yMin0 - yPad;
      const yMax = yMax0 + yPad;
      const sx = (x: number) => P.left + ((x - xMin) / (xMax - xMin || 1)) * iw;
      const sy = (y: number) => P.top + ih - ((y - yMin) / (yMax - yMin || 1)) * ih;

      const ticks = [];
      if (f) {
        const nx = 14;
        const ny = 9;
        for (let i = 0; i <= nx; i++) {
          for (let j = 0; j <= ny; j++) {
            const x = xMin + (i / nx) * (xMax - xMin);
            const y = yMin + (j / ny) * (yMax - yMin);
            const m = f(x, y);
            if (!Number.isFinite(m)) continue;
            const ang = Math.atan(m * ((ih / (yMax - yMin)) / (iw / (xMax - xMin))));
            const len = 8;
            ticks.push(
              <line
                key={`${i}-${j}`}
                x1={sx(x) - Math.cos(ang) * len}
                y1={sy(y) + Math.sin(ang) * len}
                x2={sx(x) + Math.cos(ang) * len}
                y2={sy(y) - Math.sin(ang) * len}
                stroke="var(--border-strong)"
                strokeWidth="1.2"
              />
            );
          }
        }
      }
      const d = pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`).join(' ');
      const exPts = pts.filter((pt) => pt.exact !== undefined && Number.isFinite(pt.exact));
      const dExact = exPts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.exact!).toFixed(1)}`).join(' ');

      return (
        <>
          {drawAxes(sx, sy, xMin, xMax, yMin, yMax, P, iw, ih)}
          {ticks}
          {dExact && <path d={dExact} fill="none" stroke="var(--graph-line-2)" strokeWidth="2" strokeDasharray="5 4" />}
          <path d={d} fill="none" stroke="var(--graph-line-1)" strokeWidth="2.5" />
        </>
      );
    }

    // 10. CONTOUR HEATMAP
    if (plot.type === 'contour') {
      const f = compileSafe2D(p.expr);
      if (!f) return null;
      const xMin = p.xMin ?? -3;
      const xMax = p.xMax ?? 3;
      const yMin = p.yMin ?? -3;
      const yMax = p.yMax ?? 3;
      const grid = 22;
      const vals: number[] = [];
      const cells: { i: number; j: number; v: number }[] = [];
      for (let i = 0; i < grid; i++) {
        for (let j = 0; j < grid; j++) {
          const x = xMin + ((i + 0.5) / grid) * (xMax - xMin);
          const y = yMax - ((j + 0.5) / grid) * (yMax - yMin);
          const v = f(x, y);
          if (Number.isFinite(v)) vals.push(v);
          cells.push({ i, j, v });
        }
      }
      const vMin = Math.min(...vals);
      const vMax = Math.max(...vals);
      const span = Math.max(1e-6, vMax - vMin);
      const cw = iw / grid;
      const ch = ih / grid;
      return (
        <>
          {cells.map(({ i, j, v }) => {
            const t = Number.isFinite(v) ? (v - vMin) / span : 0;
            // Restrained blue -> neutral -> copper diverging ramp
            const hue = 220 - t * 195;
            const sat = 28 + Math.abs(t - 0.5) * 34;
            const light = 36 + (1 - Math.abs(t - 0.5) * 1.3) * 34;
            return <rect key={`${i}-${j}`} x={P.left + i * cw} y={P.top + j * ch} width={cw + 0.5} height={ch + 0.5} fill={`hsl(${hue}, ${sat}%, ${light}%)`} opacity="0.9" />;
          })}
          <rect x={P.left} y={P.top} width={iw} height={ih} fill="none" stroke="var(--graph-axis)" strokeWidth="1" />
          <text x={P.left} y={P.top + ih + 16} fontSize="10" fill="var(--fg-subtle)">min ≈ {formatNumber(vMin, 2)}</text>
          <text x={P.left + iw} y={P.top + ih + 16} textAnchor="end" fontSize="10" fill="var(--fg-subtle)">max ≈ {formatNumber(vMax, 2)}</text>
        </>
      );
    }

    return null;
  }, [plot, H, iw, ih]);

  const handlePointerMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (plot.type !== 'function') return;
    const p = plot.payload as Record<string, any>;
    if (!p.expr) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xSvg = ((e.clientX - rect.left) / rect.width) * W;
    if (xSvg < P.left || xSvg > P.left + iw) {
      setHoverX(null);
      return;
    }
    const xMin = Number.isFinite(p.xMin) ? p.xMin : -5;
    const xMax = Number.isFinite(p.xMax) ? p.xMax : 5;
    const xVal = xMin + ((xSvg - P.left) / iw) * (xMax - xMin);
    setHoverX(xVal);
  };

  const pMeta = plot.payload as Record<string, any>;
  const hasSecondCurve = plot.type === 'function' && Boolean(pMeta.expr2);
  const hasExactCurve = plot.type === 'field' && Boolean(pMeta.exactExpr);

  return (
    <figure className="border border-[var(--border)] bg-[var(--bg-elevated)] rounded-[10px] p-4">
      {(plot.title || hoverInfo) && (
        <figcaption className="flex flex-wrap items-center justify-between gap-2 text-[13px] mb-2.5" style={{ color: 'var(--fg-muted)' }}>
          <span className="font-medium text-[var(--fg)]">{plot.title}</span>
          {hoverInfo && (
            <span className="font-mono-num text-xs" style={{ color: 'var(--fg-muted)' }}>
              x = {formatNumber(hoverInfo.x, 3)}
              {hoverInfo.y1 !== null ? `, f = ${formatNumber(hoverInfo.y1, 4)}` : ''}
              {hoverInfo.y2 !== null ? `, g = ${formatNumber(hoverInfo.y2, 4)}` : ''}
            </span>
          )}
        </figcaption>
      )}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={`w-full h-auto block select-none ${plot.type === 'function' && pMeta.expr ? 'cursor-crosshair' : ''}`}
        role="img"
        aria-label={plot.title || 'Mathematical visualization'}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setHoverX(null)}
      >
        {content}
      </svg>
      {(hasSecondCurve || hasExactCurve) && (
        <div className="flex flex-wrap items-center gap-4 text-xs mt-2 pt-2 border-t border-[var(--border)]" style={{ color: 'var(--fg-subtle)' }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-4 h-0.5" style={{ backgroundColor: 'var(--graph-line-1)' }} />
            {hasExactCurve ? 'Numerical trajectory' : 'f(x)'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-4 border-t-2 border-dashed" style={{ borderColor: 'var(--graph-line-2)' }} />
            {hasExactCurve ? 'Exact solution' : 'g(x) / comparison'}
          </span>
        </div>
      )}
    </figure>
  );
};

function compileSafe(expr: string): ((x: number) => number) | null {
  try {
    const c = compileExpression(expr, ['x']);
    return (x: number) => c.evaluate({ x });
  } catch {
    return null;
  }
}

function compileSafe2D(expr: string): ((x: number, y: number) => number) | null {
  try {
    const c = compileExpression(expr, ['x', 'y']);
    return (x: number, y: number) => c.evaluate({ x, y });
  } catch {
    return null;
  }
}

function drawAxes(
  sx: (x: number) => number,
  sy: (y: number) => number,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  P: { top: number; right: number; bottom: number; left: number },
  iw: number,
  ih: number
) {
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => xMin + t * (xMax - xMin));
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));
  const xAxisY = yMin <= 0 && yMax >= 0 ? sy(0) : P.top + ih;
  const yAxisX = xMin <= 0 && xMax >= 0 ? sx(0) : P.left;
  return (
    <g>
      {xTicks.map((v, i) => (
        <g key={`xt-${i}`}>
          <line x1={sx(v)} y1={P.top} x2={sx(v)} y2={P.top + ih} stroke="var(--graph-grid)" strokeWidth="1" />
          <text x={sx(v)} y={P.top + ih + 16} textAnchor="middle" fontSize="10" fill="var(--fg-subtle)">
            {formatNumber(v, 2)}
          </text>
        </g>
      ))}
      {yTicks.map((v, i) => (
        <g key={`yt-${i}`}>
          <line x1={P.left} y1={sy(v)} x2={P.left + iw} y2={sy(v)} stroke="var(--graph-grid)" strokeWidth="1" />
          <text x={P.left - 6} y={sy(v) + 3} textAnchor="end" fontSize="10" fill="var(--fg-subtle)">
            {formatNumber(v, 2)}
          </text>
        </g>
      ))}
      <line x1={P.left} y1={xAxisY} x2={P.left + iw} y2={xAxisY} stroke="var(--graph-axis)" strokeWidth="1.2" />
      <line x1={yAxisX} y1={P.top} x2={yAxisX} y2={P.top + ih} stroke="var(--graph-axis)" strokeWidth="1.2" />
    </g>
  );
}
