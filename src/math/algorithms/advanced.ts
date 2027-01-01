import { EPS, formatNumber, toLatexMatrix } from '../core/numeric';
import { errorResult, type SolverResult } from '../core/types';
import { compileExpression } from '../expression-parser';
import { eigenSolver, matMul, type Matrix } from './linalg';

/* ==================== DIFFERENTIAL EQUATIONS (ODE) ==================== */

export function odeSolver(
  method: 'euler' | 'heun' | 'rk4',
  expr: string,
  x0: number,
  y0: number,
  h: number,
  stepsCount: number,
  exactExpr?: string
): SolverResult<{ points: { x: number; y: number; exact?: number; err?: number }[] }> {
  try {
    const f = compileExpression(expr, ['x', 'y']);
    const exactFn = exactExpr?.trim() ? compileExpression(exactExpr, ['x']) : null;
    if (!Number.isFinite(h) || h === 0) return errorResult('Step size h must be non-zero.');
    const n = Math.max(1, Math.min(200, Math.round(stepsCount)));
    let x = x0;
    let y = y0;
    const points: { x: number; y: number; exact?: number; err?: number }[] = [
      { x, y, exact: exactFn ? exactFn.evaluate({ x }) : undefined },
    ];
    for (let i = 1; i <= n; i++) {
      const k1 = f.evaluate({ x, y });
      let yNext = y;
      if (method === 'euler') {
        yNext = y + h * k1;
      } else if (method === 'heun') {
        const k2 = f.evaluate({ x: x + h, y: y + h * k1 });
        yNext = y + (h / 2) * (k1 + k2);
      } else {
        const k2 = f.evaluate({ x: x + h / 2, y: y + (h / 2) * k1 });
        const k3 = f.evaluate({ x: x + h / 2, y: y + (h / 2) * k2 });
        const k4 = f.evaluate({ x: x + h, y: y + h * k3 });
        yNext = y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      }
      x = x0 + i * h;
      y = yNext;
      if (!Number.isFinite(y)) return errorResult(`Solution became non-finite at x = ${formatNumber(x, 4)}.`);
      const ex = exactFn ? exactFn.evaluate({ x }) : undefined;
      points.push({ x, y, exact: ex, err: ex !== undefined && Number.isFinite(ex) ? Math.abs(ex - y) : undefined });
    }
    const last = points[points.length - 1];
    return {
      status: 'approximate',
      summary: `y(${formatNumber(last.x, 4)}) ≈ ${formatNumber(last.y, 6)} via ${method.toUpperCase()}`,
      primaryValue: last.y,
      resultLatex: `y(${formatNumber(last.x, 4)}) \\approx ${formatNumber(last.y, 6)}`,
      data: { points },
      steps: [
        {
          title: `${method.toUpperCase()} Trajectory${points.length > 35 ? ' (first 35 shown)' : ''}`,
          table: {
            headers: exactFn ? ['Step', 'x', 'Approx y', 'Exact y', '|Error|'] : ['Step', 'x', 'y'],
            rows: points.slice(0, 35).map((p, i) =>
              exactFn
                ? [i, formatNumber(p.x, 4), formatNumber(p.y, 6), p.exact !== undefined ? formatNumber(p.exact, 6) : '—', p.err !== undefined ? p.err.toExponential(2) : '—']
                : [i, formatNumber(p.x, 4), formatNumber(p.y, 6)]
            ),
          },
        },
      ],
      warnings: [],
      errors: [],
      plot: {
        type: 'field',
        title: `Slope Field & ${method.toUpperCase()} Trajectory`,
        payload: { expr, points },
      },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/* ==================== OPERATIONS RESEARCH ==================== */

export interface LPConstraint { a: number; b: number; op: '<=' | '>='; rhs: number }

export function graphicalLPP(c1: number, c2: number, constraints: LPConstraint[], goal: 'max' | 'min'): SolverResult<{ x: number; y: number; z: number; vertices: { x: number; y: number; z: number }[] }> {
  // Add non-negativity x >= 0, y >= 0
  const lines = [
    ...constraints.map((c) => ({ a: c.a, b: c.b, rhs: c.rhs })),
    { a: 1, b: 0, rhs: 0 },
    { a: 0, b: 1, rhs: 0 },
  ];
  const candidates: { x: number; y: number }[] = [];
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const l1 = lines[i];
      const l2 = lines[j];
      const det = l1.a * l2.b - l2.a * l1.b;
      if (Math.abs(det) < EPS) continue;
      const x = (l1.rhs * l2.b - l2.rhs * l1.b) / det;
      const y = (l1.a * l2.rhs - l2.a * l1.rhs) / det;
      candidates.push({ x, y });
    }
  }
  const feasible = candidates.filter((pt) => {
    if (pt.x < -1e-7 || pt.y < -1e-7) return false;
    return constraints.every((c) => {
      const lhs = c.a * pt.x + c.b * pt.y;
      return c.op === '<=' ? lhs <= c.rhs + 1e-7 : lhs >= c.rhs - 1e-7;
    });
  });

  // Dedupe
  const unique: { x: number; y: number; z: number }[] = [];
  for (const pt of feasible) {
    if (!unique.some((u) => Math.hypot(u.x - pt.x, u.y - pt.y) < 1e-5)) {
      unique.push({ x: Math.max(0, pt.x), y: Math.max(0, pt.y), z: c1 * pt.x + c2 * pt.y });
    }
  }
  if (unique.length === 0) return errorResult('Infeasible problem: no point satisfies all constraints (including x, y ≥ 0).');

  let best = unique[0];
  for (const v of unique) {
    if (goal === 'max' ? v.z > best.z : v.z < best.z) best = v;
  }
  return {
    status: 'ok',
    summary: `Optimal ${goal}: Z = ${formatNumber(best.z, 4)} at (${formatNumber(best.x, 4)}, ${formatNumber(best.y, 4)})`,
    primaryValue: best.z,
    resultLatex: `Z^* = ${formatNumber(best.z, 4)} \\text{ at } (${formatNumber(best.x, 4)},\\; ${formatNumber(best.y, 4)})`,
    data: { x: best.x, y: best.y, z: best.z, vertices: unique },
    steps: [
      {
        title: 'Feasible Corner Points',
        table: { headers: ['x', 'y', 'Z = c₁x + c₂y'], rows: unique.map((v) => [formatNumber(v.x, 4), formatNumber(v.y, 4), formatNumber(v.z, 4)]) },
      },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'feasible',
      title: 'Feasible Region & Optimal Vertex',
      payload: { vertices: unique, optimal: best, constraints },
    },
  };
}

/** Simplex Method (Maximize c·x subject to A·x <= b, b >= 0, x >= 0) */
export function simplexMax(c: number[], A: Matrix, b: number[]): SolverResult<{ x: number[]; z: number; iterations: number }> {
  const m = A.length;
  const n = c.length;
  if (b.length !== m || b.some((v) => v < 0)) return errorResult('Standard Simplex requires non-negative RHS values b ≥ 0.');
  const cols = n + m + 1;
  const T: Matrix = Array.from({ length: m + 1 }, () => new Array(cols).fill(0));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) T[i][j] = A[i][j];
    T[i][n + i] = 1;
    T[i][cols - 1] = b[i];
  }
  for (let j = 0; j < n; j++) T[m][j] = -c[j];

  const basis = Array.from({ length: m }, (_, i) => n + i);
  const steps = [];
  let iter = 0;
  for (; iter < 60; iter++) {
    // Bland's rule: pick first negative entry in objective row (anti-cycling)
    let enter = -1;
    for (let j = 0; j < n + m; j++) {
      if (T[m][j] < -EPS) {
        enter = j;
        break;
      }
    }
    if (enter === -1) break; // Optimal!
    let leave = -1;
    let minRatio = Infinity;
    for (let i = 0; i < m; i++) {
      if (T[i][enter] > EPS) {
        const ratio = T[i][cols - 1] / T[i][enter];
        if (ratio < minRatio - EPS) {
          minRatio = ratio;
          leave = i;
        }
      }
    }
    if (leave === -1) return errorResult('Problem is UNBOUNDED (objective can increase infinitely).');
    const pivot = T[leave][enter];
    for (let j = 0; j < cols; j++) T[leave][j] /= pivot;
    for (let i = 0; i <= m; i++) {
      if (i === leave) continue;
      const f = T[i][enter];
      for (let j = 0; j < cols; j++) T[i][j] -= f * T[leave][j];
    }
    basis[leave] = enter;
    steps.push({
      title: `Iteration ${iter + 1}: enter x${enter + 1}, leave row ${leave + 1}`,
      matrix: T.map((r) => [...r]),
      augCol: n + m,
    });
  }

  const x = new Array(n).fill(0);
  for (let i = 0; i < m; i++) {
    if (basis[i] < n) x[basis[i]] = T[i][cols - 1];
  }
  const z = T[m][cols - 1];
  return {
    status: 'ok',
    summary: `Optimal Z = ${formatNumber(z, 5)} at x = [${x.map((v) => formatNumber(v, 4)).join(', ')}]`,
    primaryValue: z,
    resultLatex: `Z^* = ${formatNumber(z, 5)},\\quad x^* = [${x.map((v) => formatNumber(v, 4)).join(', ')}]`,
    data: { x, z, iterations: iter },
    steps,
    warnings: [],
    errors: [],
  };
}

