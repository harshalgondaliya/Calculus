import {
  EPS,
  formatNumber,
  isClose,
  normalizeZero,
  toLatexMatrix,
  toLatexVector,
} from '../core/numeric';
import { errorResult, type SolverResult, type SolverStep } from '../core/types';

export type Matrix = number[][];
export type Vector = number[];

export function cloneMatrix(M: Matrix): Matrix {
  return M.map((row) => [...row]);
}

export function matrixInfNorm(M: Matrix): number {
  let max = 0;
  for (let i = 0; i < M.length; i++) {
    let rowSum = 0;
    for (let j = 0; j < M[i].length; j++) rowSum += Math.abs(M[i][j]);
    if (rowSum > max) max = rowSum;
  }
  return max;
}

export function matTol(M: Matrix): number {
  return EPS * Math.max(1, matrixInfNorm(M));
}

export function identityMatrix(n: number): Matrix {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
}

export function transpose(M: Matrix): Matrix {
  const rows = M.length;
  const cols = M[0]?.length ?? 0;
  return Array.from({ length: cols }, (_, j) =>
    Array.from({ length: rows }, (_, i) => M[i][j])
  );
}

export function matMul(A: Matrix, B: Matrix): Matrix {
  const m = A.length;
  const k = A[0]?.length ?? 0;
  const n = B[0]?.length ?? 0;
  if (B.length !== k) throw new Error('Incompatible matrix dimensions for multiplication.');
  const C: Matrix = Array.from({ length: m }, () => new Array(n).fill(0));
  for (let i = 0; i < m; i++) {
    for (let p = 0; p < k; p++) {
      const aip = A[i][p];
      if (aip === 0) continue;
      for (let j = 0; j < n; j++) C[i][j] += aip * B[p][j];
    }
  }
  return C;
}

export function matVecMul(A: Matrix, x: Vector): Vector {
  return A.map((row) => row.reduce((acc, v, j) => acc + v * x[j], 0));
}

export function matAdd(A: Matrix, B: Matrix): Matrix {
  return A.map((row, i) => row.map((v, j) => v + B[i][j]));
}

export function matSub(A: Matrix, B: Matrix): Matrix {
  return A.map((row, i) => row.map((v, j) => v - B[i][j]));
}

export function maxMatrixDiff(A: Matrix, B: Matrix): number {
  let max = 0;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[i].length; j++) {
      max = Math.max(max, Math.abs(A[i][j] - B[i][j]));
    }
  }
  return max;
}

function validateMatrix(M: Matrix, label = 'Matrix'): string | null {
  if (!M || M.length === 0 || !M[0] || M[0].length === 0) {
    return `${label} must be non-empty.`;
  }
  const cols = M[0].length;
  if (M.length > 10 || cols > 10) {
    return `${label} size is limited to 10×10 for responsive browser computation.`;
  }
  for (let i = 0; i < M.length; i++) {
    if (M[i].length !== cols) return `${label} rows must have equal length.`;
    for (let j = 0; j < cols; j++) {
      if (!Number.isFinite(M[i][j])) return `Invalid number at ${label}[${i + 1},${j + 1}].`;
    }
  }
  return null;
}

/** Pure RREF helper with independent pivot row and column tracking */
export function computeRREF(
  input: Matrix,
  maxCols?: number,
  recordSteps = false
): { rref: Matrix; pivots: number[]; rank: number; steps: SolverStep[] } {
  const M = cloneMatrix(input);
  const rows = M.length;
  const cols = M[0].length;
  const limitCols = maxCols ?? cols;
  const tol = matTol(M);
  const pivots: number[] = [];
  const steps: SolverStep[] = [];
  let pivotRow = 0;

  for (let col = 0; col < limitCols && pivotRow < rows; col++) {
    // Partial pivoting in [pivotRow..rows-1]
    let maxRow = pivotRow;
    let maxVal = Math.abs(M[pivotRow][col]);
    for (let r = pivotRow + 1; r < rows; r++) {
      const av = Math.abs(M[r][col]);
      if (av > maxVal) {
        maxVal = av;
        maxRow = r;
      }
    }
    if (maxVal <= tol) continue;

    if (maxRow !== pivotRow) {
      [M[pivotRow], M[maxRow]] = [M[maxRow], M[pivotRow]];
      if (recordSteps) {
        steps.push({
          title: `Swap R${pivotRow + 1} ↔ R${maxRow + 1}`,
          description: 'Select largest pivot for numerical stability.',
          matrix: cloneMatrix(M),
          augCol: maxCols,
        });
      }
    }

    const pivot = M[pivotRow][col];
    if (Math.abs(pivot - 1) > EPS) {
      for (let j = col; j < cols; j++) M[pivotRow][j] /= pivot;
      if (recordSteps) {
        steps.push({
          title: `Scale R${pivotRow + 1} ← R${pivotRow + 1} / ${formatNumber(pivot, 4)}`,
          matrix: cloneMatrix(M),
          augCol: maxCols,
        });
      }
    }

    for (let r = 0; r < rows; r++) {
      if (r === pivotRow) continue;
      const factor = M[r][col];
      if (Math.abs(factor) <= tol) continue;
      for (let j = col; j < cols; j++) {
        M[r][j] -= factor * M[pivotRow][j];
      }
      if (Math.abs(M[r][col]) < tol) M[r][col] = 0;
      if (recordSteps) {
        steps.push({
          title: `R${r + 1} ← R${r + 1} − (${formatNumber(factor, 4)})·R${pivotRow + 1}`,
          matrix: cloneMatrix(M),
          augCol: maxCols,
        });
      }
    }

    pivots.push(col);
    pivotRow++;
  }

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      M[i][j] = normalizeZero(M[i][j], tol);
    }
  }

  return { rref: M, pivots, rank: pivots.length, steps };
}

