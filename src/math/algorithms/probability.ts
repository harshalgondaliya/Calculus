import { formatNumber, logChoose, logGamma } from '../core/numeric';
import { chi2CDF, chi2InvCDF, chi2PDF, fCDF, fInvCDF, fPDF, normalCDF, normalInvCDF, normalPDF, tCDF, tInvCDF, tPDF } from '../core/special';
import { errorResult, type SolverResult } from '../core/types';

export type TailMode = 'le' | 'ge' | 'eq' | 'between';

export function bayesTheorem(pA: number, pBgivenA: number, pBgivenNotA: number): SolverResult<{ pB: number; pAgivenB: number }> {
  if ([pA, pBgivenA, pBgivenNotA].some((p) => !Number.isFinite(p) || p < 0 || p > 1)) {
    return errorResult('All probabilities must be between 0 and 1.');
  }
  const pB = pA * pBgivenA + (1 - pA) * pBgivenNotA;
  if (pB === 0) return errorResult('Total probability P(B) = 0 — conditional probability P(A|B) is undefined.');
  const pAgivenB = (pA * pBgivenA) / pB;
  return {
    status: 'ok',
    summary: `P(A | B) = ${formatNumber(pAgivenB, 6)} (${formatNumber(pAgivenB * 100, 3)}%)`,
    primaryValue: pAgivenB,
    resultLatex: `P(A \\mid B) = ${formatNumber(pAgivenB, 6)}`,
    formulaLatex: 'P(A \\mid B) = \\frac{P(B \\mid A)P(A)}{P(B \\mid A)P(A) + P(B \\mid A^c)P(A^c)}',
    data: { pB, pAgivenB },
    steps: [
      { title: 'Total Probability P(B)', latex: `P(B) = ${formatNumber(pA)} \\cdot ${formatNumber(pBgivenA)} + ${formatNumber(1 - pA)} \\cdot ${formatNumber(pBgivenNotA)} = ${formatNumber(pB, 6)}` },
      { title: 'Posterior P(A|B)', latex: `P(A \\mid B) = \\frac{${formatNumber(pA * pBgivenA, 6)}}{${formatNumber(pB, 6)}} = ${formatNumber(pAgivenB, 6)}` },
    ],
    warnings: [],
    errors: [],
  };
}

