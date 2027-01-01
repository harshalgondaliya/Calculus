import { EPS, factorial, formatNumber, gcd, lcm } from '../core/numeric';
import { errorResult, type SolverResult } from '../core/types';
import { compileExpression } from '../expression-parser';

export function evaluateArithmetic(expr: string): SolverResult<{ value: number }> {
  try {
    const c = compileExpression(expr, []);
    const val = c.evaluate({});
    if (!Number.isFinite(val)) return errorResult('Expression evaluates to an undefined or infinite value.');
    return {
      status: 'ok',
      summary: `Result = ${formatNumber(val, 10)}`,
      primaryValue: val,
      resultLatex: `${c.latex} = ${formatNumber(val, 10)}`,
      data: { value: val },
      steps: [{ title: 'Parsed expression', latex: c.latex }, { title: 'Evaluated value', latex: formatNumber(val, 10) }],
      warnings: [],
      errors: [],
    };
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

export function fractionOps(n1: number, d1: number, op: '+' | '-' | '*' | '/', n2: number, d2: number): SolverResult<{ num: number; den: number; decimal: number }> {
  if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
    return errorResult('All numerators and denominators must be integers.');
  }
  if (d1 === 0 || d2 === 0) return errorResult('Denominator cannot be zero.');
  let num = 0;
  let den = 1;
  if (op === '+') { num = n1 * d2 + n2 * d1; den = d1 * d2; }
  else if (op === '-') { num = n1 * d2 - n2 * d1; den = d1 * d2; }
  else if (op === '*') { num = n1 * n2; den = d1 * d2; }
  else {
    if (n2 === 0) return errorResult('Cannot divide by zero fraction.');
    num = n1 * d2; den = d1 * n2;
  }
  if (den < 0) { num = -num; den = -den; }
  const g = gcd(num, den);
  const sn = num / g;
  const sd = den / g;
  const dec = sn / sd;
  return {
    status: 'ok',
    summary: `${sn}/${sd} = ${formatNumber(dec, 6)}`,
    resultLatex: `\\frac{${n1}}{${d1}} ${op === '*' ? '\\times' : op === '/' ? '\\div' : op} \\frac{${n2}}{${d2}} = \\frac{${sn}}{${sd}} \\approx ${formatNumber(dec, 6)}`,
    data: { num: sn, den: sd, decimal: dec },
    steps: [
      { title: 'Raw result', latex: `\\frac{${num}}{${den}}` },
      { title: `Reduce by GCD(${Math.abs(num)}, ${den}) = ${g}`, latex: `\\frac{${sn}}{${sd}}` },
    ],
    warnings: [],
    errors: [],
  };
}

export function quadraticSolver(a: number, b: number, c: number): SolverResult<{ discriminant: number; roots: string[] }> {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) return errorResult('Enter valid finite coefficients.');
  if (Math.abs(a) < EPS) {
    if (Math.abs(b) < EPS) return errorResult('Not an equation: both a and b are zero.');
    const r = -c / b;
    return {
      status: 'ok',
      summary: `Linear root: x = ${formatNumber(r, 6)}`,
      resultLatex: `x = ${formatNumber(r, 6)}`,
      data: { discriminant: b * b, roots: [formatNumber(r, 6)] },
      steps: [{ title: 'Linear equation (a = 0)', latex: `${formatNumber(b)}x + ${formatNumber(c)} = 0 \\implies x = ${formatNumber(r, 6)}` }],
      warnings: ['Coefficient a = 0; solved as linear equation.'],
      errors: [],
    };
  }
  const disc = b * b - 4 * a * c;
  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX * vertexX + b * vertexX + c;
  let roots: string[];
  let latex: string;
  if (disc > EPS) {
    const s = Math.sqrt(disc);
    const r1 = (-b + s) / (2 * a);
    const r2 = (-b - s) / (2 * a);
    roots = [formatNumber(r1, 6), formatNumber(r2, 6)];
    latex = `x_1 = ${roots[0]},\\quad x_2 = ${roots[1]}`;
  } else if (Math.abs(disc) <= EPS) {
    const r = -b / (2 * a);
    roots = [formatNumber(r, 6)];
    latex = `x = ${roots[0]} \\text{ (repeated root)}`;
  } else {
    const re = -b / (2 * a);
    const im = Math.sqrt(-disc) / (2 * a);
    roots = [`${formatNumber(re, 5)} + ${formatNumber(im, 5)}i`, `${formatNumber(re, 5)} - ${formatNumber(im, 5)}i`];
    latex = `x = ${formatNumber(re, 5)} \\pm ${formatNumber(im, 5)}i`;
  }
  return {
    status: 'ok',
    summary: `Roots: ${roots.join(', ')} (Δ = ${formatNumber(disc, 4)})`,
    resultLatex: latex,
    formulaLatex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
    data: { discriminant: disc, roots },
    steps: [
      { title: 'Discriminant', latex: `\\Delta = (${formatNumber(b)})^2 - 4(${formatNumber(a)})(${formatNumber(c)}) = ${formatNumber(disc, 6)}` },
      { title: 'Vertex', latex: `V\\left(${formatNumber(vertexX, 4)},\\; ${formatNumber(vertexY, 4)}\\right)` },
    ],
    warnings: disc < -EPS ? ['Negative discriminant produces complex conjugate roots.'] : [],
    errors: [],
    plot: {
      type: 'function',
      title: `Parabola y = ${formatNumber(a)}x² + ${formatNumber(b)}x + ${formatNumber(c)}`,
      payload: { expr: `${a}*x^2 + (${b})*x + (${c})`, xMin: vertexX - 6, xMax: vertexX + 6 },
    },
  };
}