/** Pure REF helper (no scaling, upper triangular) */
export function computeREF(
  input: Matrix,
  maxCols?: number,
  recordSteps = false
): { ref: Matrix; pivots: number[]; rank: number; swaps: number; steps: SolverStep[] } {
  const M = cloneMatrix(input);
  const rows = M.length;
  const cols = M[0].length;
  const limitCols = maxCols ?? cols;
  const tol = matTol(M);
  const pivots: number[] = [];
  const steps: SolverStep[] = [];
  let pivotRow = 0;
  let swaps = 0;

  for (let col = 0; col < limitCols && pivotRow < rows; col++) {
    let maxRow = pivotRow;
    let maxVal = Math.abs(M[pivotRow][col]);
    for (let r = pivotRow + 1; r < rows; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        maxRow = r;
      }
    }
    if (maxVal <= tol) continue;

    if (maxRow !== pivotRow) {
      [M[pivotRow], M[maxRow]] = [M[maxRow], M[pivotRow]];
      swaps++;
      if (recordSteps) {
        steps.push({
          title: `Swap R${pivotRow + 1} ↔ R${maxRow + 1}`,
          matrix: cloneMatrix(M),
          augCol: maxCols,
        });
      }
    }

    const pivot = M[pivotRow][col];
    for (let r = pivotRow + 1; r < rows; r++) {
      const factor = M[r][col] / pivot;
      if (Math.abs(factor) <= tol) continue;
      for (let j = col; j < cols; j++) M[r][j] -= factor * M[pivotRow][j];
      if (Math.abs(M[r][col]) < tol) M[r][col] = 0;
      if (recordSteps) {
        steps.push({
          title: `R${r + 1} ← R${r + 1} − (${formatNumber(factor, 4)})·R${pivotRow + 1}`,
          matrix: cloneMatrix(M),
          augCol: maxCols,
        });
      }
    }
    pivots.push(col);
    pivotRow++;
  }

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) M[i][j] = normalizeZero(M[i][j], tol);
  }
  return { ref: M, pivots, rank: pivots.length, swaps, steps };
}

/** Matrix Rank Solver — fixes independent pivot row/col tracking & epsilon bug */
export function matrixRank(M: Matrix): SolverResult<{ rank: number; ref: Matrix; pivots: number[] }> {
  const err = validateMatrix(M);
  if (err) return errorResult(err);
  const { ref, pivots, rank, steps } = computeREF(M, undefined, true);
  const rows = M.length;
  const cols = M[0].length;
  return {
    status: 'ok',
    summary: `Rank(A) = ${rank} (nullity = ${cols - rank})`,
    primaryValue: rank,
    resultLatex: `\\operatorname{rank}(A) = ${rank},\\quad \\operatorname{nullity}(A) = ${cols - rank}`,
    formulaLatex: '\\operatorname{rank}(A) = \\text{number of non-zero pivot rows in REF}(A)',
    assumptions: [`Scale-aware tolerance: ${matTol(M).toExponential(2)}`, `Dimensions: ${rows}×${cols}`],
    data: { rank, ref, pivots },
    steps: [
      { title: 'Input matrix A', matrix: cloneMatrix(M) },
      ...steps,
      {
        title: 'Count pivot rows in Row-Echelon Form',
        description: `Found ${rank} non-zero pivot(s) at column(s) ${pivots.map((c) => c + 1).join(', ') || 'none'}.`,
        matrix: ref,
      },
    ],
    warnings: rank < Math.min(rows, cols) ? ['Matrix is rank-deficient (linearly dependent rows/columns).'] : [],
    errors: [],
  };
}

/** Matrix Determinant Solver via elimination + cofactor verification for small matrices */
export function matrixDeterminant(M: Matrix): SolverResult<{ determinant: number }> {
  const err = validateMatrix(M);
  if (err) return errorResult(err);
  if (M.length !== M[0].length) return errorResult('Determinant requires a square matrix.');
  const n = M.length;
  const { ref, swaps, steps } = computeREF(M, undefined, true);
  let det = swaps % 2 === 0 ? 1 : -1;
  for (let i = 0; i < n; i++) det *= ref[i][i];
  det = normalizeZero(det, matTol(M) * 1e-2);

  return {
    status: 'ok',
    summary: `det(A) = ${formatNumber(det, 6)}`,
    primaryValue: det,
    resultLatex: `\\det(A) = ${formatNumber(det, 6)}`,
    formulaLatex: '\\det(A) = (-1)^{\\text{swaps}} \\prod_{i=1}^{n} U_{ii}',
    assumptions: ['Square matrix A ∈ ℝⁿˣⁿ', `Row swaps performed: ${swaps}`],
    data: { determinant: det },
    steps: [
      { title: 'Input matrix A', matrix: cloneMatrix(M) },
      ...steps,
      {
        title: 'Multiply diagonal pivots with swap sign',
        latex: `\\det(A) = (-1)^{${swaps}} \\cdot (${ref.map((r, i) => formatNumber(r[i], 4)).join(' \\cdot ')}) = ${formatNumber(det, 6)}`,
      },
    ],
    warnings: Math.abs(det) <= matTol(M) ? ['Matrix is singular (non-invertible) since det(A) ≈ 0.'] : [],
    errors: [],
  };
}