export function discreteDistribution(
  dist: 'binomial' | 'poisson' | 'geometric' | 'bernoulli',
  params: { n?: number; p?: number; lambda?: number; k: number; k2?: number; mode: TailMode }
): SolverResult<{ probability: number; mean: number; variance: number; pmf: number }> {
  const k = Math.round(params.k);
  const k2 = params.k2 !== undefined ? Math.round(params.k2) : k;
  let pmfAt = (_x: number) => 0;
  let mean = 0;
  let variance = 0;
  let maxPlot = 20;

  if (dist === 'bernoulli') {
    const p = params.p ?? 0.5;
    if (p < 0 || p > 1) return errorResult('Probability p must be in [0, 1].');
    pmfAt = (x) => (x === 0 ? 1 - p : x === 1 ? p : 0);
    mean = p;
    variance = p * (1 - p);
    maxPlot = 1;
  } else if (dist === 'binomial') {
    const n = Math.round(params.n ?? 10);
    const p = params.p ?? 0.5;
    if (n < 1 || n > 500 || p < 0 || p > 1) return errorResult('Require 1 ≤ n ≤ 500 and 0 ≤ p ≤ 1.');
    pmfAt = (x) => {
      if (x < 0 || x > n) return 0;
      if (p === 0) return x === 0 ? 1 : 0;
      if (p === 1) return x === n ? 1 : 0;
      return Math.exp(logChoose(n, x) + x * Math.log(p) + (n - x) * Math.log(1 - p));
    };
    mean = n * p;
    variance = n * p * (1 - p);
    maxPlot = Math.min(n, 40);
  } else if (dist === 'poisson') {
    const lam = params.lambda ?? 3;
    if (lam <= 0 || lam > 200) return errorResult('Rate λ must be in (0, 200].');
    pmfAt = (x) => (x < 0 ? 0 : Math.exp(x * Math.log(lam) - lam - logGamma(x + 1)));
    mean = lam;
    variance = lam;
    maxPlot = Math.min(60, Math.ceil(lam + 4 * Math.sqrt(lam) + 5));
  } else {
    const p = params.p ?? 0.3;
    if (p <= 0 || p > 1) return errorResult('Probability p must be in (0, 1].');
    pmfAt = (x) => (x < 1 ? 0 : Math.pow(1 - p, x - 1) * p);
    mean = 1 / p;
    variance = (1 - p) / (p * p);
    maxPlot = Math.min(40, Math.ceil(mean + 3 * Math.sqrt(variance) + 4));
  }

  let prob = 0;
  const startK = dist === 'geometric' ? 1 : 0;
  const limitSum = Math.max(maxPlot * 3, k2 + 10, 120);
  if (params.mode === 'eq') prob = pmfAt(k);
  else if (params.mode === 'le') {
    for (let x = startK; x <= k; x++) prob += pmfAt(x);
  } else if (params.mode === 'ge') {
    let lt = 0;
    for (let x = startK; x < k; x++) lt += pmfAt(x);
    prob = Math.max(0, 1 - lt);
  } else {
    const lo = Math.min(k, k2);
    const hi = Math.max(k, k2);
    for (let x = Math.max(startK, lo); x <= hi; x++) prob += pmfAt(x);
  }
  prob = Math.max(0, Math.min(1, prob));

  const bars = [];
  for (let x = startK; x <= Math.min(maxPlot, limitSum); x++) {
    const active =
      params.mode === 'eq' ? x === k : params.mode === 'le' ? x <= k : params.mode === 'ge' ? x >= k : x >= Math.min(k, k2) && x <= Math.max(k, k2);
    bars.push({ x, y: pmfAt(x), active });
  }

  const label = params.mode === 'eq' ? `P(X = ${k})` : params.mode === 'le' ? `P(X ≤ ${k})` : params.mode === 'ge' ? `P(X ≥ ${k})` : `P(${Math.min(k, k2)} ≤ X ≤ ${Math.max(k, k2)})`;
  return {
    status: 'ok',
    summary: `${label} = ${formatNumber(prob, 6)} | μ = ${formatNumber(mean, 4)}, σ² = ${formatNumber(variance, 4)}`,
    primaryValue: prob,
    resultLatex: `${label} = ${formatNumber(prob, 6)}`,
    data: { probability: prob, mean, variance, pmf: pmfAt(k) },
    steps: [
      { title: 'Distribution Moments', latex: `\\mu = ${formatNumber(mean, 5)},\\quad \\sigma^2 = ${formatNumber(variance, 5)},\\quad \\sigma = ${formatNumber(Math.sqrt(variance), 5)}` },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'bar',
      title: `${dist.charAt(0).toUpperCase() + dist.slice(1)} PMF`,
      payload: { bars },
    },
  };
}

