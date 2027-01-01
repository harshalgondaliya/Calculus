import { EPS, formatNumber, stableSum } from '../core/numeric';
import { chi2CDF, chi2InvCDF, fCDF, fInvCDF, normalCDF, normalInvCDF, tCDF, tInvCDF } from '../core/special';
import { errorResult, type SolverResult } from '../core/types';

function quantile(sorted: number[], p: number): number {
  const pos = (sorted.length - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return lo === hi ? sorted[lo] : sorted[lo] + (pos - lo) * (sorted[hi] - sorted[lo]);
}

export function descriptiveStats(data: number[]): SolverResult<Record<string, number | number[]>> {
  if (data.length < 2) return errorResult('Enter at least 2 numeric observations.');
  const n = data.length;
  const sorted = [...data].sort((a, b) => a - b);
  const sum = stableSum(data);
  const mean = sum / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

  const freq = new Map<number, number>();
  for (const v of data) freq.set(v, (freq.get(v) || 0) + 1);
  const maxFreq = Math.max(...freq.values());
  const modes = maxFreq > 1 ? [...freq.entries()].filter(([, c]) => c === maxFreq).map(([v]) => v) : [];

  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const outliers = sorted.filter((v) => v < lowerFence || v > upperFence);

  const m2 = stableSum(data.map((x) => (x - mean) ** 2));
  const popVar = m2 / n;
  const sampleVar = m2 / (n - 1);
  const popSD = Math.sqrt(popVar);
  const sampleSD = Math.sqrt(sampleVar);
  const cv = Math.abs(mean) > EPS ? (sampleSD / Math.abs(mean)) * 100 : NaN;
  const m3 = stableSum(data.map((x) => (x - mean) ** 3)) / n;
  const m4 = stableSum(data.map((x) => (x - mean) ** 4)) / n;
  const skewness = popSD > EPS ? m3 / popSD ** 3 : NaN;
  const excessKurtosis = popSD > EPS ? m4 / popSD ** 4 - 3 : NaN;
  const allPos = sorted[0] > 0;
  const geoMean = allPos ? Math.exp(stableSum(data.map(Math.log)) / n) : NaN;
  const harmMean = allPos ? n / stableSum(data.map((x) => 1 / x)) : NaN;

  return {
    status: 'ok',
    summary: `n = ${n}, Mean = ${formatNumber(mean, 4)}, Median = ${formatNumber(median, 4)}, Sample SD = ${formatNumber(sampleSD, 4)}`,
    resultLatex: `\\bar{x} = ${formatNumber(mean, 4)},\\quad s = ${formatNumber(sampleSD, 4)},\\quad \\text{IQR} = ${formatNumber(iqr, 4)}`,
    data: { n, mean, median, q1, q3, iqr, min: sorted[0], max: sorted[n - 1], popVar, sampleVar, popSD, sampleSD, cv, skewness, excessKurtosis, geoMean, harmMean, outliers },
    steps: [
      {
        title: 'Descriptive Statistics Summary',
        table: {
          headers: ['Metric', 'Value', 'Convention'],
          rows: [
            ['Count (n)', n, 'Observations'],
            ['Sum', formatNumber(sum, 6), 'Kahan stable sum'],
            ['Mean (x̄)', formatNumber(mean, 6), 'Arithmetic'],
            ['Median', formatNumber(median, 6), '50th percentile'],
            ['Mode', modes.length ? modes.map((m) => formatNumber(m, 4)).join(', ') : 'None', 'Most frequent'],
            ['Geometric Mean', Number.isFinite(geoMean) ? formatNumber(geoMean, 6) : 'N/A (requires > 0)', 'Multiplicative'],
            ['Harmonic Mean', Number.isFinite(harmMean) ? formatNumber(harmMean, 6) : 'N/A (requires > 0)', 'Rates'],
            ['Min / Q1 / Q3 / Max', `${formatNumber(sorted[0], 4)} / ${formatNumber(q1, 4)} / ${formatNumber(q3, 4)} / ${formatNumber(sorted[n - 1], 4)}`, '5-number summary'],
            ['IQR', formatNumber(iqr, 6), 'Q3 − Q1'],
            ['Sample Variance (s²)', formatNumber(sampleVar, 6), '÷ (n − 1)'],
            ['Sample Std Dev (s)', formatNumber(sampleSD, 6), '√s²'],
            ['Population Variance (σ²)', formatNumber(popVar, 6), '÷ n'],
            ['Population Std Dev (σ)', formatNumber(popSD, 6), '√σ²'],
            ['Coeff. of Variation', Number.isFinite(cv) ? `${formatNumber(cv, 3)}%` : 'N/A', 's / |x̄|'],
            ['Skewness', Number.isFinite(skewness) ? formatNumber(skewness, 4) : 'Undefined', 'Moment ratio'],
            ['Excess Kurtosis', Number.isFinite(excessKurtosis) ? formatNumber(excessKurtosis, 4) : 'Undefined', 'Normal = 0'],
            ['Outliers (1.5×IQR)', outliers.length ? outliers.join(', ') : 'None', `[${formatNumber(lowerFence, 3)}, ${formatNumber(upperFence, 3)}]`],
          ],
        },
      },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'histogram',
      title: 'Distribution Histogram',
      payload: { values: data, mean, median, q1, q3, min: sorted[0], max: sorted[n - 1] },
    },
  };
}

/** Karl Pearson Correlation — properly handles zero variance & constant datasets */
export function pearsonCorrelation(xs: number[], ys: number[]): SolverResult<{ r: number | null; rSquared: number | null; covariance: number; slope?: number; intercept?: number }> {
  if (xs.length !== ys.length) return errorResult('X and Y must have the same number of observations.');
  if (xs.length < 2) return errorResult('At least 2 data pairs are required.');
  const n = xs.length;
  const mx = stableSum(xs) / n;
  const my = stableSum(ys) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  const cov = sxy / (n - 1);
  if (sxx <= EPS || syy <= EPS) {
    return {
      status: 'undefined',
      summary: 'Pearson correlation (r) is undefined because at least one variable is constant (zero variance).',
      resultLatex: 'r = \\text{Undefined (zero variance)}',
      formulaLatex: 'r = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum (x_i - \\bar{x})^2 \\sum (y_i - \\bar{y})^2}}',
      data: { r: null, rSquared: null, covariance: cov },
      steps: [
        {
          title: 'Zero Variance Detected',
          description: `SS_xx = ${formatNumber(sxx, 6)}, SS_yy = ${formatNumber(syy, 6)}. Dividing by zero is undefined.`,
        },
      ],
      warnings: ['Cannot measure linear correlation when X or Y does not vary.'],
      errors: [],
    };
  }
  const r = Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy)));
  const r2 = r * r;
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const strength = Math.abs(r) >= 0.9 ? 'Very strong' : Math.abs(r) >= 0.7 ? 'Strong' : Math.abs(r) >= 0.5 ? 'Moderate' : Math.abs(r) >= 0.3 ? 'Weak' : 'Very weak / none';
  const dir = r > EPS ? 'positive' : r < -EPS ? 'negative' : 'zero';

  return {
    status: 'ok',
    summary: `r = ${formatNumber(r, 6)} (${strength} ${dir} linear correlation, R² = ${formatNumber(r2, 4)})`,
    primaryValue: r,
    resultLatex: `r = ${formatNumber(r, 6)},\\quad R^2 = ${formatNumber(r2, 4)}`,
    formulaLatex: 'r = \\frac{SS_{xy}}{\\sqrt{SS_{xx}\\,SS_{yy}}}',
    data: { r, rSquared: r2, covariance: cov, slope, intercept },
    steps: [
      { title: 'Means', latex: `\\bar{x} = ${formatNumber(mx, 4)},\\quad \\bar{y} = ${formatNumber(my, 4)}` },
      { title: 'Sums of Squares', latex: `SS_{xy} = ${formatNumber(sxy, 4)},\\quad SS_{xx} = ${formatNumber(sxx, 4)},\\quad SS_{yy} = ${formatNumber(syy, 4)}` },
      { title: 'Sample Covariance & Correlation', latex: `\\operatorname{cov}(x,y) = ${formatNumber(cov, 4)},\\quad r = ${formatNumber(r, 6)}` },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'scatter',
      title: `Scatter Plot & Best-Fit Line (r = ${formatNumber(r, 3)})`,
      payload: { points: xs.map((x, i) => ({ x, y: ys[i] })), line: { slope, intercept }, meanX: mx, meanY: my },
    },
  };
}