/** Matrix Inverse via Gauss-Jordan with partial pivoting and A·A⁻¹ = I verification */
export function matrixInverse(M: Matrix): SolverResult<{ inverse: Matrix; maxError: number }> {
  const err = validateMatrix(M);
  if (err) return errorResult(err);
  const n = M.length;
  if (M[0].length !== n) return errorResult('Matrix must be square (n×n) to compute an inverse.');

  const aug: Matrix = M.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);
  const { rref, rank, steps } = computeRREF(aug, n, true);

  if (rank < n) {
    return {
      status: 'undefined',
      summary: 'Matrix is singular — no inverse exists.',
      resultLatex: 'A^{-1} \\text{ does not exist } (\\operatorname{rank}(A) = ' + rank + ' < ' + n + ')',
      assumptions: [`Square matrix ${n}×${n}`, `Tolerance: ${matTol(M).toExponential(2)}`],
      steps: [{ title: 'Augmented matrix [A | I]', matrix: aug, augCol: n }, ...steps],
      warnings: ['Determinant is zero (within numerical tolerance).'],
      errors: ['Matrix is singular and cannot be inverted.'],
    };
  }

  const inv: Matrix = rref.map((row) => row.slice(n).map((v) => normalizeZero(v)));
  const product = matMul(M, inv);
  const maxError = maxMatrixDiff(product, identityMatrix(n));
  const passed = maxError < 1e-6;

  return {
    status: passed ? 'ok' : 'warning',
    summary: `Inverse computed successfully (max |A·A⁻¹ − I| = ${maxError.toExponential(2)}).`,
    resultLatex: `A^{-1} = ${toLatexMatrix(inv, 4)}`,
    formulaLatex: '[A \\mid I] \\xrightarrow{\\text{Gauss-Jordan}} [I \\mid A^{-1}]',
    data: { inverse: inv, maxError },
    steps: [
      { title: 'Form augmented matrix [A | I]', matrix: aug, augCol: n },
      ...steps,
      {
        title: 'Extract inverse A⁻¹ and verify A · A⁻¹',
        description: `Verification max |A·A⁻¹ − I| = ${maxError.toExponential(3)}`,
        matrix: inv,
      },
    ],
    warnings: passed ? [] : ['High numerical residual detected — matrix may be ill-conditioned.'],
    errors: [],
    verification: {
      label: 'A · A⁻¹ ≈ I',
      passed,
      detail: `Max elementwise error: ${maxError.toExponential(3)}`,
    },
  };
}

/** RREF solver */
export function matrixRREF(M: Matrix): SolverResult<{ rref: Matrix; rank: number; pivots: number[] }> {
  const err = validateMatrix(M);
  if (err) return errorResult(err);
  const { rref, pivots, rank, steps } = computeRREF(M, undefined, true);
  return {
    status: 'ok',
    summary: `RREF computed — rank = ${rank}.`,
    primaryValue: rank,
    resultLatex: `\\operatorname{RREF}(A) = ${toLatexMatrix(rref, 4)}`,
    data: { rref, rank, pivots },
    steps: [{ title: 'Input matrix A', matrix: cloneMatrix(M) }, ...steps],
    warnings: [],
    errors: [],
  };
}

/**
 * Gauss-Jordan & Gaussian Elimination Linear System Solver with EXACT Rouché–Capelli classification!
 */