export function hypergeometricDistribution(
  N: number,
  K: number,
  n: number,
  k: number,
  mode: TailMode = 'eq',
  k2?: number
): SolverResult<{ probability: number; mean: number; variance: number; pmf: number }> {
  const pop = Math.round(N);
  const succ = Math.round(K);
  const draws = Math.round(n);
  const xVal = Math.round(k);
  const xHi = k2 !== undefined ? Math.round(k2) : xVal;

  if (pop < 1 || succ < 0 || succ > pop || draws < 1 || draws > pop) {
    return errorResult('Require N ≥ 1, 0 ≤ K ≤ N, and 1 ≤ n ≤ N.');
  }

  const loSupport = Math.max(0, draws - (pop - succ));
  const hiSupport = Math.min(draws, succ);

  const pmfAt = (x: number) => {
    if (x < loSupport || x > hiSupport) return 0;
    return Math.exp(logChoose(succ, x) + logChoose(pop - succ, draws - x) - logChoose(pop, draws));
  };

  let prob = 0;
  if (mode === 'eq') {
    prob = pmfAt(xVal);
  } else if (mode === 'le') {
    for (let x = loSupport; x <= Math.min(hiSupport, xVal); x++) prob += pmfAt(x);
  } else if (mode === 'ge') {
    for (let x = Math.max(loSupport, xVal); x <= hiSupport; x++) prob += pmfAt(x);
  } else {
    const a = Math.max(loSupport, Math.min(xVal, xHi));
    const b = Math.min(hiSupport, Math.max(xVal, xHi));
    for (let x = a; x <= b; x++) prob += pmfAt(x);
  }
  prob = Math.max(0, Math.min(1, prob));

  const mean = (draws * succ) / pop;
  const variance =
    pop > 1 ? draws * (succ / pop) * ((pop - succ) / pop) * ((pop - draws) / (pop - 1)) : 0;

  const bars = [];
  for (let x = loSupport; x <= Math.min(hiSupport, loSupport + 40); x++) {
    const active =
      mode === 'eq'
        ? x === xVal
        : mode === 'le'
        ? x <= xVal
        : mode === 'ge'
        ? x >= xVal
        : x >= Math.min(xVal, xHi) && x <= Math.max(xVal, xHi);
    bars.push({ x, y: pmfAt(x), active });
  }

  const label =
    mode === 'eq'
      ? `P(X = ${xVal})`
      : mode === 'le'
      ? `P(X ≤ ${xVal})`
      : mode === 'ge'
      ? `P(X ≥ ${xVal})`
      : `P(${Math.min(xVal, xHi)} ≤ X ≤ ${Math.max(xVal, xHi)})`;

  return {
    status: 'ok',
    summary: `${label} = ${formatNumber(prob, 6)} | μ = ${formatNumber(mean, 4)}, σ² = ${formatNumber(variance, 4)}`,
    primaryValue: prob,
    resultLatex: `${label} = ${formatNumber(prob, 6)}`,
    formulaLatex: 'P(X=k)=\\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}',
    data: { probability: prob, mean, variance, pmf: pmfAt(xVal) },
    steps: [
      {
        title: 'Valid Support & Parameters',
        description: `Sampling n = ${draws} items without replacement from N = ${pop} containing K = ${succ} successes. Possible values of X lie in [${loSupport}, ${hiSupport}].`,
      },
      {
        title: 'Exact Substitution',
        latex: `P(X=${xVal}) = \\frac{\\binom{${succ}}{${xVal}}\\binom{${pop - succ}}{${draws - xVal}}}{\\binom{${pop}}{${draws}}} = ${formatNumber(pmfAt(xVal), 6)}`,
      },
      {
        title: 'Moments',
        latex: `\\mu = \\frac{nK}{N} = ${formatNumber(mean, 5)},\\quad \\sigma^2 = ${formatNumber(variance, 5)},\\quad \\sigma = ${formatNumber(Math.sqrt(variance), 5)}`,
      },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'bar',
      title: `Hypergeometric PMF (N=${pop}, K=${succ}, n=${draws})`,
      payload: { bars },
    },
  };
}