/** Correct Average Ranks for ties (e.g. [10, 10, 20] -> [1.5, 1.5, 3]) */
export function averageRanks(values: number[]): { ranks: number[]; tieGroups: number[] } {
  const n = values.length;
  const indexed = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = new Array(n).fill(0);
  const tieGroups: number[] = [];

  let i = 0;
  while (i < n) {
    let j = i + 1;
    while (j < n && Math.abs(indexed[j].v - indexed[i].v) < EPS) j++;
    const count = j - i;
    const avgRank = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) ranks[indexed[k].i] = avgRank;
    if (count > 1) tieGroups.push(count);
    i = j;
  }
  return { ranks, tieGroups };
}

/** Spearman Rank Correlation — uses exact average tied ranks + Pearson-on-ranks */
export function spearmanCorrelation(xs: number[], ys: number[]): SolverResult<{ rho: number | null; xRanks: number[]; yRanks: number[]; hasTies: boolean }> {
  if (xs.length !== ys.length) return errorResult('X and Y must have equal length.');
  if (xs.length < 2) return errorResult('At least 2 data pairs are required.');
  const n = xs.length;
  const rx = averageRanks(xs);
  const ry = averageRanks(ys);
  const hasTies = rx.tieGroups.length > 0 || ry.tieGroups.length > 0;

  // Pearson correlation of ranked values handles ties EXACTLY
  const pearsonOnRanks = pearsonCorrelation(rx.ranks, ry.ranks);
  if (pearsonOnRanks.status === 'undefined' || pearsonOnRanks.data?.r === null || pearsonOnRanks.data?.r === undefined) {
    return {
      status: 'undefined',
      summary: 'Spearman ρ is undefined because all observations in X or Y are identical.',
      resultLatex: '\\rho = \\text{Undefined (constant ranks)}',
      data: { rho: null, xRanks: rx.ranks, yRanks: ry.ranks, hasTies },
      steps: [],
      warnings: ['Cannot compute rank correlation when one variable is constant.'],
      errors: [],
    };
  }

  const rho = pearsonOnRanks.data.r;
  const sumD2 = stableSum(rx.ranks.map((r, i) => (r - ry.ranks[i]) ** 2));
  const rows = xs.map((x, i) => [formatNumber(x, 4), formatNumber(ys[i], 4), formatNumber(rx.ranks[i], 2), formatNumber(ry.ranks[i], 2), formatNumber((rx.ranks[i] - ry.ranks[i]) ** 2, 4)]);

  return {
    status: 'ok',
    summary: `ρ = ${formatNumber(rho, 6)}${hasTies ? ' (exact Pearson-on-average-ranks with tie handling)' : ''}`,
    primaryValue: rho,
    resultLatex: `\\rho = ${formatNumber(rho, 6)}`,
    formulaLatex: hasTies
      ? '\\rho = \\operatorname{corr}(R(x), R(y)) \\text{ (exact tie-adjusted)}'
      : '\\rho = 1 - \\frac{6\\sum d_i^2}{n(n^2 - 1)}',
    data: { rho, xRanks: rx.ranks, yRanks: ry.ranks, hasTies },
    steps: [
      { title: 'Ranks & Squared Differences', table: { headers: ['x', 'y', 'Rank(x)', 'Rank(y)', 'd²'], rows } },
      { title: 'Summary', latex: `\\sum d_i^2 = ${formatNumber(sumD2, 4)},\\quad \\rho = ${formatNumber(rho, 6)}` },
    ],
    warnings: hasTies ? ['Tied values detected: assigned average ranks and computed exact correlation of ranks.'] : [],
    errors: [],
    plot: {
      type: 'scatter',
      title: `Rank Scatter Plot (ρ = ${formatNumber(rho, 3)})`,
      payload: { points: rx.ranks.map((x, i) => ({ x, y: ry.ranks[i] })) },
    },
  };
}