export function sequenceSolver(type: 'ap' | 'gp', a1: number, step: number, n: number): SolverResult<{ nth: number; sum: number; terms: number[] }> {
  if (!Number.isInteger(n) || n < 1 || n > 100) return errorResult('n must be an integer between 1 and 100.');
  const terms: number[] = [];
  for (let i = 0; i < Math.min(n, 20); i++) {
    terms.push(type === 'ap' ? a1 + i * step : a1 * Math.pow(step, i));
  }
  const nth = type === 'ap' ? a1 + (n - 1) * step : a1 * Math.pow(step, n - 1);
  const sum =
    type === 'ap'
      ? (n / 2) * (2 * a1 + (n - 1) * step)
      : Math.abs(step - 1) < EPS
      ? a1 * n
      : (a1 * (1 - Math.pow(step, n))) / (1 - step);
  return {
    status: 'ok',
    summary: `a_${n} = ${formatNumber(nth, 6)}, S_${n} = ${formatNumber(sum, 6)}`,
    resultLatex: `a_{${n}} = ${formatNumber(nth, 6)},\\quad S_{${n}} = ${formatNumber(sum, 6)}`,
    formulaLatex: type === 'ap' ? 'a_n = a_1 + (n-1)d,\\quad S_n = \\frac{n}{2}(2a_1 + (n-1)d)' : 'a_n = a_1 r^{n-1},\\quad S_n = a_1 \\frac{1 - r^n}{1 - r}',
    data: { nth, sum, terms },
    steps: [{ title: `First ${terms.length} terms`, description: terms.map((t) => formatNumber(t, 4)).join(', ') }],
    warnings: [],
    errors: [],
  };
}

export function combinatoricsSolver(n: number, r: number): SolverResult<{ nPr: number; nCr: number; nFact: number }> {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    return errorResult('Require non-negative integers with 0 ≤ r ≤ n.');
  }
  if (n > 170) return errorResult('n must be ≤ 170 to avoid IEEE-754 overflow.');
  const nFact = factorial(n);
  const nPr = nFact / factorial(n - r);
  const nCr = nPr / factorial(r);
  return {
    status: 'ok',
    summary: `nPr = ${formatNumber(nPr, 0)}, nCr = ${formatNumber(nCr, 0)}`,
    resultLatex: `{}^{${n}}P_{${r}} = ${formatNumber(nPr, 0)},\\quad \\binom{${n}}{${r}} = ${formatNumber(nCr, 0)}`,
    formulaLatex: 'P(n,r) = \\frac{n!}{(n-r)!},\\quad C(n,r) = \\frac{n!}{r!(n-r)!}',
    data: { nPr, nCr, nFact },
    steps: [
      { title: 'Permutations (order matters)', latex: `P(${n},${r}) = ${formatNumber(nPr, 0)}` },
      { title: 'Combinations (order ignored)', latex: `C(${n},${r}) = ${formatNumber(nCr, 0)}` },
    ],
    warnings: [],
    errors: [],
  };
}

export function complexOps(a: number, b: number, c: number, d: number, op: '+' | '-' | '*' | '/'): SolverResult<{ re: number; im: number; mag: number; argDeg: number }> {
  let re = 0;
  let im = 0;
  if (op === '+') { re = a + c; im = b + d; }
  else if (op === '-') { re = a - c; im = b - d; }
  else if (op === '*') { re = a * c - b * d; im = a * d + b * c; }
  else {
    const denom = c * c + d * d;
    if (denom < EPS) return errorResult('Cannot divide by 0 + 0i.');
    re = (a * c + b * d) / denom;
    im = (b * c - a * d) / denom;
  }
  const mag = Math.hypot(re, im);
  const argDeg = (Math.atan2(im, re) * 180) / Math.PI;
  const sign = im >= 0 ? '+' : '-';
  return {
    status: 'ok',
    summary: `${formatNumber(re, 5)} ${sign} ${formatNumber(Math.abs(im), 5)}i (|z| = ${formatNumber(mag, 4)}, θ = ${formatNumber(argDeg, 2)}°)`,
    resultLatex: `z = ${formatNumber(re, 5)} ${sign} ${formatNumber(Math.abs(im), 5)}i,\\quad |z| = ${formatNumber(mag, 4)},\\ \\theta = ${formatNumber(argDeg, 2)}^\\circ`,
    data: { re, im, mag, argDeg },
    steps: [
      { title: 'Cartesian Form', latex: `${formatNumber(re, 6)} ${sign} ${formatNumber(Math.abs(im), 6)}i` },
      { title: 'Polar Form', latex: `${formatNumber(mag, 5)}\\left(\\cos ${formatNumber(argDeg, 2)}^\\circ + i\\sin ${formatNumber(argDeg, 2)}^\\circ\\right)` },
    ],
    warnings: [],
    errors: [],
  };
}

export function gcdLcmSolver(a: number, b: number): SolverResult<{ gcd: number; lcm: number }> {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return errorResult('Enter integer values for a and b.');
  const g = gcd(a, b);
  const l = lcm(a, b);
  return {
    status: 'ok',
    summary: `GCD = ${g}, LCM = ${l}`,
    resultLatex: `\\gcd(${a}, ${b}) = ${g},\\quad \\operatorname{lcm}(${a}, ${b}) = ${l}`,
    data: { gcd: g, lcm: l },
    steps: [],
    warnings: [],
    errors: [],
  };
}
