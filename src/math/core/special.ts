/**
 * High-precision special mathematical functions for probability & statistics.
 * Independently implemented (erf, regularized incomplete gamma, regularized incomplete beta,
 * inverse normal CDF via Acklam's rational approximation, inverse t/chi2 via bisection).
 */

import { logGamma } from './numeric';

/** Error function erf(x) — Abramowitz & Stegun 7.1.26, max error < 1.5e-7 */
export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
  return sign * y;
}

export function normalPDF(x: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) throw new Error('Standard deviation must be positive.');
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export function normalCDF(x: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) throw new Error('Standard deviation must be positive.');
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

/** Inverse standard normal CDF (Acklam's algorithm, error < 1.15e-9) */
export function normalInvCDF(p: number, mu = 0, sigma = 1): number {
  if (sigma <= 0) throw new Error('Standard deviation must be positive.');
  if (p <= 0 || p >= 1) {
    if (p === 0) return -Infinity;
    if (p === 1) return Infinity;
    throw new Error('Probability p must be between 0 and 1.');
  }
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let q: number;
  let z: number;
  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p));
    z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= pHigh) {
    q = p - 0.5;
    const r = q * q;
    z = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    q = Math.sqrt(-2 * Math.log(1 - p));
    z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  return mu + sigma * z;
}

/** Lower regularized incomplete gamma P(a, x) */
export function regGammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  if (a <= 0) return NaN;
  if (x < a + 1) {
    // Series expansion
    let ap = a;
    let sum = 1 / a;
    let del = sum;
    for (let n = 1; n <= 300; n++) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-13) break;
    }
    return Math.min(1, Math.max(0, sum * Math.exp(-x + a * Math.log(x) - logGamma(a))));
  }
  return 1 - regGammaQ(a, x);
}

/** Upper regularized incomplete gamma Q(a, x) via continued fraction */
export function regGammaQ(a: number, x: number): number {
  if (x <= 0) return 1;
  if (x < a + 1) return 1 - regGammaP(a, x);
  const FPMIN = 1e-300;
  let b = x + 1 - a;
  let c = 1 / FPMIN;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 300; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-13) break;
  }
  return Math.min(1, Math.max(0, Math.exp(-x + a * Math.log(x) - logGamma(a)) * h));
}

function betaCF(a: number, b: number, x: number): number {
  const MAXIT = 300;
  const EPS = 1e-13;
  const FPMIN = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

/** Regularized incomplete beta I_x(a, b) */
export function regBetaI(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betaCF(a, b, x)) / a;
  }
  return 1 - (bt * betaCF(b, a, 1 - x)) / b;
}

export function tPDF(t: number, df: number): number {
  if (df <= 0) throw new Error('Degrees of freedom must be positive.');
  const coef = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI);
  return coef * Math.pow(1 + (t * t) / df, -(df + 1) / 2);
}

export function tCDF(t: number, df: number): number {
  if (df <= 0) throw new Error('Degrees of freedom must be positive.');
  if (t === 0) return 0.5;
  const x = df / (df + t * t);
  const ib = 0.5 * regBetaI(x, df / 2, 0.5);
  return t > 0 ? 1 - ib : ib;
}

export function chi2PDF(x: number, df: number): number {
  if (df <= 0) throw new Error('Degrees of freedom must be positive.');
  if (x < 0) return 0;
  if (x === 0) return df === 2 ? 0.5 : df < 2 ? Infinity : 0;
  return Math.exp((df / 2 - 1) * Math.log(x) - x / 2 - (df / 2) * Math.log(2) - logGamma(df / 2));
}

export function chi2CDF(x: number, df: number): number {
  if (df <= 0) throw new Error('Degrees of freedom must be positive.');
  if (x <= 0) return 0;
  return regGammaP(df / 2, x / 2);
}

export function fPDF(x: number, d1: number, d2: number): number {
  if (d1 <= 0 || d2 <= 0) throw new Error('Degrees of freedom must be positive.');
  if (x <= 0) return 0;
  const num = (d1 / 2) * Math.log(d1) + (d2 / 2) * Math.log(d2) + (d1 / 2 - 1) * Math.log(x);
  const den = ((d1 + d2) / 2) * Math.log(d1 * x + d2) + logGamma(d1 / 2) + logGamma(d2 / 2) - logGamma((d1 + d2) / 2);
  return Math.exp(num - den);
}

export function fCDF(x: number, d1: number, d2: number): number {
  if (d1 <= 0 || d2 <= 0) throw new Error('Degrees of freedom must be positive.');
  if (x <= 0) return 0;
  return regBetaI((d1 * x) / (d1 * x + d2), d1 / 2, d2 / 2);
}

/** Generic monotone quantile solver by bisection */
function bisectQuantile(cdf: (x: number) => number, p: number, lo: number, hi: number): number {
  if (p <= 0 || p >= 1) throw new Error('Probability p must be strictly between 0 and 1.');
  let a = lo;
  let b = hi;
  while (cdf(b) < p && b < 1e8) b *= 2;
  while (cdf(a) > p && a > -1e8) a *= 2;
  for (let i = 0; i < 100; i++) {
    const mid = (a + b) / 2;
    if (cdf(mid) < p) a = mid;
    else b = mid;
    if (Math.abs(b - a) < 1e-10 * Math.max(1, Math.abs(mid))) break;
  }
  return (a + b) / 2;
}

export function tInvCDF(p: number, df: number): number {
  if (p === 0.5) return 0;
  return bisectQuantile((x) => tCDF(x, df), p, -10, 10);
}

export function chi2InvCDF(p: number, df: number): number {
  return bisectQuantile((x) => chi2CDF(x, df), p, 0, Math.max(10, df * 3));
}

export function fInvCDF(p: number, d1: number, d2: number): number {
  return bisectQuantile((x) => fCDF(x, d1, d2), p, 0, 10);
}