/** Transportation Problem (Northwest Corner & Least Cost) */
export function transportationSolver(
  costs: Matrix,
  supply: number[],
  demand: number[],
  method: 'nwc' | 'least-cost'
): SolverResult<{ allocation: Matrix; totalCost: number }> {
  const m = supply.length;
  const n = demand.length;
  const s = [...supply];
  const d = [...demand];
  const totalS = s.reduce((a, b) => a + b, 0);
  const totalD = d.reduce((a, b) => a + b, 0);
  if (Math.abs(totalS - totalD) > EPS) {
    return errorResult(`Unbalanced problem: total supply (${totalS}) ≠ total demand (${totalD}). Add a dummy row/column.`);
  }
  const alloc: Matrix = Array.from({ length: m }, () => new Array(n).fill(0));
  if (method === 'nwc') {
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      const q = Math.min(s[i], d[j]);
      alloc[i][j] = q;
      s[i] -= q;
      d[j] -= q;
      if (s[i] <= EPS) i++;
      else j++;
    }
  } else {
    while (true) {
      let bi = -1;
      let bj = -1;
      let bc = Infinity;
      for (let i = 0; i < m; i++) {
        if (s[i] <= EPS) continue;
        for (let j = 0; j < n; j++) {
          if (d[j] <= EPS) continue;
          if (costs[i][j] < bc) {
            bc = costs[i][j];
            bi = i;
            bj = j;
          }
        }
      }
      if (bi === -1) break;
      const q = Math.min(s[bi], d[bj]);
      alloc[bi][bj] = q;
      s[bi] -= q;
      d[bj] -= q;
    }
  }
  let totalCost = 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) totalCost += alloc[i][j] * costs[i][j];
  return {
    status: 'ok',
    summary: `Initial feasible cost (${method === 'nwc' ? 'Northwest Corner' : 'Least Cost'}) = ${formatNumber(totalCost, 2)}`,
    primaryValue: totalCost,
    resultLatex: `\\text{Total Cost} = ${formatNumber(totalCost, 2)}`,
    data: { allocation: alloc, totalCost },
    steps: [{ title: 'Allocation Matrix', matrix: alloc }],
    warnings: [],
    errors: [],
  };
}

