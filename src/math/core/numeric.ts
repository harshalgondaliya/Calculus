export const EPS = 1e-10;
export const DISPLAY_EPS = 1e-12;

export function normalizeZero(value: number, eps = DISPLAY_EPS): number {
  if (!Number.isFinite(value)) return value;
  return Math.abs(value) < eps ? 0 : value;
}

export function isClose(a: number, b: number, relTol = 1e-9, absTol = 1e-12): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
  return Math.abs(a - b) <= Math.max(absTol, relTol * Math.max(Math.abs(a), Math.abs(b)));
}

export function assertFinite(value: number, label = 'value'): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Invalid or non-finite ${label}.`);
  }
  return value;
}

export function formatNumber(value: number, precision = 6): string {
  if (Number.isNaN(value)) return 'Undefined';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '-∞';
  const cleaned = normalizeZero(value);
  if (cleaned === 0) return '0';
  const abs = Math.abs(cleaned);
  if (abs >= 1e9 || (abs > 0 && abs < 1e-6)) {
    return cleaned.toExponential(Math.max(2, Math.min(precision, 8)));
  }
  const fixed = cleaned.toFixed(precision);
  return fixed.replace(/\.?0+$/, '') || '0';
}

export function formatFixed(value: number, digits = 4): string {
  if (Number.isNaN(value)) return 'Undefined';
  if (!Number.isFinite(value)) return value > 0 ? '∞' : '-∞';
  const cleaned = normalizeZero(value);
  return cleaned.toFixed(digits);
}

/** Kahan compensated summation for numerical stability */
export function stableSum(values: readonly number[]): number {
  let sum = 0;
  let c = 0;
  for (let i = 0; i < values.length; i++) {
    const y = values[i] - c;
    const t = sum + y;
    c = t - sum - y;
    sum = t;
  }
  return sum;
}

export function parseNumberList(raw: string, label = 'values'): number[] {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error(`Please enter ${label}.`);
  }
  const tokens = trimmed.split(/[\s,;]+/).filter(Boolean);
  if (tokens.length === 0) {
    throw new Error(`Please enter valid ${label}.`);
  }
  if (tokens.length > 500) {
    throw new Error(`Too many ${label} (maximum 500 entries).`);
  }
  const nums: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.includes('/')) {
      const parts = t.split('/');
      if (parts.length !== 2) throw new Error(`Invalid fraction "${t}" in ${label}.`);
      const num = Number(parts[0]);
      const den = Number(parts[1]);
      if (!Number.isFinite(num) || !Number.isFinite(den) || Math.abs(den) < EPS) {
        throw new Error(`Invalid fraction "${t}" in ${label}.`);
      }
      nums.push(num / den);
    } else {
      const n = Number(t);
      if (!Number.isFinite(n)) {
        throw new Error(`Invalid number "${t}" in ${label}.`);
      }
      nums.push(n);
    }
  }
  return nums;
}

export function parseNumberInput(raw: string | number, label = 'value'): number {
  if (typeof raw === 'number') {
    return assertFinite(raw, label);
  }
  const t = raw.trim();
  if (!t) throw new Error(`Please enter ${label}.`);
  if (t.includes('/')) {
    const parts = t.split('/');
    if (parts.length !== 2) throw new Error(`Invalid fraction for ${label}.`);
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || Math.abs(den) < EPS) {
      throw new Error(`Invalid fraction for ${label}.`);
    }
    return num / den;
  }
  const n = Number(t);
  if (!Number.isFinite(n)) throw new Error(`Invalid number for ${label}.`);
  return n;
}

export function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error('Factorial requires a non-negative integer.');
  }
  if (n > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/** Log-Gamma via Lanczos approximation (accurate to ~15 digits) */
export function logGamma(z: number): number {
  const g = 7;
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  z -= 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

export function gamma(z: number): number {
  return Math.exp(logGamma(z));
}

export function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b);
}

export function errorMetrics(exact: number, approx: number) {
  const absolute = Math.abs(exact - approx);
  const relative = Math.abs(exact) > EPS ? absolute / Math.abs(exact) : NaN;
  const percent = Number.isFinite(relative) ? relative * 100 : NaN;
  return { absolute, relative, percent };
}

/** Seeded PRNG (Mulberry32) for reproducible quizzes & simulations */
export function createRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomNormal(rng: () => number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function toLatexMatrix(M: readonly (readonly number[])[], precision = 4, augCol?: number): string {
  const rows = M.map((row) =>
    row.map((v) => formatNumber(v, precision)).join(' & ')
  );
  if (augCol !== undefined && augCol > 0 && M[0] && augCol < M[0].length) {
    const leftSpec = 'c'.repeat(augCol);
    const rightSpec = 'c'.repeat(M[0].length - augCol);
    return `\\left[\\begin{array}{${leftSpec}|${rightSpec}}${rows.join(' \\\\ ')}\\end{array}\\right]`;
  }
  return `\\begin{bmatrix}${rows.join(' \\\\ ')}\\end{bmatrix}`;
}

export function toLatexVector(v: readonly number[], precision = 4): string {
  return `\\begin{bmatrix}${v.map((x) => formatNumber(x, precision)).join(' \\\\ ')}\\end{bmatrix}`;
}