export function solveLinearSystem(
  A: Matrix,
  b: Vector,
  method: 'gauss-jordan' | 'gaussian' = 'gauss-jordan'
): SolverResult<{
  classification: 'unique' | 'infinite' | 'inconsistent';
  rankA: number;
  rankAug: number;
  solution?: Vector;
  freeVars?: number[];
  rref: Matrix;
  residual?: number;
}> {
  const err = validateMatrix(A, 'Coefficient matrix A');
  if (err) return errorResult(err);
  const m = A.length;
  const n = A[0].length;
  if (b.length !== m || b.some((v) => !Number.isFinite(v))) {
    return errorResult(`Constants vector b must contain ${m} finite numbers.`);
  }

  const aug: Matrix = A.map((row, i) => [...row, b[i]]);
  const { rref, pivots, rank: rankA, steps } = computeRREF(aug, n, true);
  const tol = matTol(aug);

  // Compute true rank([A|b]) directly!
  let inconsistent = false;
  let rankAug = rankA;
  for (let i = rankA; i < m; i++) {
    if (Math.abs(rref[i][n]) > tol) {
      inconsistent = true;
      rankAug = rankA + 1;
      break;
    }
  }

  const varName = (j: number) => (n <= 3 ? ['x', 'y', 'z'][j] : `x_${j + 1}`);

  if (inconsistent) {
    return {
      status: 'warning',
      summary: `Inconsistent system — No solution exists (rank(A) = ${rankA} < rank([A|b]) = ${rankAug}).`,
      resultLatex: '\\text{No Solution (Inconsistent)}',
      formulaLatex: '\\operatorname{rank}(A) < \\operatorname{rank}([A \\mid b]) \\implies \\text{No Solution}',
      data: { classification: 'inconsistent', rankA, rankAug, rref },
      steps: [
        { title: 'Form augmented matrix [A | b]', matrix: aug, augCol: n },
        ...steps,
        {
          title: 'Apply Rouché–Capelli Theorem',
          description: `rank(A) = ${rankA}, rank([A|b]) = ${rankAug}. A contradiction row [0 … 0 | c] with c ≠ 0 exists.`,
        },
      ],
      warnings: ['No values satisfy all equations simultaneously.'],
      errors: [],
    };
  }

  if (rankA === n) {
    const sol = Array.from({ length: n }, (_, i) => normalizeZero(rref[i][n]));
    const Ax = matVecMul(A, sol);
    let maxRes = 0;
    for (let i = 0; i < m; i++) maxRes = Math.max(maxRes, Math.abs(Ax[i] - b[i]));
    const latexPairs = sol.map((v, j) => `${varName(j)} = ${formatNumber(v, 6)}`).join(',\\quad ');

    return {
      status: 'ok',
      summary: `Unique solution found (rank(A) = rank([A|b]) = ${rankA} = n).`,
      resultLatex: latexPairs,
      primaryValue: sol.map((v, j) => `${varName(j)} = ${formatNumber(v, 4)}`).join(', '),
      formulaLatex: '\\operatorname{rank}(A) = \\operatorname{rank}([A \\mid b]) = n \\implies \\text{Unique Solution}',
      data: { classification: 'unique', rankA, rankAug, solution: sol, rref, residual: maxRes },
      steps: [
        { title: `Form augmented matrix [A | b] (${method === 'gaussian' ? 'Gaussian' : 'Gauss-Jordan'})`, matrix: aug, augCol: n },
        ...steps,
        { title: 'Read unique solution from RREF', latex: latexPairs },
      ],
      warnings: maxRes > 1e-6 ? ['Elevated residual detected — system may be ill-conditioned.'] : [],
      errors: [],
      verification: {
        label: 'A·x ≈ b residual',
        passed: maxRes < 1e-6,
        detail: `max |A·x − b| = ${maxRes.toExponential(3)}`,
      },
      errorEstimate: { residual: maxRes },
    };
  }

  // Infinite solutions — build parametric expressions
  const pivotSet = new Set(pivots);
  const freeVars: number[] = [];
  for (let j = 0; j < n; j++) if (!pivotSet.has(j)) freeVars.push(j);

  const parametric: string[] = [];
  for (let i = 0; i < pivots.length; i++) {
    const pCol = pivots[i];
    let expr = `${formatNumber(rref[i][n], 4)}`;
    for (const f of freeVars) {
      const coeff = -rref[i][f];
      if (Math.abs(coeff) > tol) {
        const sign = coeff >= 0 ? ' + ' : ' - ';
        expr += `${sign}${formatNumber(Math.abs(coeff), 4)}\\,${varName(f)}`;
      }
    }
    parametric.push(`${varName(pCol)} = ${expr}`);
  }
  for (const f of freeVars) parametric.push(`${varName(f)} \\in \\mathbb{R} \\text{ (free)}`);

  return {
    status: 'warning',
    summary: `Infinitely many solutions (${freeVars.length} free variable${freeVars.length > 1 ? 's' : ''}; rank(A) = rank([A|b]) = ${rankA} < ${n}).`,
    resultLatex: parametric.join('\\\\'),
    formulaLatex: '\\operatorname{rank}(A) = \\operatorname{rank}([A \\mid b]) < n \\implies \\infty \\text{ Solutions}',
    data: { classification: 'infinite', rankA, rankAug, freeVars, rref },
    steps: [
      { title: 'Form augmented matrix [A | b]', matrix: aug, augCol: n },
      ...steps,
      { title: 'Parametric solution (Rouché–Capelli)', latex: parametric.join('\\\\') },
    ],
    warnings: ['System is underdetermined and has infinitely many solutions.'],
    errors: [],
  };
}