/* ==================== DISCRETE MATHEMATICS ==================== */

export function setOperations(aStr: string, bStr: string): SolverResult<Record<string, string[]>> {
  const parseSet = (s: string) => [...new Set(s.split(',').map((t) => t.trim()).filter(Boolean))];
  const A = parseSet(aStr);
  const B = parseSet(bStr);
  const setA = new Set(A);
  const setB = new Set(B);
  const union = [...new Set([...A, ...B])];
  const inter = A.filter((x) => setB.has(x));
  const diffAB = A.filter((x) => !setB.has(x));
  const diffBA = B.filter((x) => !setA.has(x));
  const symDiff = [...diffAB, ...diffBA];
  return {
    status: 'ok',
    summary: `|A ∪ B| = ${union.length}, |A ∩ B| = ${inter.length}`,
    data: { A, B, union, inter, diffAB, diffBA, symDiff },
    steps: [
      {
        title: 'Set Operation Results',
        table: {
          headers: ['Operation', 'Elements', 'Cardinality'],
          rows: [
            ['A ∪ B', `{ ${union.join(', ')} }`, union.length],
            ['A ∩ B', `{ ${inter.join(', ')} }`, inter.length],
            ['A \\ B', `{ ${diffAB.join(', ')} }`, diffAB.length],
            ['B \\ A', `{ ${diffBA.join(', ')} }`, diffBA.length],
            ['A Δ B', `{ ${symDiff.join(', ')} }`, symDiff.length],
          ],
        },
      },
    ],
    warnings: [],
    errors: [],
  };
}