/** Simple Linear Regression */
export function linearRegression(xs: number[], ys: number[]): SolverResult<{ slope: number; intercept: number; r: number; rSquared: number; se: number }> {
  const corr = pearsonCorrelation(xs, ys);
  if (corr.status !== 'ok' || corr.data?.slope === undefined || corr.data?.intercept === undefined || corr.data?.r === null || corr.data?.rSquared === null) {
    return errorResult(corr.summary);
  }
  const { slope, intercept, r, rSquared } = corr.data;
  const n = xs.length;
  const sse = stableSum(xs.map((x, i) => (ys[i] - (slope * x + intercept)) ** 2));
  const se = n > 2 ? Math.sqrt(sse / (n - 2)) : NaN;
  const sign = intercept >= 0 ? '+' : '-';
  return {
    status: 'ok',
    summary: `ŷ = ${formatNumber(slope, 5)}x ${sign} ${formatNumber(Math.abs(intercept), 5)} (R² = ${formatNumber(rSquared, 4)})`,
    resultLatex: `\\hat{y} = ${formatNumber(slope, 5)}x ${sign} ${formatNumber(Math.abs(intercept), 5)}`,
    formulaLatex: 'b = \\frac{SS_{xy}}{SS_{xx}},\\quad a = \\bar{y} - b\\bar{x}',
    data: { slope, intercept, r, rSquared, se },
    steps: [
      { title: 'Regression Equation', latex: `\\hat{y} = ${formatNumber(slope, 6)}x ${sign} ${formatNumber(Math.abs(intercept), 6)}` },
      { title: 'Goodness of Fit', latex: `r = ${formatNumber(r, 5)},\\quad R^2 = ${formatNumber(rSquared, 5)},\\quad s_e = ${Number.isFinite(se) ? formatNumber(se, 5) : 'N/A (n=2)'}` },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'scatter',
      title: `Linear Regression (R² = ${formatNumber(rSquared, 3)})`,
      payload: { points: xs.map((x, i) => ({ x, y: ys[i] })), line: { slope, intercept } },
    },
  };
}