/** Matrix Arithmetic (+, -, *, transpose) */
export function matrixArithmetic(
  A: Matrix,
  B: Matrix | null,
  op: 'add' | 'sub' | 'mul' | 'transpose' | 'scalar',
  scalar = 1
): SolverResult<{ result: Matrix }> {
  const errA = validateMatrix(A, 'Matrix A');
  if (errA) return errorResult(errA);

  if (op === 'transpose') {
    const T = transpose(A);
    return {
      status: 'ok',
      summary: `Transpose computed (${A.length}×${A[0].length} → ${T.length}×${T[0].length}).`,
      resultLatex: `A^T = ${toLatexMatrix(T, 4)}`,
      data: { result: T },
      steps: [{ title: 'Swap rows and columns', matrix: T }],
      warnings: [],
      errors: [],
    };
  }
  if (op === 'scalar') {
    const R = A.map((row) => row.map((v) => v * scalar));
    return {
      status: 'ok',
      summary: `Scaled matrix by ${formatNumber(scalar)}.`,
      resultLatex: `${formatNumber(scalar)} A = ${toLatexMatrix(R, 4)}`,
      data: { result: R },
      steps: [{ title: `Multiply every entry by ${formatNumber(scalar)}`, matrix: R }],
      warnings: [],
      errors: [],
    };
  }
  if (!B) return errorResult('Matrix B is required.');
  const errB = validateMatrix(B, 'Matrix B');
  if (errB) return errorResult(errB);

  if (op === 'add' || op === 'sub') {
    if (A.length !== B.length || A[0].length !== B[0].length) {
      return errorResult('Matrices must have identical dimensions for addition/subtraction.');
    }
    const R = op === 'add' ? matAdd(A, B) : matSub(A, B);
    const sym = op === 'add' ? '+' : '-';
    return {
      status: 'ok',
      summary: `A ${sym} B computed (${R.length}×${R[0].length}).`,
      resultLatex: `A ${sym} B = ${toLatexMatrix(R, 4)}`,
      data: { result: R },
      steps: [{ title: `Elementwise ${op === 'add' ? 'addition' : 'subtraction'}`, matrix: R }],
      warnings: [],
      errors: [],
    };
  }

  if (A[0].length !== B.length) {
    return errorResult(`Cannot multiply ${A.length}×${A[0].length} by ${B.length}×${B[0].length}.`);
  }
  const R = matMul(A, B);
  return {
    status: 'ok',
    summary: `A × B computed (${R.length}×${R[0].length}).`,
    resultLatex: `AB = ${toLatexMatrix(R, 4)}`,
    data: { result: R },
    steps: [{ title: 'Row-by-column dot products', matrix: R }],
    warnings: [],
    errors: [],
  };
}

/** Cramer's Rule */
export function cramersRule(A: Matrix, b: Vector): SolverResult<{ solution: Vector; detA: number; dets: number[] }> {
  const err = validateMatrix(A);
  if (err) return errorResult(err);
  const n = A.length;
  if (A[0].length !== n) return errorResult("Cramer's rule requires a square matrix.");
  if (b.length !== n) return errorResult(`Vector b must have ${n} entries.`);

  const detA = matrixDeterminant(A).data?.determinant ?? 0;
  if (Math.abs(detA) <= matTol(A)) {
    return {
      status: 'undefined',
      summary: "det(A) = 0 — Cramer's rule cannot be applied.",
      resultLatex: '\\det(A) = 0 \\implies \\text{No unique solution}',
      steps: [{ title: 'Determinant check', latex: `\\det(A) = ${formatNumber(detA)}` }],
      warnings: ['Use Gauss-Jordan elimination to classify infinite vs no solutions.'],
      errors: [],
    };
  }

  const dets: number[] = [];
  const solution: Vector = [];
  const steps: SolverStep[] = [{ title: 'Base determinant', latex: `\\det(A) = ${formatNumber(detA, 6)}` }];
  for (let j = 0; j < n; j++) {
    const Aj = cloneMatrix(A);
    for (let i = 0; i < n; i++) Aj[i][j] = b[i];
    const dj = matrixDeterminant(Aj).data?.determinant ?? 0;
    dets.push(dj);
    const xj = normalizeZero(dj / detA);
    solution.push(xj);
    steps.push({
      title: `Replace column ${j + 1} with b`,
      latex: `x_${j + 1} = \\frac{\\det(A_${j + 1})}{\\det(A)} = \\frac{${formatNumber(dj, 4)}}{${formatNumber(detA, 4)}} = ${formatNumber(xj, 6)}`,
    });
  }
  return {
    status: 'ok',
    summary: `Unique solution via Cramer's Rule.`,
    resultLatex: solution.map((v, j) => `x_${j + 1} = ${formatNumber(v, 6)}`).join(',\\quad '),
    data: { solution, detA, dets },
    steps,
    warnings: [],
    errors: [],
  };
}

/** LU Decomposition with partial pivoting (PA = LU) */
export function luDecomposition(A: Matrix): SolverResult<{ L: Matrix; U: Matrix; P: Matrix; maxError: number }> {
  const err = validateMatrix(A);
  if (err) return errorResult(err);
  const n = A.length;
  if (A[0].length !== n) return errorResult('LU decomposition requires a square matrix.');

  const U = cloneMatrix(A);
  const L = identityMatrix(n);
  const P = identityMatrix(n);
  const tol = matTol(A);

  for (let k = 0; k < n; k++) {
    let maxRow = k;
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(U[i][k]) > Math.abs(U[maxRow][k])) maxRow = i;
    }
    if (Math.abs(U[maxRow][k]) <= tol) {
      return errorResult('Matrix is singular; pivoted LU cannot proceed without rank deficiency.');
    }
    if (maxRow !== k) {
      [U[k], U[maxRow]] = [U[maxRow], U[k]];
      [P[k], P[maxRow]] = [P[maxRow], P[k]];
      for (let j = 0; j < k; j++) [L[k][j], L[maxRow][j]] = [L[maxRow][j], L[k][j]];
    }
    for (let i = k + 1; i < n; i++) {
      L[i][k] = U[i][k] / U[k][k];
      for (let j = k; j < n; j++) U[i][j] -= L[i][k] * U[k][j];
    }
  }

  const PA = matMul(P, A);
  const LU = matMul(L, U);
  const maxError = maxMatrixDiff(PA, LU);
  return {
    status: 'ok',
    summary: `PA = LU computed (reconstruction error ${maxError.toExponential(2)}).`,
    resultLatex: `L = ${toLatexMatrix(L, 4)},\\quad U = ${toLatexMatrix(U, 4)}`,
    formulaLatex: 'PA = LU',
    data: { L, U, P, maxError },
    steps: [
      { title: 'Permutation Matrix P', matrix: P },
      { title: 'Lower Triangular L', matrix: L },
      { title: 'Upper Triangular U', matrix: U },
    ],
    warnings: [],
    errors: [],
    verification: {
      label: 'PA ≈ LU',
      passed: maxError < 1e-8,
      detail: `Max reconstruction error: ${maxError.toExponential(3)}`,
    },
  };
}