export function truthTableSolver(mode: 'and' | 'or' | 'xor' | 'implies' | 'iff' | 'nand' | 'nor'): SolverResult<{ rows: (string | number)[][] }> {
  const evalOp = (p: boolean, q: boolean) => {
    switch (mode) {
      case 'and': return p && q;
      case 'or': return p || q;
      case 'xor': return p !== q;
      case 'implies': return !p || q;
      case 'iff': return p === q;
      case 'nand': return !(p && q);
      case 'nor': return !(p || q);
    }
  };
  const label = { and: 'P ∧ Q', or: 'P ∨ Q', xor: 'P ⊕ Q', implies: 'P → Q', iff: 'P ↔ Q', nand: 'P ↑ Q', nor: 'P ↓ Q' }[mode];
  const rows: (string | number)[][] = [];
  for (const p of [false, true]) {
    for (const q of [false, true]) {
      const r = evalOp(p, q);
      rows.push([p ? 'T' : 'F', q ? 'T' : 'F', r ? 'T' : 'F']);
    }
  }
  return {
    status: 'ok',
    summary: `Truth table generated for ${label}`,
    resultLatex: label,
    data: { rows },
    steps: [{ title: label, table: { headers: ['P', 'Q', label], rows } }],
    warnings: [],
    errors: [],
  };
}