/** Confidence Interval Calculator */
export function confidenceInterval(
  type: 'z' | 't' | 'proportion',
  opts: { mean?: number; sd?: number; n: number; confLevel: number; successes?: number }
): SolverResult<{ lower: number; upper: number; margin: number; critical: number }> {
  const { n, confLevel } = opts;
  if (!Number.isFinite(n) || n < 2) return errorResult('Sample size n must be at least 2.');
  if (confLevel <= 0 || confLevel >= 1) return errorResult('Confidence level must be between 0 and 1 (e.g. 0.95).');
  const alpha = 1 - confLevel;
  let est = 0;
  let se = 0;
  let crit = 0;
  let formula = '';

  if (type === 'z') {
    if (opts.mean === undefined || !opts.sd || opts.sd <= 0) return errorResult('Enter mean and positive σ.');
    est = opts.mean;
    se = opts.sd / Math.sqrt(n);
    crit = normalInvCDF(1 - alpha / 2);
    formula = '\\bar{x} \\pm z_{\\alpha/2}\\frac{\\sigma}{\\sqrt{n}}';
  } else if (type === 't') {
    if (opts.mean === undefined || !opts.sd || opts.sd <= 0) return errorResult('Enter mean and positive s.');
    est = opts.mean;
    se = opts.sd / Math.sqrt(n);
    crit = tInvCDF(1 - alpha / 2, n - 1);
    formula = '\\bar{x} \\pm t_{\\alpha/2,\\,n-1}\\frac{s}{\\sqrt{n}}';
  } else {
    if (opts.successes === undefined || opts.successes < 0 || opts.successes > n) return errorResult('Successes x must be in [0, n].');
    est = opts.successes / n;
    se = Math.sqrt((est * (1 - est)) / n);
    crit = normalInvCDF(1 - alpha / 2);
    formula = '\\hat{p} \\pm z_{\\alpha/2}\\sqrt{\\frac{\\hat{p}(1-\\hat{p})}{n}}';
  }
  const margin = crit * se;
  const lower = est - margin;
  const upper = est + margin;
  return {
    status: 'ok',
    summary: `${(confLevel * 100).toFixed(1)}% CI: [${formatNumber(lower, 5)}, ${formatNumber(upper, 5)}]`,
    resultLatex: `\\left[${formatNumber(lower, 5)},\\; ${formatNumber(upper, 5)}\\right]`,
    formulaLatex: formula,
    data: { lower, upper, margin, critical: crit },
    steps: [
      { title: 'Critical Value & Standard Error', latex: `\\text{crit} = ${formatNumber(crit, 5)},\\quad SE = ${formatNumber(se, 6)},\\quad ME = ${formatNumber(margin, 6)}` },
    ],
    warnings: [],
    errors: [],
  };
}

/* ==================== HYPOTHESIS TESTING ==================== */

export type TailType = 'two' | 'left' | 'right';

export interface HypothesisResult {
  testName: string;
  h0: string;
  h1: string;
  alpha: number;
  tail: TailType;
  statistic: number;
  statLabel: string;
  df?: number | string;
  criticalValue: string;
  pValue: number;
  reject: boolean;
  interpretation: string;
}