export function continuousDistribution(
  dist: 'normal' | 'uniform' | 'exponential' | 't' | 'chi2' | 'f',
  params: { mu?: number; sigma?: number; a?: number; b?: number; lambda?: number; df?: number; df2?: number; x: number; x2?: number; mode: TailMode }
): SolverResult<{ probability: number; pdf: number; mean: string; variance: string; quantile?: number }> {
  const { x, mode } = params;
  const x2 = params.x2 ?? x;
  let pdf = (v: number) => 0;
  let cdf = (v: number) => 0;
  let inv: ((p: number) => number) | undefined;
  let mean = 'N/A';
  let variance = 'N/A';
  let xMin = -4;
  let xMax = 4;

  if (dist === 'normal') {
    const mu = params.mu ?? 0;
    const sigma = params.sigma ?? 1;
    if (sigma <= 0) return errorResult('Standard deviation σ must be positive.');
    pdf = (v) => normalPDF(v, mu, sigma);
    cdf = (v) => normalCDF(v, mu, sigma);
    inv = (p) => normalInvCDF(p, mu, sigma);
    mean = formatNumber(mu, 4);
    variance = formatNumber(sigma * sigma, 4);
    xMin = mu - 4 * sigma;
    xMax = mu + 4 * sigma;
  } else if (dist === 'uniform') {
    const a = params.a ?? 0;
    const b = params.b ?? 1;
    if (a >= b) return errorResult('Require a < b.');
    pdf = (v) => (v >= a && v <= b ? 1 / (b - a) : 0);
    cdf = (v) => (v < a ? 0 : v > b ? 1 : (v - a) / (b - a));
    mean = formatNumber((a + b) / 2, 4);
    variance = formatNumber((b - a) ** 2 / 12, 4);
    xMin = a - (b - a) * 0.2;
    xMax = b + (b - a) * 0.2;
  } else if (dist === 'exponential') {
    const lam = params.lambda ?? 1;
    if (lam <= 0) return errorResult('Rate λ must be positive.');
    pdf = (v) => (v < 0 ? 0 : lam * Math.exp(-lam * v));
    cdf = (v) => (v < 0 ? 0 : 1 - Math.exp(-lam * v));
    inv = (p) => -Math.log(1 - p) / lam;
    mean = formatNumber(1 / lam, 4);
    variance = formatNumber(1 / (lam * lam), 4);
    xMin = 0;
    xMax = 5 / lam;
  } else if (dist === 't') {
    const df = params.df ?? 10;
    if (df <= 0) return errorResult('Degrees of freedom must be positive.');
    pdf = (v) => tPDF(v, df);
    cdf = (v) => tCDF(v, df);
    inv = (p) => tInvCDF(p, df);
    mean = df > 1 ? '0' : 'Undefined';
    variance = df > 2 ? formatNumber(df / (df - 2), 4) : df > 1 ? '∞' : 'Undefined';
    xMin = -4.5;
    xMax = 4.5;
  } else if (dist === 'chi2') {
    const df = params.df ?? 5;
    if (df <= 0) return errorResult('Degrees of freedom must be positive.');
    pdf = (v) => chi2PDF(v, df);
    cdf = (v) => chi2CDF(v, df);
    inv = (p) => chi2InvCDF(p, df);
    mean = formatNumber(df, 4);
    variance = formatNumber(2 * df, 4);
    xMin = 0;
    xMax = Math.max(10, df + 4 * Math.sqrt(2 * df));
  } else {
    const d1 = params.df ?? 5;
    const d2 = params.df2 ?? 10;
    if (d1 <= 0 || d2 <= 0) return errorResult('Degrees of freedom d₁, d₂ must be positive.');
    pdf = (v) => fPDF(v, d1, d2);
    cdf = (v) => fCDF(v, d1, d2);
    inv = (p) => fInvCDF(p, d1, d2);
    mean = d2 > 2 ? formatNumber(d2 / (d2 - 2), 4) : 'Undefined';
    variance = d2 > 4 ? formatNumber((2 * d2 * d2 * (d1 + d2 - 2)) / (d1 * (d2 - 2) ** 2 * (d2 - 4)), 4) : 'Undefined';
    xMin = 0;
    xMax = Math.max(5, d2 > 4 ? d2 / (d2 - 2) + 5 : 6);
  }

  let prob = 0;
  let warn: string[] = [];
  if (mode === 'eq') {
    prob = 0;
    warn.push('For continuous distributions, point probability P(X = x) is always 0. The PDF value f(x) is a density, not a probability.');
  } else if (mode === 'le') prob = cdf(x);
  else if (mode === 'ge') prob = 1 - cdf(x);
  else prob = Math.abs(cdf(Math.max(x, x2)) - cdf(Math.min(x, x2)));

  prob = Math.max(0, Math.min(1, prob));
  const density = pdf(x);
  const label = mode === 'eq' ? `P(X = ${x}) = 0` : mode === 'le' ? `P(X ≤ ${x})` : mode === 'ge' ? `P(X ≥ ${x})` : `P(${Math.min(x, x2)} ≤ X ≤ ${Math.max(x, x2)})`;
  return {
    status: 'ok',
    summary: `${label} = ${formatNumber(prob, 6)} | density f(${x}) = ${formatNumber(density, 6)}`,
    primaryValue: prob,
    resultLatex: `${label} = ${formatNumber(prob, 6)}`,
    data: { probability: prob, pdf: density, mean, variance, quantile: inv ? inv(0.95) : undefined },
    steps: [
      { title: 'Moments & Density', latex: `f(${x}) = ${formatNumber(density, 6)},\\quad \\mu = ${mean},\\quad \\sigma^2 = ${variance}` },
    ],
    warnings: warn,
    errors: [],
    plot: {
      type: 'distribution',
      title: `${dist.toUpperCase()} PDF`,
      payload: {
        dist,
        xMin,
        xMax,
        x1: mode === 'between' ? Math.min(x, x2) : x,
        x2: mode === 'between' ? Math.max(x, x2) : x,
        mode,
        mu: params.mu ?? 0,
        sigma: params.sigma ?? 1,
        a: params.a ?? 0,
        b: params.b ?? 1,
        lambda: params.lambda ?? 1,
        df: params.df ?? 10,
        df2: params.df2 ?? 10,
      },
    },
  };
}