/** Graph Dijkstra Shortest Path & BFS/DFS on adjacency matrix */
export function graphAlgorithms(adj: Matrix, source = 0, target?: number): SolverResult<{ distances: number[]; bfs: number[]; path: number[] }> {
  const n = adj.length;
  if (n < 2 || adj.some((r) => r.length !== n)) return errorResult('Provide a square adjacency matrix.');
  if (source < 0 || source >= n) return errorResult('Invalid source vertex.');

  // BFS
  const bfs: number[] = [];
  const seen = new Array(n).fill(false);
  const q = [source];
  seen[source] = true;
  while (q.length) {
    const u = q.shift()!;
    bfs.push(u);
    for (let v = 0; v < n; v++) {
      if (adj[u][v] > 0 && !seen[v]) {
        seen[v] = true;
        q.push(v);
      }
    }
  }

  // Dijkstra
  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const used = new Array(n).fill(false);
  dist[source] = 0;
  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    let best = Infinity;
    for (let i = 0; i < n; i++) if (!used[i] && dist[i] < best) { best = dist[i]; u = i; }
    if (u === -1) break;
    used[u] = true;
    for (let v = 0; v < n; v++) {
      if (adj[u][v] > 0 && dist[u] + adj[u][v] < dist[v]) {
        dist[v] = dist[u] + adj[u][v];
        prev[v] = u;
      }
    }
  }
  const dest = target !== undefined && target >= 0 && target < n ? target : n - 1;
  const path: number[] = [];
  if (dist[dest] < Infinity) {
    let cur = dest;
    while (cur !== -1) { path.unshift(cur); cur = prev[cur]; }
  }
  return {
    status: 'ok',
    summary: `Shortest distance ${source} → ${dest}: ${Number.isFinite(dist[dest]) ? formatNumber(dist[dest], 4) : 'Unreachable'}`,
    data: { distances: dist, bfs, path },
    steps: [
      { title: 'BFS Traversal Order', description: bfs.join(' → ') },
      { title: 'Dijkstra Shortest Distances', table: { headers: ['Vertex', 'Distance from ' + source], rows: dist.map((d, i) => [i, Number.isFinite(d) ? formatNumber(d, 4) : '∞']) } },
      { title: `Shortest Path (${source} → ${dest})`, description: path.length ? path.join(' → ') : 'No path exists' },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'graph',
      title: 'Weighted Graph & Shortest Path',
      payload: { adj, path, source, target: dest },
    },
  };
}

/* ==================== TRANSFORMS ==================== */

export function dftAnalyzer(signal: number[]): SolverResult<{ magnitudes: number[]; phases: number[]; freqs: number[] }> {
  const N = signal.length;
  if (N < 2 || N > 128) return errorResult('Signal length must be between 2 and 128 samples.');
  const magnitudes: number[] = [];
  const phases: number[] = [];
  const freqs: number[] = [];
  for (let k = 0; k < N; k++) {
    let re = 0;
    let im = 0;
    for (let n = 0; n < N; n++) {
      const ang = (2 * Math.PI * k * n) / N;
      re += signal[n] * Math.cos(ang);
      im -= signal[n] * Math.sin(ang);
    }
    magnitudes.push(Math.hypot(re, im));
    phases.push((Math.atan2(im, re) * 180) / Math.PI);
    freqs.push(k);
  }
  return {
    status: 'ok',
    summary: `DFT computed for N = ${N} samples.`,
    data: { magnitudes, phases, freqs },
    steps: [
      {
        title: 'Magnitude & Phase Spectrum',
        table: { headers: ['Bin k', '|X[k]|', 'Phase (°)'], rows: magnitudes.slice(0, 32).map((m, k) => [k, formatNumber(m, 4), formatNumber(phases[k], 2)]) },
      },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'bar',
      title: 'DFT Magnitude Spectrum |X[k]|',
      payload: { bars: magnitudes.map((m, k) => ({ x: k, y: m, active: k === 0 || m > Math.max(...magnitudes) * 0.25 })) },
    },
  };
}

/* ==================== AI & MACHINE LEARNING MATH ==================== */