function makeHypResult(h: HypothesisResult, dist: 'z' | 't' | 'chi2' | 'f', dfNum?: number, dfDen?: number): SolverResult<HypothesisResult> {
  const decision = h.reject ? 'Reject H₀' : 'Fail to reject H₀';
  return {
    status: 'ok',
    summary: `${h.statLabel} = ${formatNumber(h.statistic, 4)}, p = ${h.pValue < 0.0001 ? h.pValue.toExponential(2) : formatNumber(h.pValue, 5)} → ${decision}`,
    resultLatex: `${h.statLabel} = ${formatNumber(h.statistic, 4)},\\quad p = ${h.pValue < 0.0001 ? h.pValue.toExponential(2) : formatNumber(h.pValue, 5)}`,
    data: h,
    steps: [
      {
        title: h.testName,
        table: {
          headers: ['Item', 'Value'],
          rows: [
            ['Null Hypothesis (H₀)', h.h0],
            ['Alternative Hypothesis (H₁)', h.h1],
            ['Significance Level (α)', h.alpha],
            ['Tail', h.tail === 'two' ? 'Two-tailed' : h.tail === 'left' ? 'Left-tailed' : 'Right-tailed'],
            ['Test Statistic', `${h.statLabel} = ${formatNumber(h.statistic, 5)}`],
            ['Degrees of Freedom', h.df !== undefined ? String(h.df) : 'N/A'],
            ['Critical Value(s)', h.criticalValue],
            ['p-value', h.pValue < 0.00001 ? h.pValue.toExponential(3) : formatNumber(h.pValue, 6)],
            ['Decision', decision],
            ['Interpretation', h.interpretation],
          ],
        },
      },
    ],
    warnings: [],
    errors: [],
    plot: {
      type: 'distribution',
      title: `${dist.toUpperCase()} Rejection Region & Test Statistic`,
      payload: { dist, stat: h.statistic, alpha: h.alpha, tail: h.tail, df: dfNum, df2: dfDen },
    },
  };
}

export function oneSampleZTest(mean: number, mu0: number, sigma: number, n: number, alpha = 0.05, tail: TailType = 'two'): SolverResult<HypothesisResult> {
  if (sigma <= 0 || n < 1 || alpha <= 0 || alpha >= 1) return errorResult('Check σ > 0, n ≥ 1, and 0 < α < 1.');
  const z = (mean - mu0) / (sigma / Math.sqrt(n));
  const p = tail === 'two' ? 2 * (1 - normalCDF(Math.abs(z))) : tail === 'left' ? normalCDF(z) : 1 - normalCDF(z);
  const crit = tail === 'two' ? `±${formatNumber(normalInvCDF(1 - alpha / 2), 4)}` : tail === 'left' ? formatNumber(normalInvCDF(alpha), 4) : formatNumber(normalInvCDF(1 - alpha), 4);
  const reject = p < alpha;
  return makeHypResult({
    testName: 'One-Sample Z-Test',
    h0: `μ = ${mu0}`,
    h1: tail === 'two' ? `μ ≠ ${mu0}` : tail === 'left' ? `μ < ${mu0}` : `μ > ${mu0}`,
    alpha, tail, statistic: z, statLabel: 'z', criticalValue: crit, pValue: p, reject,
    interpretation: reject
      ? `Sufficient evidence at α = ${alpha} to reject H₀.`
      : `Insufficient evidence at α = ${alpha} to reject H₀ (we fail to reject H₀; it is not proven true).`,
  }, 'z');
}

export function oneSampleTTest(mean: number, mu0: number, s: number, n: number, alpha = 0.05, tail: TailType = 'two'): SolverResult<HypothesisResult> {
  if (s <= 0 || n < 2 || alpha <= 0 || alpha >= 1) return errorResult('Check s > 0, n ≥ 2, and 0 < α < 1.');
  const df = n - 1;
  const t = (mean - mu0) / (s / Math.sqrt(n));
  const p = tail === 'two' ? 2 * (1 - tCDF(Math.abs(t), df)) : tail === 'left' ? tCDF(t, df) : 1 - tCDF(t, df);
  const crit = tail === 'two' ? `±${formatNumber(tInvCDF(1 - alpha / 2, df), 4)}` : tail === 'left' ? formatNumber(tInvCDF(alpha, df), 4) : formatNumber(tInvCDF(1 - alpha, df), 4);
  const reject = p < alpha;
  return makeHypResult({
    testName: 'One-Sample t-Test',
    h0: `μ = ${mu0}`,
    h1: tail === 'two' ? `μ ≠ ${mu0}` : tail === 'left' ? `μ < ${mu0}` : `μ > ${mu0}`,
    alpha, tail, statistic: t, statLabel: 't', df, criticalValue: crit, pValue: p, reject,
    interpretation: reject ? `Sufficient evidence at α = ${alpha} to reject H₀.` : `Insufficient evidence at α = ${alpha} to reject H₀.`,
  }, 't', df);
}