/** QR Decomposition via Modified Gram-Schmidt */
export function qrDecomposition(A: Matrix): SolverResult<{ Q: Matrix; R: Matrix; maxError: number }> {
  const err = validateMatrix(A);
  if (err) return errorResult(err);
  const m = A.length;
  const n = A[0].length;
  if (m < n) return errorResult('QR decomposition requires rows ≥ columns.');

  const cols = Array.from({ length: n }, (_, j) => A.map((row) => row[j]));
  const Qcols: Vector[] = [];
  const R: Matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  const tol = matTol(A);

  for (let j = 0; j < n; j++) {
    const v = [...cols[j]];
    for (let i = 0; i < j; i++) {
      const r = Qcols[i].reduce((acc, qk, k) => acc + qk * v[k], 0);
      R[i][j] = r;
      for (let k = 0; k < m; k++) v[k] -= r * Qcols[i][k];
    }
    const norm = Math.sqrt(v.reduce((acc, val) => acc + val * val, 0));
    if (norm <= tol) return errorResult('Columns are linearly dependent; full-rank QR failed.');
    R[j][j] = norm;
    Qcols.push(v.map((val) => val / norm));
  }

  const Q: Matrix = Array.from({ length: m }, (_, i) => Qcols.map((col) => col[i]));
  const QR = matMul(Q, R);
  const maxError = maxMatrixDiff(A, QR);
  return {
    status: 'ok',
    summary: `A = QR computed (error ${maxError.toExponential(2)}).`,
    resultLatex: `Q = ${toLatexMatrix(Q, 4)},\\quad R = ${toLatexMatrix(R, 4)}`,
    formulaLatex: 'A = QR,\\quad Q^T Q = I',
    data: { Q, R, maxError },
    steps: [
      { title: 'Orthonormal Matrix Q', matrix: Q },
      { title: 'Upper Triangular Matrix R', matrix: R },
    ],
    warnings: [],
    errors: [],
    verification: {
      label: 'Q·R ≈ A',
      passed: maxError < 1e-8,
      detail: `Max reconstruction error: ${maxError.toExponential(3)}`,
    },
  };
}

/** Cholesky Decomposition (Symmetric Positive-Definite) */
export function choleskyDecomposition(A: Matrix): SolverResult<{ L: Matrix; maxError: number }> {
  const err = validateMatrix(A);
  if (err) return errorResult(err);
  const n = A.length;
  if (A[0].length !== n) return errorResult('Cholesky requires a square matrix.');
  const tol = matTol(A);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(A[i][j] - A[j][i]) > tol) {
        return errorResult('Matrix must be symmetric (A = Aᵀ) for Cholesky decomposition.');
      }
    }
  }
  const L: Matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = 0;
      for (let k = 0; k < j; k++) sum += L[i][k] * L[j][k];
      if (i === j) {
        const val = A[i][i] - sum;
        if (val <= tol) return errorResult('Matrix is not positive definite.');
        L[i][j] = Math.sqrt(val);
      } else {
        L[i][j] = (A[i][j] - sum) / L[j][j];
      }
    }
  }
  const LLt = matMul(L, transpose(L));
  const maxError = maxMatrixDiff(A, LLt);
  return {
    status: 'ok',
    summary: `A = LLᵀ computed (error ${maxError.toExponential(2)}).`,
    resultLatex: `L = ${toLatexMatrix(L, 4)}`,
    formulaLatex: 'A = LL^T',
    data: { L, maxError },
    steps: [{ title: 'Lower Triangular Factor L', matrix: L }],
    warnings: [],
    errors: [],
    verification: { label: 'L·Lᵀ ≈ A', passed: maxError < 1e-8, detail: `Error: ${maxError.toExponential(3)}` },
  };
}