export function infoTheory(pList: number[], qList?: number[]): SolverResult<{ entropy: number; crossEntropy?: number; kl?: number }> {
  if (pList.length < 2 || pList.some((p) => p < 0)) return errorResult('Provide at least 2 non-negative probabilities.');
  const sumP = pList.reduce((a, b) => a + b, 0);
  if (Math.abs(sumP - 1) > 1e-3) return errorResult(`Distribution P must sum to 1 (got ${formatNumber(sumP, 4)}).`);
  const H = -pList.reduce((acc, p) => (p > EPS ? acc + p * Math.log2(p) : acc), 0);
  let crossEntropy: number | undefined;
  let kl: number | undefined;
  if (qList && qList.length === pList.length) {
    const sumQ = qList.reduce((a, b) => a + b, 0);
    if (Math.abs(sumQ - 1) > 1e-3) return errorResult(`Distribution Q must sum to 1 (got ${formatNumber(sumQ, 4)}).`);
    if (pList.some((p, i) => p > EPS && qList[i] <= EPS)) return errorResult('KL divergence is ∞ when Pᵢ > 0 and Qᵢ = 0.');
    crossEntropy = -pList.reduce((acc, p, i) => (p > EPS ? acc + p * Math.log2(qList[i]) : acc), 0);
    kl = crossEntropy - H;
  }
  return {
    status: 'ok',
    summary: kl !== undefined ? `H(P) = ${formatNumber(H, 4)} bits, H(P,Q) = ${formatNumber(crossEntropy!, 4)}, D_KL = ${formatNumber(kl, 4)}` : `Shannon Entropy H(P) = ${formatNumber(H, 5)} bits`,
    resultLatex: `H(P) = ${formatNumber(H, 5)}\\text{ bits}${kl !== undefined ? `,\\quad D_{KL}(P\\|Q) = ${formatNumber(kl, 5)}` : ''}`,
    data: { entropy: H, crossEntropy, kl },
    steps: [{ title: 'Base-2 Information Metrics', description: `Entropy measures average surprise in bits.` }],
    warnings: [],
    errors: [],
  };
}

export function mlActivations(logits: number[]): SolverResult<{ softmax: number[]; sigmoid: number[]; tanh: number[]; relu: number[] }> {
  if (logits.length === 0) return errorResult('Enter at least 1 numeric value.');
  const maxL = Math.max(...logits);
  const exps = logits.map((z) => Math.exp(z - maxL));
  const sumE = exps.reduce((a, b) => a + b, 0);
  const softmax = exps.map((e) => e / sumE);
  const sigmoid = logits.map((z) => 1 / (1 + Math.exp(-z)));
  const tanh = logits.map((z) => Math.tanh(z));
  const relu = logits.map((z) => Math.max(0, z));
  return {
    status: 'ok',
    summary: `Softmax max probability = ${formatNumber(Math.max(...softmax), 4)} at index ${softmax.indexOf(Math.max(...softmax))}`,
    data: { softmax, sigmoid, tanh, relu },
    steps: [
      {
        title: 'Activation Comparison',
        table: {
          headers: ['Input z', 'Sigmoid σ(z)', 'tanh(z)', 'ReLU(z)', 'Softmax(z)'],
          rows: logits.map((z, i) => [formatNumber(z, 3), formatNumber(sigmoid[i], 4), formatNumber(tanh[i], 4), formatNumber(relu[i], 4), formatNumber(softmax[i], 4)]),
        },
      },
    ],
    warnings: [],
    errors: [],
    plot: { type: 'bar', title: 'Softmax Probability Distribution', payload: { bars: softmax.map((p, i) => ({ x: i, y: p, active: p === Math.max(...softmax) })) } },
  };
}