export function welchTTest(m1: number, s1: number, n1: number, m2: number, s2: number, n2: number, alpha = 0.05, tail: TailType = 'two'): SolverResult<HypothesisResult> {
  if (s1 <= 0 || s2 <= 0 || n1 < 2 || n2 < 2) return errorResult('Require s₁, s₂ > 0 and n₁, n₂ ≥ 2.');
  const v1 = (s1 * s1) / n1;
  const v2 = (s2 * s2) / n2;
  const se = Math.sqrt(v1 + v2);
  const df = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1));
  const t = (m1 - m2) / se;
  const p = tail === 'two' ? 2 * (1 - tCDF(Math.abs(t), df)) : tail === 'left' ? tCDF(t, df) : 1 - tCDF(t, df);
  const crit = tail === 'two' ? `±${formatNumber(tInvCDF(1 - alpha / 2, df), 4)}` : tail === 'left' ? formatNumber(tInvCDF(alpha, df), 4) : formatNumber(tInvCDF(1 - alpha, df), 4);
  const reject = p < alpha;
  return makeHypResult({
    testName: "Welch's Two-Sample t-Test",
    h0: 'μ₁ − μ₂ = 0',
    h1: tail === 'two' ? 'μ₁ ≠ μ₂' : tail === 'left' ? 'μ₁ < μ₂' : 'μ₁ > μ₂',
    alpha, tail, statistic: t, statLabel: 't', df: formatNumber(df, 2), criticalValue: crit, pValue: p, reject,
    interpretation: reject ? `Evidence of a difference between group means at α = ${alpha}.` : `Fail to reject H₀: insufficient evidence of a difference in means.`,
  }, 't', df);
}

export function proportionZTest(x: number, n: number, p0: number, alpha = 0.05, tail: TailType = 'two'): SolverResult<HypothesisResult> {
  if (n < 1 || x < 0 || x > n || p0 <= 0 || p0 >= 1) return errorResult('Check 0 ≤ x ≤ n, n ≥ 1, and 0 < p₀ < 1.');
  const pHat = x / n;
  const z = (pHat - p0) / Math.sqrt((p0 * (1 - p0)) / n);
  const p = tail === 'two' ? 2 * (1 - normalCDF(Math.abs(z))) : tail === 'left' ? normalCDF(z) : 1 - normalCDF(z);
  const crit = tail === 'two' ? `±${formatNumber(normalInvCDF(1 - alpha / 2), 4)}` : tail === 'left' ? formatNumber(normalInvCDF(alpha), 4) : formatNumber(normalInvCDF(1 - alpha), 4);
  const reject = p < alpha;
  return makeHypResult({
    testName: 'One-Proportion Z-Test',
    h0: `p = ${p0}`,
    h1: tail === 'two' ? `p ≠ ${p0}` : tail === 'left' ? `p < ${p0}` : `p > ${p0}`,
    alpha, tail, statistic: z, statLabel: 'z', criticalValue: crit, pValue: p, reject,
    interpretation: reject ? `Reject H₀: sample proportion (${formatNumber(pHat, 4)}) differs significantly.` : `Fail to reject H₀ (p̂ = ${formatNumber(pHat, 4)}).`,
  }, 'z');
}

export function chiSquareGoF(observed: number[], expected: number[], alpha = 0.05): SolverResult<HypothesisResult> {
  if (observed.length !== expected.length || observed.length < 2) return errorResult('Observed and expected lists must match (≥ 2 categories).');
  if (expected.some((e) => e <= 0)) return errorResult('All expected counts must be positive.');
  const chi2 = stableSum(observed.map((o, i) => (o - expected[i]) ** 2 / expected[i]));
  const df = observed.length - 1;
  const p = 1 - chi2CDF(chi2, df);
  const crit = formatNumber(chi2InvCDF(1 - alpha, df), 4);
  const reject = p < alpha;
  return makeHypResult({
    testName: 'Chi-Square Goodness-of-Fit Test',
    h0: 'Observed distribution matches expected distribution',
    h1: 'Observed distribution differs from expected',
    alpha, tail: 'right', statistic: chi2, statLabel: 'χ²', df, criticalValue: crit, pValue: p, reject,
    interpretation: reject ? 'Reject H₀: data deviate significantly from the expected proportions.' : 'Fail to reject H₀: no significant evidence of lack of fit.',
  }, 'chi2', df);
}