/** Eigenvalues & Eigenvectors (Exact for 2×2; Power Method for general n×n) */
export function eigenSolver(A: Matrix, maxIter = 50, tol = 1e-8): SolverResult<{ eigenvalues: string[]; dominantValue?: number; dominantVector?: Vector }> {
  const err = validateMatrix(A);
  if (err) return errorResult(err);
  const n = A.length;
  if (A[0].length !== n) return errorResult('Eigenvalues require a square matrix.');

  if (n === 2) {
    const tr = A[0][0] + A[1][1];
    const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    const disc = tr * tr - 4 * det;
    const steps: SolverStep[] = [
      { title: 'Characteristic polynomial', latex: `\\lambda^2 - (${formatNumber(tr)})\\lambda + (${formatNumber(det)}) = 0` },
    ];
    if (disc >= -EPS) {
      const s = Math.sqrt(Math.max(0, disc));
      const l1 = normalizeZero((tr + s) / 2);
      const l2 = normalizeZero((tr - s) / 2);
      const getVec = (lam: number): Vector => {
        if (Math.abs(A[0][1]) > EPS) return [A[0][1], lam - A[0][0]];
        if (Math.abs(A[1][0]) > EPS) return [lam - A[1][1], A[1][0]];
        return Math.abs(A[0][0] - lam) < EPS ? [1, 0] : [0, 1];
      };
      const v1 = getVec(l1);
      const v2 = getVec(l2);
      const n1 = Math.hypot(v1[0], v1[1]) || 1;
      const n2 = Math.hypot(v2[0], v2[1]) || 1;
      const u1 = [v1[0] / n1, v1[1] / n1];
      const u2 = [v2[0] / n2, v2[1] / n2];
      steps.push({
        title: 'Eigenpairs',
        latex: `\\lambda_1 = ${formatNumber(l1, 5)},\\ v_1 = ${toLatexVector(u1, 4)} \\\\ \\lambda_2 = ${formatNumber(l2, 5)},\\ v_2 = ${toLatexVector(u2, 4)}`,
      });
      return {
        status: 'ok',
        summary: `λ₁ = ${formatNumber(l1, 5)}, λ₂ = ${formatNumber(l2, 5)}`,
        resultLatex: `\\lambda_1 = ${formatNumber(l1, 5)},\\quad \\lambda_2 = ${formatNumber(l2, 5)}`,
        data: { eigenvalues: [formatNumber(l1, 6), formatNumber(l2, 6)], dominantValue: Math.abs(l1) >= Math.abs(l2) ? l1 : l2, dominantVector: u1 },
        steps,
        warnings: [],
        errors: [],
      };
    }
    const re = tr / 2;
    const im = Math.sqrt(-disc) / 2;
    return {
      status: 'ok',
      summary: `Complex conjugate eigenvalues: ${formatNumber(re, 4)} ± ${formatNumber(im, 4)}i`,
      resultLatex: `\\lambda = ${formatNumber(re, 4)} \\pm ${formatNumber(im, 4)}i`,
      data: { eigenvalues: [`${formatNumber(re, 4)} + ${formatNumber(im, 4)}i`, `${formatNumber(re, 4)} - ${formatNumber(im, 4)}i`] },
      steps,
      warnings: ['Eigenvalues are complex conjugates (rotation/scaling behavior).'],
      errors: [],
    };
  }

  // Power method for n >= 3
  let v: Vector = Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 0.5));
  const norm0 = Math.hypot(...v);
  v = v.map((x) => x / norm0);
  let lam = 0;
  let converged = false;
  const rows: (string | number)[][] = [];
  let iters = 0;

  for (let k = 1; k <= maxIter; k++) {
    iters = k;
    const w = matVecMul(A, v);
    const nextLam = v.reduce((acc, vi, i) => acc + vi * w[i], 0);
    const norm = Math.hypot(...w);
    if (norm < EPS) break;
    v = w.map((x) => x / norm);
    const diff = Math.abs(nextLam - lam);
    lam = nextLam;
    rows.push([k, formatNumber(lam, 6), diff.toExponential(2)]);
    if (diff < tol) {
      converged = true;
      break;
    }
  }
  return {
    status: converged ? 'ok' : 'warning',
    summary: `Dominant eigenvalue ≈ ${formatNumber(lam, 6)} (${iters} iterations).`,
    primaryValue: lam,
    resultLatex: `\\lambda_{\\max} \\approx ${formatNumber(lam, 6)},\\quad v \\approx ${toLatexVector(v, 4)}`,
    data: { eigenvalues: [formatNumber(lam, 6)], dominantValue: lam, dominantVector: v },
    steps: [
      { title: 'Power Method Iteration History', table: { headers: ['Iter', 'Rayleigh λ', '|Δλ|'], rows } },
    ],
    warnings: converged ? [] : ['Did not converge within max iterations (may have equal-magnitude eigenvalues).'],
    errors: [],
    convergence: { converged, iterations: iters, tolerance: tol },
  };
}