export function gradientDescent1D(expr: string, x0: number, lr: number, stepsCount = 25): SolverResult<{ path: { iter: number; x: number; y: number; grad: number }[] }> {
  try {
    const f = compileExpression(expr, ['x']);
    if (!Number.isFinite(lr) || lr <= 0) return errorResult('Learning rate η must be positive.');
    const n = Math.max(1, Math.min(200, Math.round(stepsCount)));
    let x = x0;
    const path: { iter: number; x: number; y: number; grad: number }[] = [];
    for (let k = 0; k <= n; k++) {
      const y = f.evaluate({ x });
      const h = 1e-6;
      const grad = (f.evaluate({ x: x + h }) - f.evaluate({ x: x - h })) / (2 * h);
      if (!Number.isFinite(y) || !Number.isFinite(grad) || Math.abs(x) > 1e8) {
        return errorResult('Gradient descent diverged! Reduce the learning rate η.');
      }
      path.push({ iter: k, x, y, grad });
      x = x - lr * grad;
    }
    const last = path[path.length - 1];
    return {
      status: 'ok',
      summary: `After ${n} steps: x = ${formatNumber(last.x, 6)}, f(x) = ${formatNumber(last.y, 6)}`,
      primaryValue: last.x,
      resultLatex: `x^* \\approx ${formatNumber(last.x, 6)},\\quad f(x^*) \\approx ${formatNumber(last.y, 6)}`,
      data: { path },
      steps: [
        {
          title: 'Gradient Descent Trace',
          table: { headers: ['Step', 'x', 'f(x)', "f'(x)"], rows: path.slice(0, 30).map((p) => [p.iter, formatNumber(p.x, 5), formatNumber(p.y, 5), formatNumber(p.grad, 5)]) },
        },
      ],
      warnings: [],
      errors: [],
      plot: { type: 'convergence', title: 'Loss Curve f(x_k)', payload: { points: path.map((p) => ({ x: p.iter, y: p.y, err: Math.abs(p.grad) })), expr, root: last.x } },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

export function similarityMetrics(u: number[], v: number[]): SolverResult<{ cosine: number; euclidean: number; manhattan: number }> {
  if (u.length !== v.length || u.length === 0) return errorResult('Vectors must have equal non-zero length.');
  const dot = u.reduce((a, ui, i) => a + ui * v[i], 0);
  const nu = Math.hypot(...u);
  const nv = Math.hypot(...v);
  const cosine = nu > EPS && nv > EPS ? dot / (nu * nv) : NaN;
  const euclidean = Math.sqrt(u.reduce((a, ui, i) => a + (ui - v[i]) ** 2, 0));
  const manhattan = u.reduce((a, ui, i) => a + Math.abs(ui - v[i]), 0);
  return {
    status: 'ok',
    summary: `Cosine = ${Number.isFinite(cosine) ? formatNumber(cosine, 5) : 'Undefined'}, Euclidean = ${formatNumber(euclidean, 5)}, Manhattan = ${formatNumber(manhattan, 5)}`,
    resultLatex: `\\cos\\theta = ${Number.isFinite(cosine) ? formatNumber(cosine, 5) : '\\text{N/A}'},\\quad d_2 = ${formatNumber(euclidean, 5)},\\quad d_1 = ${formatNumber(manhattan, 5)}`,
    data: { cosine, euclidean, manhattan },
    steps: [],
    warnings: [],
    errors: [],
  };
}

export function markovChainSolver(P: Matrix, initDist: number[], stepsCount = 10): SolverResult<{ dist: number[]; stationary: number[] }> {
  const n = P.length;
  if (n < 2 || P.some((r) => r.length !== n) || initDist.length !== n) return errorResult('Dimensions of transition matrix P and π₀ must match.');
  for (let i = 0; i < n; i++) {
    const rs = P[i].reduce((a, b) => a + b, 0);
    if (Math.abs(rs - 1) > 1e-3 || P[i].some((v) => v < 0)) return errorResult(`Row ${i + 1} of P must contain non-negative probabilities summing to 1.`);
  }
  let v = [...initDist];
  for (let k = 0; k < stepsCount; k++) {
    const next = new Array(n).fill(0);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) next[j] += v[i] * P[i][j];
    v = next;
  }
  // Power iteration for stationary distribution
  let s = [...v];
  for (let k = 0; k < 200; k++) {
    const next = new Array(n).fill(0);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) next[j] += s[i] * P[i][j];
    const diff = Math.max(...next.map((val, i) => Math.abs(val - s[i])));
    s = next;
    if (diff < 1e-10) break;
  }
  return {
    status: 'ok',
    summary: `π_${stepsCount} = [${v.map((x) => formatNumber(x, 4)).join(', ')}]`,
    resultLatex: `\\pi^* \\approx [${s.map((x) => formatNumber(x, 4)).join(', ')}]`,
    data: { dist: v, stationary: s },
    steps: [
      { title: `Distribution after ${stepsCount} steps`, description: v.map((x, i) => `State ${i}: ${formatNumber(x, 5)}`).join(' | ') },
      { title: 'Estimated Stationary Distribution π*', description: s.map((x, i) => `State ${i}: ${formatNumber(x, 5)}`).join(' | ') },
    ],
    warnings: [],
    errors: [],
    plot: { type: 'bar', title: 'State Distribution After n Steps', payload: { bars: v.map((val, i) => ({ x: i, y: val, active: val === Math.max(...v) })) } },
  };
}

export function pca2D(xs: number[], ys: number[]): SolverResult<{ eigenvalues: number[]; varianceRatio: number[]; pc1: number[] }> {
  if (xs.length !== ys.length || xs.length < 2) return errorResult('Provide at least 2 matching (x, y) pairs.');
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let cxx = 0, cxy = 0, cyy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    cxx += dx * dx; cxy += dx * dy; cyy += dy * dy;
  }
  const cov: Matrix = [[cxx / (n - 1), cxy / (n - 1)], [cxy / (n - 1), cyy / (n - 1)]];
  const eig = eigenSolver(cov);
  const tr = cov[0][0] + cov[1][1];
  const det = cov[0][0] * cov[1][1] - cov[0][1] * cov[1][0];
  const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
  const l1 = Math.max(0, (tr + disc) / 2);
  const l2 = Math.max(0, (tr - disc) / 2);
  const sum = l1 + l2 || 1;
  const v1 = eig.data?.dominantVector ?? [1, 0];
  return {
    status: 'ok',
    summary: `PC1 explains ${formatNumber((l1 / sum) * 100, 2)}% of variance`,
    resultLatex: `\\lambda_1 = ${formatNumber(l1, 4)}\\ (${formatNumber((l1 / sum) * 100, 1)}\\%),\\quad \\lambda_2 = ${formatNumber(l2, 4)}`,
    data: { eigenvalues: [l1, l2], varianceRatio: [l1 / sum, l2 / sum], pc1: v1 },
    steps: [
      { title: 'Covariance Matrix', matrix: cov },
      { title: 'Principal Component 1', description: `v₁ = [${formatNumber(v1[0], 4)}, ${formatNumber(v1[1], 4)}]` },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'scatter',
      title: '2D Data & Principal Component Axis',
      payload: {
        points: xs.map((x, i) => ({ x, y: ys[i] })),
        meanX: mx,
        meanY: my,
        line: Math.abs(v1[0]) > EPS ? { slope: v1[1] / v1[0], intercept: my - (v1[1] / v1[0]) * mx } : undefined,
      },
    },
  };
}

export function lossFunctions(actual: number[], predicted: number[]): SolverResult<{ mse: number; rmse: number; mae: number }> {
  if (actual.length !== predicted.length || actual.length === 0) return errorResult('Actual and predicted arrays must have equal non-zero length.');
  const n = actual.length;
  const mse = actual.reduce((a, y, i) => a + (y - predicted[i]) ** 2, 0) / n;
  const mae = actual.reduce((a, y, i) => a + Math.abs(y - predicted[i]), 0) / n;
  const rmse = Math.sqrt(mse);
  return {
    status: 'ok',
    summary: `MSE = ${formatNumber(mse, 5)}, RMSE = ${formatNumber(rmse, 5)}, MAE = ${formatNumber(mae, 5)}`,
    resultLatex: `\\text{MSE} = ${formatNumber(mse, 5)},\\quad \\text{RMSE} = ${formatNumber(rmse, 5)},\\quad \\text{MAE} = ${formatNumber(mae, 5)}`,
    data: { mse, rmse, mae },
    steps: [],
    warnings: [],
    errors: [],
  };
}

/** Suppress unused imports warning cleanly */
export { matMul, toLatexMatrix };