export function fVarianceTest(s1: number, n1: number, s2: number, n2: number, alpha = 0.05, tail: TailType = 'two'): SolverResult<HypothesisResult> {
  if (s1 <= 0 || s2 <= 0 || n1 < 2 || n2 < 2) return errorResult('Require s₁, s₂ > 0 and n₁, n₂ ≥ 2.');
  const f = (s1 * s1) / (s2 * s2);
  const d1 = n1 - 1;
  const d2 = n2 - 1;
  const p = tail === 'right' ? 1 - fCDF(f, d1, d2) : tail === 'left' ? fCDF(f, d1, d2) : Math.min(1, 2 * Math.min(fCDF(f, d1, d2), 1 - fCDF(f, d1, d2)));
  const crit = tail === 'two' ? `${formatNumber(fInvCDF(alpha / 2, d1, d2), 4)}, ${formatNumber(fInvCDF(1 - alpha / 2, d1, d2), 4)}` : tail === 'right' ? formatNumber(fInvCDF(1 - alpha, d1, d2), 4) : formatNumber(fInvCDF(alpha, d1, d2), 4);
  const reject = p < alpha;
  return makeHypResult({
    testName: 'F-Test for Two Variances',
    h0: 'σ₁² = σ₂²',
    h1: tail === 'two' ? 'σ₁² ≠ σ₂²' : tail === 'right' ? 'σ₁² > σ₂²' : 'σ₁² < σ₂²',
    alpha, tail, statistic: f, statLabel: 'F', df: `${d1}, ${d2}`, criticalValue: crit, pValue: p, reject,
    interpretation: reject ? 'Reject H₀: variances differ significantly.' : 'Fail to reject H₀: insufficient evidence that variances differ.',
  }, 'f', d1, d2);
}

export function oneWayANOVA(groups: number[][], alpha = 0.05): SolverResult<HypothesisResult> {
  if (groups.length < 2 || groups.some((g) => g.length < 2)) return errorResult('Provide at least 2 groups, each with at least 2 observations.');
  const k = groups.length;
  const N = groups.reduce((acc, g) => acc + g.length, 0);
  const grandMean = stableSum(groups.flat()) / N;
  const ssb = stableSum(groups.map((g) => g.length * (stableSum(g) / g.length - grandMean) ** 2));
  const ssw = stableSum(groups.flatMap((g) => { const m = stableSum(g) / g.length; return g.map((x) => (x - m) ** 2); }));
  const dfB = k - 1;
  const dfW = N - k;
  const msb = ssb / dfB;
  const msw = ssw / dfW;
  if (msw <= EPS) return errorResult('Within-group variance is zero — F statistic is undefined.');
  const f = msb / msw;
  const p = 1 - fCDF(f, dfB, dfW);
  const crit = formatNumber(fInvCDF(1 - alpha, dfB, dfW), 4);
  const reject = p < alpha;
  return makeHypResult({
    testName: 'One-Way ANOVA',
    h0: 'All group means are equal (μ₁ = μ₂ = … = μₖ)',
    h1: 'At least one group mean differs',
    alpha, tail: 'right', statistic: f, statLabel: 'F', df: `${dfB}, ${dfW}`, criticalValue: crit, pValue: p, reject,
    interpretation: reject ? 'Reject H₀: at least one group mean differs significantly.' : 'Fail to reject H₀: no significant difference detected across group means.',
  }, 'f', dfB, dfW);
}