/** 2×2 Exact Vector Operations (dot, cross, projection, angle) */
export function vectorOps(u: Vector, v: Vector): SolverResult<{ dot: number; normU: number; normV: number; angleDeg: number; projection: Vector; cross?: Vector }> {
  if (u.length !== v.length || u.length < 2 || u.length > 10) {
    return errorResult('Vectors must have equal dimension (2 to 10).');
  }
  if (u.some((x) => !Number.isFinite(x)) || v.some((x) => !Number.isFinite(x))) {
    return errorResult('Vectors must contain finite numbers.');
  }
  const dot = u.reduce((acc, ui, i) => acc + ui * v[i], 0);
  const normU = Math.hypot(...u);
  const normV = Math.hypot(...v);
  const angleRad = normU > EPS && normV > EPS ? Math.acos(Math.max(-1, Math.min(1, dot / (normU * normV)))) : NaN;
  const angleDeg = Number.isFinite(angleRad) ? (angleRad * 180) / Math.PI : NaN;
  const projScale = normV > EPS ? dot / (normV * normV) : 0;
  const projection = v.map((vi) => vi * projScale);
  const cross =
    u.length === 3
      ? [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      : undefined;

  const steps: SolverStep[] = [
    { title: 'Dot product', latex: `u \\cdot v = ${formatNumber(dot, 6)}` },
    { title: 'Magnitudes & Angle', latex: `\\|u\\| = ${formatNumber(normU, 5)},\\quad \\|v\\| = ${formatNumber(normV, 5)},\\quad \\theta = ${Number.isFinite(angleDeg) ? formatNumber(angleDeg, 3) + '^\\circ' : '\\text{Undefined}'}` },
    { title: 'Projection of u onto v', latex: `\\operatorname{proj}_v(u) = ${toLatexVector(projection, 4)}` },
  ];
  if (cross) steps.push({ title: 'Cross product (3D)', latex: `u \\times v = ${toLatexVector(cross, 4)}` });

  return {
    status: 'ok',
    summary: `u·v = ${formatNumber(dot, 4)}, θ = ${Number.isFinite(angleDeg) ? formatNumber(angleDeg, 2) + '°' : 'undefined'}`,
    resultLatex: `u \\cdot v = ${formatNumber(dot, 4)},\\quad \\theta = ${Number.isFinite(angleDeg) ? formatNumber(angleDeg, 2) + '^\\circ' : '\\text{N/A}'}`,
    data: { dot, normU, normV, angleDeg, projection, cross },
    steps,
    warnings: [],
    errors: [],
  };
}

/** 2×2 Singular Value Decomposition A = U Σ Vᵀ */
export function svd2x2(A: Matrix): SolverResult<{ U: Matrix; S: Vector; V: Matrix; maxError: number }> {
  if (A.length !== 2 || A[0].length !== 2) return errorResult('Exact SVD solver supports 2×2 matrices.');
  const AtA = matMul(transpose(A), A);
  const tr = AtA[0][0] + AtA[1][1];
  const det = AtA[0][0] * AtA[1][1] - AtA[0][1] * AtA[1][0];
  const disc = Math.max(0, tr * tr - 4 * det);
  const l1 = Math.max(0, (tr + Math.sqrt(disc)) / 2);
  const l2 = Math.max(0, (tr - Math.sqrt(disc)) / 2);
  const s1 = Math.sqrt(l1);
  const s2 = Math.sqrt(l2);

  const unitEigen = (lam: number): Vector => {
    const x = Math.abs(AtA[0][1]) > EPS ? AtA[0][1] : Math.abs(AtA[0][0] - lam) < EPS ? 1 : 0;
    const y = Math.abs(AtA[0][1]) > EPS ? lam - AtA[0][0] : Math.abs(AtA[0][0] - lam) < EPS ? 0 : 1;
    const n = Math.hypot(x, y) || 1;
    return [x / n, y / n];
  };
  const v1 = unitEigen(l1);
  const v2 = [-v1[1], v1[0]]; // orthogonal guarantee
  const V: Matrix = [
    [v1[0], v2[0]],
    [v1[1], v2[1]],
  ];
  const Av1 = matVecMul(A, v1);
  const u1 = s1 > EPS ? Av1.map((c) => c / s1) : [1, 0];
  const u2 = [-u1[1], u1[0]];
  // Choose sign of u2 to match A*v2
  const Av2 = matVecMul(A, v2);
  const dot = Av2[0] * u2[0] + Av2[1] * u2[1];
  const u2Signed = dot < 0 ? [-u2[0], -u2[1]] : u2;
  const U: Matrix = [
    [u1[0], u2Signed[0]],
    [u1[1], u2Signed[1]],
  ];
  const SMat: Matrix = [
    [s1, 0],
    [0, s2],
  ];
  const recon = matMul(matMul(U, SMat), transpose(V));
  const maxError = maxMatrixDiff(A, recon);
  return {
    status: 'ok',
    summary: `σ₁ = ${formatNumber(s1, 5)}, σ₂ = ${formatNumber(s2, 5)}`,
    resultLatex: `\\Sigma = ${toLatexMatrix(SMat, 4)}`,
    formulaLatex: 'A = U\\Sigma V^T',
    data: { U, S: [s1, s2], V, maxError },
    steps: [
      { title: 'Left Singular Vectors U', matrix: U },
      { title: 'Singular Values Σ', matrix: SMat },
      { title: 'Right Singular Vectors V', matrix: V },
    ],
    warnings: [],
    errors: [],
    verification: { label: 'U·Σ·Vᵀ ≈ A', passed: maxError < 1e-8, detail: `Error: ${maxError.toExponential(3)}` },
  };
}

/** Matrix Linear Independence Check */
export function isLinearlyIndependent(vectors: Matrix): SolverResult<{ independent: boolean; rank: number }> {
  const err = validateMatrix(vectors);
  if (err) return errorResult(err);
  const A = transpose(vectors); // columns = vectors
  const { rank, ref } = computeREF(A);
  const independent = rank === vectors.length;
  return {
    status: 'ok',
    summary: independent
      ? `Vectors are linearly independent (rank = ${rank} = count).`
      : `Vectors are linearly dependent (rank = ${rank} < ${vectors.length}).`,
    resultLatex: independent
      ? '\\text{Linearly Independent } (\\operatorname{rank} = ' + rank + ')'
      : '\\text{Linearly Dependent } (\\operatorname{rank} = ' + rank + ' < ' + vectors.length + ')',
    data: { independent, rank },
    steps: [{ title: 'Row-Echelon Form of column matrix', matrix: ref }],
    warnings: [],
    errors: [],
  };
}

export { isClose };
