import { EPS, factorial, formatNumber, normalizeZero } from '../core/numeric';
import { errorResult, type SolverResult, type SolverStep } from '../core/types';
import { compileExpression } from '../expression-parser';
import { matVecMul, type Matrix, type Vector } from './linalg';

/* ==================== ROOT FINDING ==================== */

export function bisectionMethod(
  expr: string,
  a: number,
  b: number,
  tol = 1e-6,
  maxIter = 60
): SolverResult<{ root: number; iterations: number; history: { iter: number; a: number; b: number; c: number; fc: number; err: number }[] }> {
  try {
    const f = compileExpression(expr, ['x']);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) return errorResult('Require finite interval with a < b.');
    let fa = f.evaluate({ x: a });
    let fb = f.evaluate({ x: b });
    if (!Number.isFinite(fa) || !Number.isFinite(fb)) return errorResult('Function is undefined at interval endpoints.');
    if (Math.abs(fa) < EPS) return { status: 'ok', summary: `Exact root at a = ${formatNumber(a)}`, primaryValue: a, resultLatex: `x = ${formatNumber(a)}`, data: { root: a, iterations: 0, history: [] }, steps: [], warnings: [], errors: [] };
    if (Math.abs(fb) < EPS) return { status: 'ok', summary: `Exact root at b = ${formatNumber(b)}`, primaryValue: b, resultLatex: `x = ${formatNumber(b)}`, data: { root: b, iterations: 0, history: [] }, steps: [], warnings: [], errors: [] };
    if (fa * fb > 0) return errorResult(`No sign change on [${a}, ${b}]: f(a) = ${formatNumber(fa, 4)}, f(b) = ${formatNumber(fb, 4)}.`);

    let lo = a;
    let hi = b;
    let c = lo;
    let fc = fa;
    let prevC = c;
    const history: { iter: number; a: number; b: number; c: number; fc: number; err: number }[] = [];
    let converged = false;

    for (let k = 1; k <= maxIter; k++) {
      prevC = c;
      c = (lo + hi) / 2;
      fc = f.evaluate({ x: c });
      if (!Number.isFinite(fc)) return errorResult(`Function became undefined at x = ${formatNumber(c)}.`);
      const err = k === 1 ? (hi - lo) / 2 : Math.abs(c - prevC);
      history.push({ iter: k, a: lo, b: hi, c, fc, err });
      if (Math.abs(fc) < tol || (hi - lo) / 2 < tol) {
        converged = true;
        break;
      }
      if (fa * fc < 0) {
        hi = c;
        fb = fc;
      } else {
        lo = c;
        fa = fc;
      }
    }

    return {
      status: converged ? 'ok' : 'warning',
      summary: `Root ≈ ${formatNumber(c, 8)} in ${history.length} iterations (f(x) = ${fc.toExponential(2)}).`,
      primaryValue: c,
      resultLatex: `x \\approx ${formatNumber(c, 8)}`,
      formulaLatex: 'c = \\frac{a + b}{2}',
      assumptions: [`Continuous f(x) on [${a}, ${b}]`, 'f(a)·f(b) < 0'],
      data: { root: c, iterations: history.length, history },
      steps: [
        {
          title: 'Bisection Iteration Table',
          table: {
            headers: ['k', 'a', 'b', 'c', 'f(c)', 'Half-width / Δ'],
            rows: history.map((h) => [h.iter, formatNumber(h.a, 5), formatNumber(h.b, 5), formatNumber(h.c, 6), h.fc.toExponential(2), h.err.toExponential(2)]),
          },
        },
      ],
      warnings: converged ? [] : ['Reached maximum iterations before meeting tolerance.'],
      errors: [],
      convergence: { converged, iterations: history.length, tolerance: tol },
      errorEstimate: { residual: Math.abs(fc) },
      plot: {
        type: 'convergence',
        title: 'Bisection Convergence (|f(c)|)',
        payload: { points: history.map((h) => ({ x: h.iter, y: h.c, err: Math.abs(h.fc) })), expr, xMin: a - (b - a) * 0.2, xMax: b + (b - a) * 0.2, root: c },
      },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

export function newtonRaphsonMethod(
  expr: string,
  x0: number,
  tol = 1e-8,
  maxIter = 40
): SolverResult<{ root: number; iterations: number; history: { iter: number; x: number; fx: number; dfx: number; err: number }[] }> {
  try {
    const f = compileExpression(expr, ['x']);
    if (!Number.isFinite(x0)) return errorResult('Initial guess x₀ must be finite.');
    let x = x0;
    const history: { iter: number; x: number; fx: number; dfx: number; err: number }[] = [];
    let converged = false;
    let fx = f.evaluate({ x });

    for (let k = 1; k <= maxIter; k++) {
      fx = f.evaluate({ x });
      // Central finite difference for robust derivative evaluation
      const h = Math.max(1e-7, Math.abs(x) * 1e-6);
      const dfx = (f.evaluate({ x: x + h }) - f.evaluate({ x: x - h })) / (2 * h);
      if (!Number.isFinite(fx) || !Number.isFinite(dfx)) return errorResult(`Undefined value or derivative at x = ${formatNumber(x)}.`);
      if (Math.abs(dfx) < 1e-14) return errorResult(`Derivative f'(x) ≈ 0 at x = ${formatNumber(x)}. Try a different initial guess.`);
      const xNew = x - fx / dfx;
      const err = Math.abs(xNew - x);
      history.push({ iter: k, x, fx, dfx, err });
      x = xNew;
      if (err < tol || Math.abs(fx) < tol) {
        converged = true;
        break;
      }
      if (!Number.isFinite(x) || Math.abs(x) > 1e12) {
        return errorResult('Iteration diverged. Choose a closer initial guess.');
      }
    }
    const finalFx = f.evaluate({ x });
    return {
      status: converged ? 'ok' : 'warning',
      summary: `Root ≈ ${formatNumber(x, 8)} in ${history.length} iterations.`,
      primaryValue: x,
      resultLatex: `x \\approx ${formatNumber(x, 8)}`,
      formulaLatex: 'x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}',
      data: { root: x, iterations: history.length, history },
      steps: [
        {
          title: 'Newton-Raphson Iteration Table',
          table: {
            headers: ['k', 'x_k', 'f(x_k)', "f'(x_k)", '|Δx|'],
            rows: history.map((h) => [h.iter, formatNumber(h.x, 7), h.fx.toExponential(2), formatNumber(h.dfx, 5), h.err.toExponential(2)]),
          },
        },
      ],
      warnings: converged ? [] : ['Did not converge within maximum iterations.'],
      errors: [],
      convergence: { converged, iterations: history.length, tolerance: tol },
      errorEstimate: { residual: Math.abs(finalFx) },
      plot: {
        type: 'convergence',
        title: 'Newton-Raphson Root Convergence',
        payload: { points: history.map((h) => ({ x: h.iter, y: h.x, err: h.err })), expr, root: x },
      },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

export function secantMethod(expr: string, x0: number, x1: number, tol = 1e-8, maxIter = 50): SolverResult<{ root: number; history: { iter: number; x: number; fx: number; err: number }[] }> {
  try {
    const f = compileExpression(expr, ['x']);
    let a = x0;
    let b = x1;
    let fa = f.evaluate({ x: a });
    let fb = f.evaluate({ x: b });
    const history: { iter: number; x: number; fx: number; err: number }[] = [];
    let converged = false;

    for (let k = 1; k <= maxIter; k++) {
      if (Math.abs(fb - fa) < 1e-14) return errorResult('Division by near-zero slope (f(x₁) ≈ f(x₀)).');
      const c = b - (fb * (b - a)) / (fb - fa);
      const fc = f.evaluate({ x: c });
      const err = Math.abs(c - b);
      history.push({ iter: k, x: c, fx: fc, err });
      a = b; fa = fb;
      b = c; fb = fc;
      if (err < tol || Math.abs(fc) < tol) {
        converged = true;
        break;
      }
      if (!Number.isFinite(c) || Math.abs(c) > 1e12) return errorResult('Secant method diverged.');
    }
    return {
      status: converged ? 'ok' : 'warning',
      summary: `Root ≈ ${formatNumber(b, 8)} in ${history.length} iterations.`,
      primaryValue: b,
      resultLatex: `x \\approx ${formatNumber(b, 8)}`,
      formulaLatex: 'x_{n+1} = x_n - f(x_n)\\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}',
      data: { root: b, history },
      steps: [
        {
          title: 'Secant Iterations',
          table: { headers: ['k', 'x_k', 'f(x_k)', '|Δx|'], rows: history.map((h) => [h.iter, formatNumber(h.x, 7), h.fx.toExponential(2), h.err.toExponential(2)]) },
        },
      ],
      warnings: converged ? [] : ['Maximum iterations reached.'],
      errors: [],
      convergence: { converged, iterations: history.length, tolerance: tol },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

export function regulaFalsiMethod(expr: string, a: number, b: number, tol = 1e-6, maxIter = 60): SolverResult<{ root: number; history: { iter: number; a: number; b: number; c: number; fc: number; err: number }[] }> {
  try {
    const f = compileExpression(expr, ['x']);
    let lo = a;
    let hi = b;
    let fa = f.evaluate({ x: lo });
    let fb = f.evaluate({ x: hi });
    if (fa * fb > 0) return errorResult('Requires opposite signs at endpoints: f(a)·f(b) < 0.');
    const history: { iter: number; a: number; b: number; c: number; fc: number; err: number }[] = [];
    let c = lo;
    let prevC = lo;
    let converged = false;

    for (let k = 1; k <= maxIter; k++) {
      prevC = c;
      c = (lo * fb - hi * fa) / (fb - fa);
      const fc = f.evaluate({ x: c });
      const err = k === 1 ? Math.abs(hi - lo) : Math.abs(c - prevC);
      history.push({ iter: k, a: lo, b: hi, c, fc, err });
      if (Math.abs(fc) < tol || err < tol) {
        converged = true;
        break;
      }
      if (fa * fc < 0) { hi = c; fb = fc; } else { lo = c; fa = fc; }
    }
    return {
      status: converged ? 'ok' : 'warning',
      summary: `Root ≈ ${formatNumber(c, 8)} in ${history.length} iterations.`,
      primaryValue: c,
      resultLatex: `x \\approx ${formatNumber(c, 8)}`,
      formulaLatex: 'c = \\frac{a f(b) - b f(a)}{f(b) - f(a)}',
      data: { root: c, history },
      steps: [{ title: 'Regula Falsi Table', table: { headers: ['k', 'a', 'b', 'c', 'f(c)', '|Δc|'], rows: history.map((h) => [h.iter, formatNumber(h.a, 5), formatNumber(h.b, 5), formatNumber(h.c, 6), h.fc.toExponential(2), h.err.toExponential(2)]) } }],
      warnings: converged ? [] : ['Did not meet tolerance within max iterations.'],
      errors: [],
      convergence: { converged, iterations: history.length, tolerance: tol },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

export function fixedPointMethod(gExpr: string, x0: number, tol = 1e-7, maxIter = 50): SolverResult<{ root: number; history: { iter: number; x: number; gx: number; err: number }[] }> {
  try {
    const g = compileExpression(gExpr, ['x']);
    let x = x0;
    const history: { iter: number; x: number; gx: number; err: number }[] = [];
    let converged = false;
    for (let k = 1; k <= maxIter; k++) {
      const gx = g.evaluate({ x });
      if (!Number.isFinite(gx) || Math.abs(gx) > 1e12) return errorResult('Iteration diverged. Ensure |g\'(x)| < 1 near the fixed point.');
      const err = Math.abs(gx - x);
      history.push({ iter: k, x, gx, err });
      x = gx;
      if (err < tol) {
        converged = true;
        break;
      }
    }
    return {
      status: converged ? 'ok' : 'warning',
      summary: converged ? `Fixed point ≈ ${formatNumber(x, 8)} in ${history.length} iterations.` : `Stopped at ${maxIter} iterations (x ≈ ${formatNumber(x, 6)}).`,
      primaryValue: x,
      resultLatex: `x \\approx ${formatNumber(x, 8)}`,
      formulaLatex: 'x_{n+1} = g(x_n)',
      data: { root: x, history },
      steps: [{ title: 'Fixed-Point Iterations', table: { headers: ['k', 'x_k', 'g(x_k)', '|Δx|'], rows: history.map((h) => [h.iter, formatNumber(h.x, 7), formatNumber(h.gx, 7), h.err.toExponential(2)]) } }],
      warnings: converged ? [] : ['Did not converge — check condition |g\'(x)| < 1.'],
      errors: [],
      convergence: { converged, iterations: history.length, tolerance: tol },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/* ==================== INTERPOLATION (FIXED) ==================== */

function checkDuplicateX(xs: number[]): string | null {
  for (let i = 0; i < xs.length; i++) {
    for (let j = i + 1; j < xs.length; j++) {
      if (Math.abs(xs[i] - xs[j]) < EPS) {
        return `Duplicate x-value detected (${xs[i]}). All x-values must be distinct.`;
      }
    }
  }
  return null;
}

export function lagrangeInterpolation(xs: number[], ys: number[], targetX: number): SolverResult<{ value: number; basisValues: number[] }> {
  if (xs.length !== ys.length) return errorResult('Number of x-values must match number of y-values.');
  if (xs.length < 2) return errorResult('At least 2 data points are required.');
  if (!Number.isFinite(targetX)) return errorResult('Enter a valid target x-value.');
  const dupErr = checkDuplicateX(xs);
  if (dupErr) return errorResult(dupErr);

  let total = 0;
  const basisValues: number[] = [];
  const rows: (string | number)[][] = [];

  for (let i = 0; i < xs.length; i++) {
    let L = 1;
    let numParts: string[] = [];
    let denParts: string[] = [];
    for (let j = 0; j < xs.length; j++) {
      if (i !== j) {
        L *= (targetX - xs[j]) / (xs[i] - xs[j]);
        numParts.push(`(${formatNumber(targetX - xs[j], 4)})`);
        denParts.push(`(${formatNumber(xs[i] - xs[j], 4)})`);
      }
    }
    const contrib = ys[i] * L;
    basisValues.push(L);
    total += contrib;
    rows.push([`L${i}(${formatNumber(targetX)})`, formatNumber(L, 6), formatNumber(ys[i], 4), formatNumber(contrib, 6)]);
  }

  return {
    status: 'ok',
    summary: `P(${formatNumber(targetX)}) = ${formatNumber(total, 6)}`,
    primaryValue: total,
    resultLatex: `P(${formatNumber(targetX)}) = ${formatNumber(total, 6)}`,
    formulaLatex: 'P(x) = \\sum_{i=0}^{n} y_i \\prod_{j \\ne i} \\frac{x - x_j}{x_i - x_j}',
    data: { value: total, basisValues },
    steps: [
      {
        title: 'Lagrange Basis Polynomial Contributions',
        table: { headers: ['Basis', 'Lᵢ(x)', 'yᵢ', 'yᵢ · Lᵢ(x)'], rows },
      },
    ],
    warnings:
      targetX < Math.min(...xs) || targetX > Math.max(...xs)
        ? ['Target x is outside the data range (extrapolation may be inaccurate).']
        : [],
    errors: [],
    plot: {
      type: 'scatter',
      title: 'Lagrange Polynomial & Data Points',
      payload: {
        points: xs.map((x, i) => ({ x, y: ys[i] })),
        highlight: { x: targetX, y: total },
        curveXs: xs,
        curveYs: ys,
        curveType: 'lagrange',
      },
    },
  };
}

export function newtonDividedDifference(xs: number[], ys: number[], targetX: number): SolverResult<{ value: number; table: number[][] }> {
  if (xs.length !== ys.length) return errorResult('Number of x-values must match y-values.');
  if (xs.length < 2) return errorResult('At least 2 data points are required.');
  if (!Number.isFinite(targetX)) return errorResult('Enter a valid target x-value.');
  const dupErr = checkDuplicateX(xs);
  if (dupErr) return errorResult(dupErr);

  const n = xs.length;
  const dd: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dd[i][0] = ys[i];
  for (let j = 1; j < n; j++) {
    for (let i = 0; i < n - j; i++) {
      dd[i][j] = (dd[i + 1][j - 1] - dd[i][j - 1]) / (xs[i + j] - xs[i]);
    }
  }

  let result = dd[0][0];
  let prod = 1;
  const terms: string[] = [formatNumber(dd[0][0], 5)];
  for (let j = 1; j < n; j++) {
    prod *= targetX - xs[j - 1];
    result += dd[0][j] * prod;
    terms.push(`${formatNumber(dd[0][j], 5)}·${formatNumber(prod, 4)}`);
  }

  const headers = ['xᵢ', 'f[xᵢ]', ...Array.from({ length: n - 1 }, (_, j) => `Δ^${j + 1} DD`)];
  const rows = xs.map((x, i) => [
    formatNumber(x, 4),
    ...Array.from({ length: n }, (_, j) => (j < n - i ? formatNumber(dd[i][j], 5) : '—')),
  ]);

  return {
    status: 'ok',
    summary: `f(${formatNumber(targetX)}) = ${formatNumber(result, 6)}`,
    primaryValue: result,
    resultLatex: `P(${formatNumber(targetX)}) = ${formatNumber(result, 6)}`,
    formulaLatex: 'P(x) = f[x_0] + \\sum_{k=1}^{n} f[x_0,\\dots,x_k]\\prod_{j=0}^{k-1}(x - x_j)',
    data: { value: result, table: dd },
    steps: [
      { title: 'Divided Difference Table', table: { headers, rows } },
      { title: 'Evaluate Polynomial', latex: `P(${formatNumber(targetX)}) = ${terms.join(' + ')} = ${formatNumber(result, 6)}` },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'scatter',
      title: 'Divided Difference Interpolation',
      payload: { points: xs.map((x, i) => ({ x, y: ys[i] })), highlight: { x: targetX, y: result }, curveXs: xs, curveYs: ys, curveType: 'lagrange' },
    },
  };
}

export function newtonEqualSpacing(
  xs: number[],
  ys: number[],
  targetX: number,
  direction: 'forward' | 'backward'
): SolverResult<{ value: number; u: number; h: number }> {
  if (xs.length !== ys.length) return errorResult('Number of x-values must match y-values.');
  if (xs.length < 2) return errorResult('At least 2 data points are required.');
  if (!Number.isFinite(targetX)) return errorResult('Enter a valid target x-value.');
  const dupErr = checkDuplicateX(xs);
  if (dupErr) return errorResult(dupErr);

  const n = xs.length;
  const h = xs[1] - xs[0];
  if (Math.abs(h) < EPS) return errorResult('Spacing h must be non-zero.');
  for (let i = 2; i < n; i++) {
    if (Math.abs(xs[i] - xs[i - 1] - h) > 1e-6 * Math.max(1, Math.abs(h))) {
      return errorResult('Newton Forward/Backward interpolation requires equally spaced x-values. Use Newton Divided Difference or Lagrange instead.');
    }
  }

  const diff: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) diff[i][0] = ys[i];
  for (let j = 1; j < n; j++) {
    for (let i = 0; i < n - j; i++) diff[i][j] = diff[i + 1][j - 1] - diff[i][j - 1];
  }

  let u: number;
  let result = 0;
  if (direction === 'forward') {
    u = (targetX - xs[0]) / h;
    for (let k = 0; k < n; k++) {
      let p = 1;
      for (let j = 0; j < k; j++) p *= u - j;
      result += (p * diff[0][k]) / factorial(k);
    }
  } else {
    u = (targetX - xs[n - 1]) / h;
    for (let k = 0; k < n; k++) {
      let p = 1;
      for (let j = 0; j < k; j++) p *= u + j;
      result += (p * diff[n - 1 - k][k]) / factorial(k);
    }
  }

  const headers = ['xᵢ', 'yᵢ', ...Array.from({ length: n - 1 }, (_, j) => (direction === 'forward' ? `Δ^${j + 1}y` : `∇^${j + 1}y`))];
  const rows = xs.map((x, i) => [
    formatNumber(x, 4),
    ...Array.from({ length: n }, (_, j) => (j < n - i ? formatNumber(diff[i][j], 5) : '—')),
  ]);

  return {
    status: 'ok',
    summary: `${direction === 'forward' ? 'Forward' : 'Backward'}: y(${formatNumber(targetX)}) = ${formatNumber(result, 6)}`,
    primaryValue: result,
    resultLatex: `y(${formatNumber(targetX)}) = ${formatNumber(result, 6)},\\quad h = ${formatNumber(h, 4)},\\ u = ${formatNumber(u, 4)}`,
    formulaLatex:
      direction === 'forward'
        ? 'y(x) = y_0 + u\\Delta y_0 + \\frac{u(u-1)}{2!}\\Delta^2 y_0 + \\dots'
        : 'y(x) = y_n + u\\nabla y_n + \\frac{u(u+1)}{2!}\\nabla^2 y_n + \\dots',
    data: { value: result, u, h },
    steps: [{ title: `${direction === 'forward' ? 'Forward' : 'Backward'} Difference Table`, table: { headers, rows } }],
    warnings: [],
    errors: [],
  };
}

/** Natural Cubic Spline Interpolation */
export function cubicSpline(xs: number[], ys: number[], targetX: number): SolverResult<{ value: number }> {
  if (xs.length !== ys.length || xs.length < 3) return errorResult('At least 3 matching (x, y) points are required.');
  const pairs = xs.map((x, i) => ({ x, y: ys[i] })).sort((a, b) => a.x - b.x);
  const sx = pairs.map((p) => p.x);
  const sy = pairs.map((p) => p.y);
  const dup = checkDuplicateX(sx);
  if (dup) return errorResult(dup);

  const n = sx.length - 1;
  const h = Array.from({ length: n }, (_, i) => sx[i + 1] - sx[i]);
  const alpha = new Array(n).fill(0);
  for (let i = 1; i < n; i++) {
    alpha[i] = (3 / h[i]) * (sy[i + 1] - sy[i]) - (3 / h[i - 1]) * (sy[i] - sy[i - 1]);
  }
  const l = new Array(n + 1).fill(1);
  const mu = new Array(n + 1).fill(0);
  const z = new Array(n + 1).fill(0);
  for (let i = 1; i < n; i++) {
    l[i] = 2 * (sx[i + 1] - sx[i - 1]) - h[i - 1] * mu[i - 1];
    mu[i] = h[i] / l[i];
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
  }
  const c = new Array(n + 1).fill(0);
  const b = new Array(n).fill(0);
  const d = new Array(n).fill(0);
  for (let j = n - 1; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1];
    b[j] = (sy[j + 1] - sy[j]) / h[j] - (h[j] * (c[j + 1] + 2 * c[j])) / 3;
    d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
  }
  let idx = n - 1;
  for (let i = 0; i < n; i++) {
    if (targetX <= sx[i + 1]) {
      idx = i;
      break;
    }
  }
  const dx = targetX - sx[idx];
  const val = sy[idx] + b[idx] * dx + c[idx] * dx * dx + d[idx] * dx * dx * dx;
  return {
    status: 'ok',
    summary: `S(${formatNumber(targetX)}) = ${formatNumber(val, 6)}`,
    primaryValue: val,
    resultLatex: `S(${formatNumber(targetX)}) = ${formatNumber(val, 6)}`,
    data: { value: val },
    steps: [
      {
        title: `Segment [${formatNumber(sx[idx])}, ${formatNumber(sx[idx + 1])}]`,
        latex: `S_${idx}(x) = ${formatNumber(sy[idx], 4)} + ${formatNumber(b[idx], 4)}(x - ${formatNumber(sx[idx])}) + ${formatNumber(c[idx], 4)}(x - ${formatNumber(sx[idx])})^2 + ${formatNumber(d[idx], 4)}(x - ${formatNumber(sx[idx])})^3`,
      },
    ],
    warnings: targetX < sx[0] || targetX > sx[n] ? ['Target x is outside the spline range.'] : [],
    errors: [],
  };
}

/* ==================== NUMERICAL INTEGRATION (SAFE PARSER + FORMULA/TABLE) ==================== */

export function numericalIntegration(
  rule: 'trapezoidal' | 'simpson13' | 'simpson38',
  opts: { expr?: string; a?: number; b?: number; n?: number; xs?: number[]; ys?: number[] }
): SolverResult<{ integral: number; h: number; table: { x: number; y: number; w: number }[] }> {
  let xs: number[] = [];
  let ys: number[] = [];
  let h = 0;
  let n = 0;
  let sourceLabel = '';

  if (opts.xs && opts.ys) {
    if (opts.xs.length !== opts.ys.length || opts.xs.length < 2) {
      return errorResult('Provide at least 2 matching (x, y) data points.');
    }
    xs = opts.xs;
    ys = opts.ys;
    n = xs.length - 1;
    h = xs[1] - xs[0];
    if (Math.abs(h) < EPS) return errorResult('x-values must have non-zero spacing.');
    for (let i = 2; i < xs.length; i++) {
      if (Math.abs(xs[i] - xs[i - 1] - h) > 1e-6 * Math.max(1, Math.abs(h))) {
        return errorResult('Tabulated integration requires equally spaced x-values.');
      }
    }
    sourceLabel = 'Tabulated data';
  } else {
    if (!opts.expr || !opts.expr.trim()) return errorResult('Please enter a function f(x).');
    if (opts.a === undefined || opts.b === undefined || opts.n === undefined) return errorResult('Enter a, b, and n.');
    const { a, b } = opts;
    n = Math.round(opts.n);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) return errorResult('Lower limit a must be less than upper limit b.');
    if (!Number.isInteger(n) || n <= 0 || n > 1000) return errorResult('Number of intervals n must be an integer between 1 and 1000.');
    let compiled;
    try {
      compiled = compileExpression(opts.expr, ['x']);
    } catch (e) {
      return errorResult((e as Error).message);
    }
    h = (b - a) / n;
    for (let i = 0; i <= n; i++) {
      const x = a + i * h;
      const y = compiled.evaluate({ x });
      if (!Number.isFinite(y)) return errorResult(`f(${formatNumber(x, 4)}) is undefined or non-finite.`);
      xs.push(x);
      ys.push(y);
    }
    sourceLabel = `f(x) = ${compiled.text}`;
  }

  if (rule === 'simpson13' && n % 2 !== 0) {
    return errorResult("Simpson's 1/3 Rule requires an even number of intervals (n % 2 = 0).");
  }
  if (rule === 'simpson38' && n % 3 !== 0) {
    return errorResult("Simpson's 3/8 Rule requires n to be a multiple of 3 (n % 3 = 0).");
  }

  let integral = 0;
  const table: { x: number; y: number; w: number }[] = [];
  for (let i = 0; i <= n; i++) {
    let w = 1;
    if (rule === 'trapezoidal') w = i === 0 || i === n ? 1 : 2;
    else if (rule === 'simpson13') w = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2;
    else w = i === 0 || i === n ? 1 : i % 3 === 0 ? 2 : 3;
    table.push({ x: xs[i], y: ys[i], w });
    integral += w * ys[i];
  }
  const factor = rule === 'trapezoidal' ? h / 2 : rule === 'simpson13' ? h / 3 : (3 * h) / 8;
  integral *= factor;

  const formulaLatex =
    rule === 'trapezoidal'
      ? 'I \\approx \\frac{h}{2}\\left[y_0 + 2\\sum_{i=1}^{n-1} y_i + y_n\\right]'
      : rule === 'simpson13'
      ? 'I \\approx \\frac{h}{3}\\left[y_0 + 4\\sum_{\\text{odd}} y_i + 2\\sum_{\\text{even}} y_i + y_n\\right]'
      : 'I \\approx \\frac{3h}{8}\\left[y_0 + 3\\sum_{3\\nmid i} y_i + 2\\sum_{3\\mid i} y_i + y_n\\right]';

  const displayRows = table.slice(0, 50).map((t, i) => [i, formatNumber(t.x, 5), formatNumber(t.y, 6), t.w, formatNumber(t.w * t.y, 6)]);
  return {
    status: 'approximate',
    summary: `Approximate integral ≈ ${formatNumber(integral, 8)} (h = ${formatNumber(h, 6)}, n = ${n})`,
    primaryValue: integral,
    resultLatex: `I \\approx ${formatNumber(integral, 8)}`,
    formulaLatex,
    assumptions: [sourceLabel, `Step size h = ${formatNumber(h, 6)}`],
    data: { integral, h, table },
    steps: [
      {
        title: `Nodes & Weights${table.length > 50 ? ' (first 50 shown)' : ''}`,
        table: { headers: ['i', 'xᵢ', 'yᵢ', 'Weight wᵢ', 'wᵢ · yᵢ'], rows: displayRows },
      },
    ],
    warnings: table.length > 50 ? [`Table truncated to first 50 of ${table.length} rows.`] : [],
    errors: [],
    plot: {
      type: 'function',
      title: `Numerical Integration Area (${rule === 'trapezoidal' ? 'Trapezoidal' : rule === 'simpson13' ? "Simpson's 1/3" : "Simpson's 3/8"})`,
      payload: { xs, ys, expr: opts.expr, shade: true },
    },
  };
}

/** Romberg Integration (Richardson extrapolation over Trapezoidal rule) */
export function rombergIntegration(expr: string, a: number, b: number, levels = 5): SolverResult<{ integral: number; tableau: number[][] }> {
  try {
    const f = compileExpression(expr, ['x']);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) return errorResult('Require a < b.');
    const m = Math.max(2, Math.min(8, Math.round(levels)));
    const R: number[][] = Array.from({ length: m }, () => new Array(m).fill(0));
    const h0 = b - a;
    R[0][0] = 0.5 * h0 * (f.evaluate({ x: a }) + f.evaluate({ x: b }));
    for (let i = 1; i < m; i++) {
      const n = 1 << (i - 1);
      const h = h0 / (1 << i);
      let sum = 0;
      for (let k = 1; k <= n; k++) sum += f.evaluate({ x: a + (2 * k - 1) * h });
      R[i][0] = 0.5 * R[i - 1][0] + h * sum;
      for (let j = 1; j <= i; j++) {
        const p = Math.pow(4, j);
        R[i][j] = R[i][j - 1] + (R[i][j - 1] - R[i - 1][j - 1]) / (p - 1);
      }
    }
    const integral = R[m - 1][m - 1];
    return {
      status: 'approximate',
      summary: `Romberg estimate ≈ ${formatNumber(integral, 10)}`,
      primaryValue: integral,
      resultLatex: `I \\approx ${formatNumber(integral, 10)}`,
      data: { integral, tableau: R },
      steps: [
        {
          title: 'Romberg Extrapolation Tableau',
          table: {
            headers: ['Level', ...Array.from({ length: m }, (_, j) => `R[i,${j}]`)],
            rows: R.map((row, i) => [i, ...row.map((v, j) => (j <= i ? formatNumber(v, 8) : '—'))]),
          },
        },
      ],
      warnings: [],
      errors: [],
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/** Numerical Differentiation */
export function numericalDiff(expr: string, x: number, h = 0.001): SolverResult<{ forward: number; backward: number; central: number }> {
  try {
    const f = compileExpression(expr, ['x']);
    if (!Number.isFinite(h) || h <= 0) return errorResult('Step size h must be positive.');
    const fx = f.evaluate({ x });
    const fph = f.evaluate({ x: x + h });
    const fmh = f.evaluate({ x: x - h });
    const forward = (fph - fx) / h;
    const backward = (fx - fmh) / h;
    const central = (fph - fmh) / (2 * h);
    return {
      status: 'approximate',
      summary: `Central f'(${formatNumber(x)}) ≈ ${formatNumber(central, 8)}`,
      primaryValue: central,
      resultLatex: `f'(${formatNumber(x)}) \\approx ${formatNumber(central, 8)}`,
      data: { forward, backward, central },
      steps: [
        {
          title: 'Finite Difference Comparison',
          table: {
            headers: ['Scheme', 'Formula', 'Approximation', 'Order'],
            rows: [
              ['Forward', '(f(x+h)-f(x))/h', formatNumber(forward, 8), 'O(h)'],
              ['Backward', '(f(x)-f(x-h))/h', formatNumber(backward, 8), 'O(h)'],
              ['Central', '(f(x+h)-f(x-h))/(2h)', formatNumber(central, 8), 'O(h²)'],
            ],
          },
        },
      ],
      warnings: [],
      errors: [],
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/* ==================== ITERATIVE LINEAR SOLVERS (FIXED) ==================== */

function isDiagonallyDominant(A: Matrix): boolean {
  for (let i = 0; i < A.length; i++) {
    let offSum = 0;
    for (let j = 0; j < A.length; j++) if (j !== i) offSum += Math.abs(A[i][j]);
    if (Math.abs(A[i][i]) <= offSum) return false;
  }
  return true;
}

function tryReorderDominant(A: Matrix, b: Vector): { A: Matrix; b: Vector; reordered: boolean } {
  const n = A.length;
  const used = new Array(n).fill(false);
  const newA: Matrix = [];
  const newB: Vector = [];
  for (let col = 0; col < n; col++) {
    let bestRow = -1;
    let bestRatio = -1;
    for (let r = 0; r < n; r++) {
      if (used[r]) continue;
      const off = A[r].reduce((acc, v, j) => (j === col ? acc : acc + Math.abs(v)), 0);
      const ratio = Math.abs(A[r][col]) / Math.max(EPS, off);
      if (Math.abs(A[r][col]) > EPS && ratio > bestRatio) {
        bestRatio = ratio;
        bestRow = r;
      }
    }
    if (bestRow === -1) return { A, b, reordered: false };
    used[bestRow] = true;
    newA.push([...A[bestRow]]);
    newB.push(b[bestRow]);
  }
  return { A: newA, b: newB, reordered: true };
}

export function iterativeLinearSolver(
  method: 'jacobi' | 'seidel' | 'sor',
  inputA: Matrix,
  inputB: Vector,
  opts: { tol?: number; maxIter?: number; omega?: number; autoReorder?: boolean } = {}
): SolverResult<{ solution: Vector; iterations: number; residual: number; history: { iter: number; values: number[]; error: number }[] }> {
  const n = inputA.length;
  if (n < 2 || n > 10 || inputA.some((r) => r.length !== n) || inputB.length !== n) {
    return errorResult('Provide a square matrix (2×2 to 10×10) and matching vector b.');
  }
  const tol = opts.tol ?? 1e-5;
  const maxIter = Math.min(500, Math.max(1, Math.round(opts.maxIter ?? 50)));
  const omega = method === 'sor' ? opts.omega ?? 1.25 : 1;
  if (!Number.isFinite(tol) || tol <= 0) return errorResult('Tolerance must be positive.');
  if (method === 'sor' && (omega <= 0 || omega >= 2)) return errorResult('Relaxation factor ω must be strictly between 0 and 2.');

  const warnings: string[] = [];
  let A = inputA.map((r) => [...r]);
  let b = [...inputB];

  if (!isDiagonallyDominant(A) && opts.autoReorder) {
    const attempt = tryReorderDominant(A, b);
    if (attempt.reordered) {
      A = attempt.A;
      b = attempt.b;
      warnings.push('Rows were automatically reordered to improve diagonal dominance.');
    }
  }

  for (let i = 0; i < n; i++) {
    if (Math.abs(A[i][i]) < EPS) {
      return errorResult(`Zero (or near-zero) diagonal pivot at A[${i + 1},${i + 1}]. Enable auto-reorder or swap equations.`);
    }
  }

  if (!isDiagonallyDominant(A)) {
    warnings.push('Matrix is NOT strictly diagonally dominant. Convergence is not guaranteed (though still possible).');
  }

  let x = new Array(n).fill(0);
  const history: { iter: number; values: number[]; error: number }[] = [];
  let converged = false;

  for (let k = 1; k <= maxIter; k++) {
    const xNext = [...x];
    let maxDiff = 0;
    for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let j = 0; j < n; j++) {
        if (j === i) continue;
        sum += A[i][j] * (method === 'jacobi' ? x[j] : xNext[j]);
      }
      const gsVal = (b[i] - sum) / A[i][i];
      xNext[i] = method === 'sor' ? (1 - omega) * x[i] + omega * gsVal : gsVal;
      if (!Number.isFinite(xNext[i]) || Math.abs(xNext[i]) > 1e12) {
        return {
          status: 'warning',
          summary: `Iteration diverged at iteration ${k}.`,
          steps: [
            {
              title: 'Iterations before divergence',
              table: {
                headers: ['Iter', ...Array.from({ length: n }, (_, i) => `x${i + 1}`), 'Max |Δx|'],
                rows: history.slice(-15).map((h) => [h.iter, ...h.values.map((v) => formatNumber(v, 5)), h.error.toExponential(2)]),
              },
            },
          ],
          warnings,
          errors: ['Method diverged. Try reordering rows for diagonal dominance or using Gauss-Jordan elimination.'],
          convergence: { converged: false, iterations: k, tolerance: tol, reason: 'Divergence' },
        };
      }
      maxDiff = Math.max(maxDiff, Math.abs(xNext[i] - x[i]));
    }
    x = xNext;
    history.push({ iter: k, values: [...x], error: maxDiff });
    if (maxDiff < tol) {
      converged = true;
      break;
    }
  }

  const Ax = matVecMul(A, x);
  let residual = 0;
  for (let i = 0; i < n; i++) residual = Math.max(residual, Math.abs(Ax[i] - b[i]));
  if (!converged) warnings.push(`Did not reach tolerance ${tol.toExponential(1)} within ${maxIter} iterations.`);

  const solLatex = x.map((v, i) => `x_${i + 1} = ${formatNumber(normalizeZero(v), 6)}`).join(',\\quad ');
  return {
    status: converged ? (warnings.length ? 'warning' : 'ok') : 'warning',
    summary: `${converged ? 'Converged' : 'Stopped'} after ${history.length} iterations (residual = ${residual.toExponential(2)}).`,
    resultLatex: solLatex,
    data: { solution: x, iterations: history.length, residual, history },
    steps: [
      {
        title: `Iteration History${history.length > 30 ? ' (last 30 shown)' : ''}`,
        table: {
          headers: ['k', ...Array.from({ length: n }, (_, i) => `x${i + 1}`), 'Max |Δx|'],
          rows: history.slice(-30).map((h) => [h.iter, ...h.values.map((v) => formatNumber(v, 6)), h.error.toExponential(2)]),
        },
      },
    ],
    warnings,
    errors: [],
    convergence: { converged, iterations: history.length, tolerance: tol },
    errorEstimate: { residual },
    verification: { label: 'max |A·x − b|', passed: residual < Math.max(1e-4, tol * 100), detail: residual.toExponential(3) },
    plot: {
      type: 'convergence',
      title: 'Iterative Convergence (Max |Δx|)',
      payload: { points: history.map((h) => ({ x: h.iter, y: h.values[0], err: h.error })) },
    },
  };
}