export function pairedTTest(
  before: number[],
  after: number[],
  alpha = 0.05,
  tail: TailType = 'two'
): SolverResult<HypothesisResult> {
  if (before.length !== after.length || before.length < 2) {
    return errorResult('Provide two paired lists of equal length with at least 2 observations.');
  }
  const n = before.length;
  const diffs = before.map((b, i) => b - after[i]);
  const dBar = stableSum(diffs) / n;
  const varD = stableSum(diffs.map((d) => (d - dBar) ** 2)) / (n - 1);
  const sdD = Math.sqrt(varD);
  if (sdD <= EPS) {
    return errorResult('All paired differences are identical (SD = 0), so the t statistic is undefined.');
  }
  const se = sdD / Math.sqrt(n);
  const t = dBar / se;
  const df = n - 1;
  const cdf = tCDF(t, df);
  const p = tail === 'left' ? cdf : tail === 'right' ? 1 - cdf : Math.min(1, 2 * Math.min(cdf, 1 - cdf));
  const crit =
    tail === 'two'
      ? `±${formatNumber(tInvCDF(1 - alpha / 2, df), 4)}`
      : tail === 'right'
      ? formatNumber(tInvCDF(1 - alpha, df), 4)
      : formatNumber(tInvCDF(alpha, df), 4);
  const reject = p < alpha;

  const base = makeHypResult(
    {
      testName: 'Paired Two-Sample t-Test',
      h0: 'μ_d = 0 (mean difference is zero)',
      h1: tail === 'two' ? 'μ_d ≠ 0' : tail === 'left' ? 'μ_d < 0' : 'μ_d > 0',
      alpha,
      tail,
      statistic: t,
      statLabel: 't',
      df,
      criticalValue: crit,
      pValue: p,
      reject,
      interpretation: reject
        ? `Reject H₀: the mean paired difference (d̄ = ${formatNumber(dBar, 4)}) is statistically significant at α = ${alpha}.`
        : `Fail to reject H₀: insufficient evidence that the mean paired difference (d̄ = ${formatNumber(dBar, 4)}) differs from zero.`,
    },
    't',
    df
  );

  base.steps.unshift({
    title: 'Paired Differences (d = x₁ − x₂)',
    description: `Computed ${n} differences: [${diffs.map((d) => formatNumber(d, 3)).join(', ')}].`,
    latex: `\\bar{d} = ${formatNumber(dBar, 5)},\\quad s_d = ${formatNumber(sdD, 5)},\\quad SE = \\frac{s_d}{\\sqrt{n}} = ${formatNumber(se, 5)}`,
  });
  return base;
}

export function chiSquareIndependence(
  table: number[][],
  alpha = 0.05
): SolverResult<HypothesisResult> {
  const rows = table.length;
  if (rows < 2) return errorResult('Contingency table must have at least 2 rows.');
  const cols = table[0].length;
  if (cols < 2 || table.some((r) => r.length !== cols)) {
    return errorResult('All rows must have the same length with at least 2 columns.');
  }
  if (table.some((r) => r.some((v) => !Number.isFinite(v) || v < 0))) {
    return errorResult('All contingency table counts must be non-negative numbers.');
  }

  const rowSums = table.map((r) => stableSum(r));
  const colSums = Array.from({ length: cols }, (_, j) => stableSum(table.map((r) => r[j])));
  const total = stableSum(rowSums);
  if (total <= 0) return errorResult('Total observed count must be positive.');

  const expected = table.map((_, i) => colSums.map((cs) => (rowSums[i] * cs) / total));
  if (expected.some((r) => r.some((e) => e <= 0))) {
    return errorResult('Every row and column must have a positive total so all expected counts are > 0.');
  }

  let chi2 = 0;
  let lowExpectedCount = 0;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const e = expected[i][j];
      if (e < 5) lowExpectedCount++;
      chi2 += (table[i][j] - e) ** 2 / e;
    }
  }

  const df = (rows - 1) * (cols - 1);
  const p = 1 - chi2CDF(chi2, df);
  const crit = formatNumber(chi2InvCDF(1 - alpha, df), 4);
  const reject = p < alpha;

  const base = makeHypResult(
    {
      testName: 'Chi-Square Test of Independence',
      h0: 'Row and column variables are independent',
      h1: 'Row and column variables are associated (not independent)',
      alpha,
      tail: 'right',
      statistic: chi2,
      statLabel: 'χ²',
      df,
      criticalValue: crit,
      pValue: p,
      reject,
      interpretation: reject
        ? `Reject H₀: evidence suggests a statistically significant association between the two categorical variables (χ² = ${formatNumber(chi2, 4)}, df = ${df}).`
        : `Fail to reject H₀: insufficient evidence of an association between the two variables (χ² = ${formatNumber(chi2, 4)}, df = ${df}).`,
    },
    'chi2',
    df
  );

  base.steps.unshift({
    title: 'Expected Frequencies Eᵢⱼ = (Row Total × Column Total) / N',
    description: `Grand total N = ${formatNumber(total, 2)}. Degrees of freedom df = (${rows}−1)(${cols}−1) = ${df}.`,
    matrix: expected,
  });

  if (lowExpectedCount > 0) {
    base.status = 'warning';
    base.warnings.push(
      `${lowExpectedCount} expected cell(s) are below 5. The χ² approximation may be inaccurate; consider pooling categories or using an exact test.`
    );
  }
  return base;
}
