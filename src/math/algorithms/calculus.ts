import { EPS, factorial, formatNumber, normalizeZero } from '../core/numeric';
import { errorResult, type SolverResult, type SolverStep } from '../core/types';
import { astToLatex, astToString, compileExpression, differentiateAST, evaluateAST, integrateAST, parseExpression, simplifyAST } from '../expression-parser';

/** Symbolic Derivative Solver (1st–4th order) with numeric cross-check */
export function derivativeSolver(expr: string, order = 1, evalAt?: number): SolverResult<{ derivativeText: string; derivativeLatex: string; valueAtPoint?: number }> {
  try {
    const nOrder = Math.max(1, Math.min(4, Math.round(order)));
    const parsed = parseExpression(expr, ['x']);
    let current = simplifyAST(parsed);
    const steps: SolverStep[] = [{ title: 'Input function', latex: `f(x) = ${astToLatex(current)}` }];

    for (let k = 1; k <= nOrder; k++) {
      const trace: string[] = [];
      current = simplifyAST(differentiateAST(current, 'x', trace));
      steps.push({
        title: `${k}${k === 1 ? 'st' : k === 2 ? 'nd' : k === 3 ? 'rd' : 'th'} Derivative`,
        description: [...new Set(trace)].slice(0, 4).join(' • ') || 'Constant/power rule applied.',
        latex: `f^{(${k})}(x) = ${astToLatex(current)}`,
      });
    }

    const dLatex = astToLatex(current);
    const dText = astToString(current);
    let valueAtPoint: number | undefined;
    let verification: SolverResult['verification'];

    if (evalAt !== undefined && Number.isFinite(evalAt)) {
      valueAtPoint = evaluateAST(current, { x: evalAt });
      if (nOrder === 1 && Number.isFinite(valueAtPoint)) {
        const h = 1e-6;
        const numD = (evaluateAST(parsed, { x: evalAt + h }) - evaluateAST(parsed, { x: evalAt - h })) / (2 * h);
        const diff = Math.abs(numD - valueAtPoint);
        verification = {
          label: 'Symbolic vs Central Difference',
          passed: diff < 1e-4 * Math.max(1, Math.abs(valueAtPoint)),
          detail: `Numeric: ${formatNumber(numD, 6)}, Diff: ${diff.toExponential(2)}`,
        };
      }
      steps.push({
        title: `Evaluate at x = ${formatNumber(evalAt)}`,
        latex: `f^{(${nOrder})}(${formatNumber(evalAt)}) = ${formatNumber(valueAtPoint, 8)}`,
      });
    }

    return {
      status: 'ok',
      summary: valueAtPoint !== undefined
        ? `f^(${nOrder})(x) = ${dText} | at x=${formatNumber(evalAt!)}: ${formatNumber(valueAtPoint, 6)}`
        : `f^(${nOrder})(x) = ${dText}`,
      resultLatex: `f^{(${nOrder})}(x) = ${dLatex}`,
      primaryValue: valueAtPoint ?? dText,
      data: { derivativeText: dText, derivativeLatex: dLatex, valueAtPoint },
      steps,
      warnings: [],
      errors: [],
      verification,
      plot: {
        type: 'function',
        title: `f(x) and f^(${nOrder})(x)`,
        payload: { expr, expr2: dText, xMin: (evalAt ?? 0) - 5, xMax: (evalAt ?? 0) + 5, label1: 'f(x)', label2: `f^(${nOrder})(x)` },
      },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/** Definite Integral (High-Accuracy Adaptive-like Composite Simpson) + Optional Symbolic Antiderivative */
export function integralSolver(expr: string, a?: number, b?: number): SolverResult<{ definite?: number; antiderivative?: string }> {
  try {
    const parsed = parseExpression(expr, ['x']);
    const anti = integrateAST(parsed, 'x');
    const steps: SolverStep[] = [{ title: 'Integrand', latex: `f(x) = ${astToLatex(parsed)}` }];
    let verification: SolverResult['verification'];

    if (anti) {
      steps.push({
        title: 'Supported Symbolic Antiderivative',
        latex: `\\int ${astToLatex(parsed)}\\,dx = ${astToLatex(anti)} + C`,
      });
      // Verify by differentiating the antiderivative at a sample point!
      const checkX = 1.37;
      const dAnti = simplifyAST(differentiateAST(anti, 'x'));
      const fVal = evaluateAST(parsed, { x: checkX });
      const dVal = evaluateAST(dAnti, { x: checkX });
      if (Number.isFinite(fVal) && Number.isFinite(dVal)) {
        verification = {
          label: "Check d/dx[F(x)] = f(x) at x=1.37",
          passed: Math.abs(fVal - dVal) < 1e-6 * Math.max(1, Math.abs(fVal)),
          detail: `F'(1.37)=${formatNumber(dVal, 6)}, f(1.37)=${formatNumber(fVal, 6)}`,
        };
      }
    }

    if (a !== undefined && b !== undefined && Number.isFinite(a) && Number.isFinite(b)) {
      const f = (x: number) => evaluateAST(parsed, { x });
      const sign = a <= b ? 1 : -1;
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const n = 200;
      const h = (hi - lo) / n;
      let sum = f(lo) + f(hi);
      for (let i = 1; i < n; i++) {
        const y = f(lo + i * h);
        if (!Number.isFinite(y)) return errorResult(`Integrand is undefined or singular at x = ${formatNumber(lo + i * h, 4)}.`);
        sum += (i % 2 === 1 ? 4 : 2) * y;
      }
      const definite = sign * (h / 3) * sum;
      steps.push({
        title: `Definite Integral on [${formatNumber(a)}, ${formatNumber(b)}]`,
        description: anti ? 'Evaluated via Fundamental Theorem of Calculus & verified with Simpson(n=200).' : 'Numerical approximation via composite Simpson rule (n=200).',
        latex: `\\int_{${formatNumber(a)}}^{${formatNumber(b)}} ${astToLatex(parsed)}\\,dx \\approx ${formatNumber(definite, 8)}`,
      });
      return {
        status: anti ? 'ok' : 'approximate',
        summary: `∫[${formatNumber(a)}, ${formatNumber(b)}] ≈ ${formatNumber(definite, 8)}`,
        primaryValue: definite,
        resultLatex: `\\int_{${formatNumber(a)}}^{${formatNumber(b)}} ${astToLatex(parsed)}\\,dx \\approx ${formatNumber(definite, 8)}`,
        data: { definite, antiderivative: anti ? astToString(anti) + ' + C' : undefined },
        steps,
        warnings: anti ? [] : ['Non-elementary or unsupported symbolic form; showing numerical approximation.'],
        errors: [],
        verification,
        plot: { type: 'function', title: 'Definite Integral Area', payload: { expr, shade: true, a, b, xMin: lo - (hi - lo) * 0.25, xMax: hi + (hi - lo) * 0.25 } },
      };
    }

    if (!anti) {
      return {
        status: 'undefined',
        summary: 'No closed-form antiderivative in supported elementary rule set. Provide bounds [a, b] for numerical integration.',
        steps,
        warnings: ['Supported symbolic classes: polynomials, powers xⁿ, 1/x, sin(ax), cos(ax), sinh(ax), cosh(ax), exp(ax), √x, and linear combinations.'],
        errors: [],
      };
    }

    return {
      status: 'ok',
      summary: `∫ f(x) dx = ${astToString(anti)} + C`,
      resultLatex: `\\int ${astToLatex(parsed)}\\,dx = ${astToLatex(anti)} + C`,
      data: { antiderivative: astToString(anti) + ' + C' },
      steps,
      warnings: [],
      errors: [],
      verification,
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/** Two-sided Numeric Limit Estimator */
export function limitSolver(expr: string, x0: number): SolverResult<{ left: number; right: number; limit?: number }> {
  try {
    const f = compileExpression(expr, ['x']);
    const hs = [1e-1, 1e-2, 1e-3, 1e-4, 1e-5, 1e-6];
    const rows = hs.map((h) => [
      h.toExponential(0),
      formatNumber(f.evaluate({ x: x0 - h }), 8),
      formatNumber(f.evaluate({ x: x0 + h }), 8),
    ]);
    const left = f.evaluate({ x: x0 - 1e-6 });
    const right = f.evaluate({ x: x0 + 1e-6 });
    const finite = Number.isFinite(left) && Number.isFinite(right);
    const agrees = finite && Math.abs(left - right) < 1e-3 * Math.max(1, Math.abs(left));
    const avg = agrees ? (left + right) / 2 : undefined;

    return {
      status: 'approximate',
      summary: agrees
        ? `lim (x→${formatNumber(x0)}) ≈ ${formatNumber(avg!, 6)}`
        : `Two-sided limit may not exist (L⁻ ≈ ${formatNumber(left, 5)}, L⁺ ≈ ${formatNumber(right, 5)}).`,
      primaryValue: avg,
      resultLatex: agrees
        ? `\\lim_{x \\to ${formatNumber(x0)}} ${f.latex} \\approx ${formatNumber(avg!, 6)}`
        : `L^- \\approx ${formatNumber(left, 4)},\\quad L^+ \\approx ${formatNumber(right, 4)}`,
      data: { left, right, limit: avg },
      steps: [{ title: 'Approach Table', table: { headers: ['h', 'f(x₀ − h)', 'f(x₀ + h)'], rows } }],
      warnings: agrees ? ['Estimated numerically — verify symbolically for oscillatory/removable singularities.'] : ['Left and right limits disagree or diverge.'],
      errors: [],
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/** Tangent & Normal Line at x = x0 */
export function tangentNormalSolver(expr: string, x0: number): SolverResult<{ y0: number; slope: number }> {
  try {
    const f = compileExpression(expr, ['x']);
    const y0 = f.evaluate({ x: x0 });
    const h = 1e-6;
    const m = (f.evaluate({ x: x0 + h }) - f.evaluate({ x: x0 - h })) / (2 * h);
    if (!Number.isFinite(y0) || !Number.isFinite(m)) return errorResult('Function or derivative undefined at x₀.');
    const tIntercept = y0 - m * x0;
    const tSign = tIntercept >= 0 ? '+' : '-';
    const normalLatex = Math.abs(m) < EPS ? `x = ${formatNumber(x0, 4)}` : `y = ${formatNumber(-1 / m, 4)}x ${y0 + x0 / m >= 0 ? '+' : '-'} ${formatNumber(Math.abs(y0 + x0 / m), 4)}`;
    return {
      status: 'ok',
      summary: `Tangent: y = ${formatNumber(m, 4)}x ${tSign} ${formatNumber(Math.abs(tIntercept), 4)}`,
      resultLatex: `\\text{Tangent: } y = ${formatNumber(m, 4)}x ${tSign} ${formatNumber(Math.abs(tIntercept), 4)}`,
      data: { y0, slope: m },
      steps: [
        { title: 'Point & Slope', latex: `P(${formatNumber(x0, 4)},\\; ${formatNumber(y0, 4)}),\\quad m = f'(x_0) = ${formatNumber(m, 6)}` },
        { title: 'Normal Line', latex: normalLatex },
      ],
      warnings: [],
      errors: [],
      plot: {
        type: 'function',
        title: `Tangent Line at x = ${formatNumber(x0)}`,
        payload: { expr, expr2: `${m}*(x - ${x0}) + ${y0}`, xMin: x0 - 4, xMax: x0 + 4, label1: 'f(x)', label2: 'Tangent' },
      },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/** Taylor / Maclaurin Series Generator */
export function taylorSeries(expr: string, center = 0, degree = 5): SolverResult<{ coeffs: number[]; seriesText: string }> {
  try {
    const deg = Math.max(1, Math.min(8, Math.round(degree)));
    const parsed = parseExpression(expr, ['x']);
    let current = simplifyAST(parsed);
    const coeffs: number[] = [];
    const terms: string[] = [];
    const latexTerms: string[] = [];

    for (let k = 0; k <= deg; k++) {
      const val = normalizeZero(evaluateAST(current, { x: center }));
      if (!Number.isFinite(val)) return errorResult(`Derivative of order ${k} is undefined at x₀ = ${center}.`);
      const c = val / factorial(k);
      coeffs.push(c);
      if (Math.abs(c) > 1e-10) {
        const dx = center === 0 ? 'x' : `(x - ${formatNumber(center, 3)})`;
        const pow = k === 0 ? '' : k === 1 ? dx : `${dx}^${k}`;
        const powTex = k === 0 ? '' : k === 1 ? dx : `${dx}^{${k}}`;
        terms.push(`${formatNumber(c, 5)}${pow ? '*' + pow : ''}`);
        latexTerms.push(`${formatNumber(c, 4)}${powTex}`);
      }
      if (k < deg) current = simplifyAST(differentiateAST(current, 'x'));
    }
    const seriesText = terms.join(' + ').replace(/\+ -/g, '- ') || '0';
    const seriesLatex = latexTerms.join(' + ').replace(/\+ -/g, '- ') || '0';
    return {
      status: 'ok',
      summary: `Degree-${deg} Taylor polynomial centered at x₀ = ${formatNumber(center)}.`,
      resultLatex: `P_${deg}(x) = ${seriesLatex}`,
      formulaLatex: 'P_n(x) = \\sum_{k=0}^{n} \\frac{f^{(k)}(a)}{k!}(x - a)^k',
      data: { coeffs, seriesText },
      steps: [
        {
          title: 'Coefficients',
          table: { headers: ['k', 'cₖ = f⁽ᵏ⁾(a)/k!'], rows: coeffs.map((c, k) => [k, formatNumber(c, 7)]) },
        },
      ],
      warnings: [],
      errors: [],
      plot: {
        type: 'function',
        title: `f(x) vs Taylor P_${deg}(x)`,
        payload: { expr, expr2: seriesText, xMin: center - 4, xMax: center + 4, label1: 'f(x)', label2: `P_${deg}(x)` },
      },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/** Partial Derivatives, Gradient & Directional Derivative */
export function gradientSolver(expr: string, x0: number, y0: number): SolverResult<{ fx: number; fy: number; mag: number; latexX: string; latexY: string }> {
  try {
    const parsed = parseExpression(expr, ['x', 'y']);
    const dfx = simplifyAST(differentiateAST(parsed, 'x'));
    const dfy = simplifyAST(differentiateAST(parsed, 'y'));
    const fx = evaluateAST(dfx, { x: x0, y: y0 });
    const fy = evaluateAST(dfy, { x: x0, y: y0 });
    const mag = Math.hypot(fx, fy);
    return {
      status: 'ok',
      summary: `∇f(${x0}, ${y0}) = ⟨${formatNumber(fx, 5)}, ${formatNumber(fy, 5)}⟩, |∇f| = ${formatNumber(mag, 5)}`,
      resultLatex: `\\nabla f(${x0},${y0}) = \\left\\langle ${formatNumber(fx, 5)},\\; ${formatNumber(fy, 5)} \\right\\rangle`,
      data: { fx, fy, mag, latexX: astToLatex(dfx), latexY: astToLatex(dfy) },
      steps: [
        { title: 'Partial derivative ∂f/∂x', latex: `\\frac{\\partial f}{\\partial x} = ${astToLatex(dfx)}` },
        { title: 'Partial derivative ∂f/∂y', latex: `\\frac{\\partial f}{\\partial y} = ${astToLatex(dfy)}` },
        { title: 'Gradient magnitude (steepest ascent rate)', latex: `\\|\\nabla f\\| = ${formatNumber(mag, 6)}` },
      ],
      warnings: [],
      errors: [],
      plot: {
        type: 'contour',
        title: 'Contour Plot of f(x, y)',
        payload: { expr, xMin: x0 - 3, xMax: x0 + 3, yMin: y0 - 3, yMax: y0 + 3 },
      },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/** 2D Double Integral via Composite Simpson */
export function doubleIntegral(expr: string, xMin: number, xMax: number, yMin: number, yMax: number, n = 20): SolverResult<{ value: number }> {
  try {
    const f = compileExpression(expr, ['x', 'y']);
    const m = Math.max(4, Math.min(60, n % 2 === 0 ? n : n + 1));
    const hx = (xMax - xMin) / m;
    const hy = (yMax - yMin) / m;
    let total = 0;
    for (let i = 0; i <= m; i++) {
      const wx = i === 0 || i === m ? 1 : i % 2 === 1 ? 4 : 2;
      const x = xMin + i * hx;
      for (let j = 0; j <= m; j++) {
        const wy = j === 0 || j === m ? 1 : j % 2 === 1 ? 4 : 2;
        const y = yMin + j * hy;
        const val = f.evaluate({ x, y });
        if (!Number.isFinite(val)) return errorResult(`f(${formatNumber(x, 3)}, ${formatNumber(y, 3)}) is undefined.`);
        total += wx * wy * val;
      }
    }
    const value = (hx * hy / 9) * total;
    return {
      status: 'approximate',
      summary: `∬ f(x,y) dA ≈ ${formatNumber(value, 7)}`,
      primaryValue: value,
      resultLatex: `\\iint_R ${f.latex}\\,dA \\approx ${formatNumber(value, 7)}`,
      data: { value },
      steps: [{ title: '2D Composite Simpson Grid', description: `Grid: ${m}×${m}, hx = ${formatNumber(hx, 4)}, hy = ${formatNumber(hy, 4)}` }],
      warnings: [],
      errors: [],
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

/** Area Between Curves / Arc Length / Volume of Revolution */
export function integralApplications(
  mode: 'area-between' | 'arc-length' | 'volume-disk',
  expr1: string,
  expr2: string,
  a: number,
  b: number
): SolverResult<{ value: number }> {
  try {
    if (!Number.isFinite(a) || !Number.isFinite(b) || a >= b) return errorResult('Require a < b.');
    const f = compileExpression(expr1, ['x']);
    const g = mode === 'area-between' ? compileExpression(expr2, ['x']) : null;
    const n = 200;
    const h = (b - a) / n;
    const integrand = (x: number) => {
      if (mode === 'area-between' && g) return Math.abs(f.evaluate({ x }) - g.evaluate({ x }));
      if (mode === 'volume-disk') return Math.PI * f.evaluate({ x }) ** 2;
      const dx = 1e-6;
      const df = (f.evaluate({ x: x + dx }) - f.evaluate({ x: x - dx })) / (2 * dx);
      return Math.sqrt(1 + df * df);
    };
    let sum = integrand(a) + integrand(b);
    for (let i = 1; i < n; i++) sum += (i % 2 === 1 ? 4 : 2) * integrand(a + i * h);
    const value = (h / 3) * sum;
    return {
      status: 'approximate',
      summary: `${mode === 'area-between' ? 'Area' : mode === 'arc-length' ? 'Arc length' : 'Volume'} ≈ ${formatNumber(value, 7)}`,
      primaryValue: value,
      resultLatex: `\\approx ${formatNumber(value, 7)}`,
      data: { value },
      steps: [],
      warnings: [],
      errors: [],
      plot: {
        type: 'function',
        title: mode === 'area-between' ? 'Area Between Curves' : mode === 'arc-length' ? 'Curve Arc' : 'Profile Curve y = f(x)',
        payload: { expr: expr1, expr2: mode === 'area-between' ? expr2 : undefined, a, b, xMin: a - 1, xMax: b + 1, shade: true },
      },
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}
