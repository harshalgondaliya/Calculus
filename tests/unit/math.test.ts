import { describe, expect, it } from 'vitest';
import {
  derivativeSolver,
  doubleIntegral,
  gradientSolver,
  integralSolver,
  limitSolver,
  taylorSeries,
} from '@/math/algorithms/calculus';
import {
  combinatoricsSolver,
  complexOps,
  evaluateArithmetic,
  fractionOps,
  quadraticSolver,
  sequenceSolver,
} from '@/math/algorithms/foundations';
import {
  choleskyDecomposition,
  cramersRule,
  eigenSolver,
  isLinearlyIndependent,
  luDecomposition,
  matrixDeterminant,
  matrixInverse,
  matrixRank,
  qrDecomposition,
  solveLinearSystem,
  svd2x2,
  vectorOps,
} from '@/math/algorithms/linalg';
import {
  bisectionMethod,
  cubicSpline,
  fixedPointMethod,
  iterativeLinearSolver,
  lagrangeInterpolation,
  newtonDividedDifference,
  newtonEqualSpacing,
  newtonRaphsonMethod,
  numericalDiff,
  numericalIntegration,
  regulaFalsiMethod,
  rombergIntegration,
  secantMethod,
} from '@/math/algorithms/numerical';
import {
  bayesTheorem,
  continuousDistribution,
  discreteDistribution,
  hypergeometricDistribution,
} from '@/math/algorithms/probability';
import {
  averageRanks,
  chiSquareGoF,
  chiSquareIndependence,
  confidenceInterval,
  descriptiveStats,
  fVarianceTest,
  linearRegression,
  oneSampleTTest,
  oneSampleZTest,
  oneWayANOVA,
  pairedTTest,
  pearsonCorrelation,
  proportionZTest,
  spearmanCorrelation,
  welchTTest,
} from '@/math/algorithms/statistics';
import { FORMULAS } from '@/content/formulas';
import { PRACTICE_QUESTIONS } from '@/content/questions';
import { CALCULATORS, MODULES } from '@/content/registry';
import { buildCanonicalUrl, normalizeBase, withBase } from '@/lib/paths';
import {
  dftAnalyzer,
  gradientDescent1D,
  graphAlgorithms,
  graphicalLPP,
  infoTheory,
  lossFunctions,
  markovChainSolver,
  mlActivations,
  odeSolver,
  pca2D,
  setOperations,
  similarityMetrics,
  simplexMax,
  transportationSolver,
  truthTableSolver,
} from '@/math/algorithms/advanced';
import { compileExpression } from '@/math/expression-parser';
import { formatNumber, normalizeZero } from '@/math/core/numeric';
import { normalCDF, normalInvCDF, tCDF } from '@/math/core/special';

describe('Expression Parser & Security', () => {
  it('supports implicit multiplication and constants', () => {
    expect(compileExpression('x^2 + 2x + 1', ['x']).evaluate({ x: 3 })).toBeCloseTo(16, 10);
    expect(compileExpression('2pi', []).evaluate({})).toBeCloseTo(2 * Math.PI, 10);
    expect(compileExpression('e^x', ['x']).evaluate({ x: 1 })).toBeCloseTo(Math.E, 10);
    expect(compileExpression('sin(x)^2 + cos(x)^2', ['x']).evaluate({ x: 1.23 })).toBeCloseTo(1, 10);
    expect(compileExpression('ln(e^3)', []).evaluate({})).toBeCloseTo(3, 10);
    expect(compileExpression('sqrt(16) + 2(3)', []).evaluate({})).toBeCloseTo(10, 10);
  });

  it('rejects XSS, JS injection, and forbidden tokens', () => {
    expect(() => compileExpression('alert(1)', ['x'])).toThrow();
    expect(() => compileExpression('constructor', ['x'])).toThrow();
    expect(() => compileExpression('window.location', ['x'])).toThrow();
    expect(() => compileExpression('__proto__', ['x'])).toThrow();
    expect(() => compileExpression('process.exit(1)', ['x'])).toThrow();
    expect(() => compileExpression('x = 5', ['x'])).toThrow();
    expect(() => compileExpression('1; alert(1)', ['x'])).toThrow();
  });

  it('normalizes negative zero cleanly', () => {
    expect(normalizeZero(-0)).toBe(0);
    expect(Object.is(normalizeZero(-1e-15), 0)).toBe(true);
    expect(formatNumber(-0)).toBe('0');
  });
});

describe('Linear Algebra (Regression & Verification)', () => {
  it('fixes matrix rank for [[0,1,0],[0,0,1]] -> 2', () => {
    const res = matrixRank([[0, 1, 0], [0, 0, 1]]);
    expect(res.status).toBe('ok');
    expect(res.data?.rank).toBe(2);
  });

  it('computes determinant of [[1,2],[3,4]] -> -2', () => {
    const res = matrixDeterminant([[1, 2], [3, 4]]);
    expect(res.status).toBe('ok');
    expect(res.data?.determinant).toBeCloseTo(-2, 9);
  });

  it('computes inverse and verifies A·A⁻¹ ≈ I', () => {
    const A = [[2, 1, 1], [1, 3, 2], [1, 0, 0]];
    const res = matrixInverse(A);
    expect(res.status).toBe('ok');
    expect(res.verification?.passed).toBe(true);
    expect(res.data!.maxError).toBeLessThan(1e-9);
  });

  it('rejects singular matrices for inversion', () => {
    const res = matrixInverse([[1, 2], [2, 4]]);
    expect(res.status).toBe('undefined');
  });

  it('correctly applies Rouché–Capelli for unique, infinite, and inconsistent systems', () => {
    // Unique
    const u = solveLinearSystem([[2, 1], [1, 3]], [5, 5]);
    expect(u.data?.classification).toBe('unique');
    expect(u.data?.solution?.[0]).toBeCloseTo(2, 8);
    expect(u.data?.solution?.[1]).toBeCloseTo(1, 8);

    // Infinite (rank 1 = aug rank 1 < 3) — previously MISCLASSIFIED as No Solution!
    const inf = solveLinearSystem(
      [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
      [1, 1, 1]
    );
    expect(inf.data?.classification).toBe('infinite');
    expect(inf.data?.rankA).toBe(1);
    expect(inf.data?.rankAug).toBe(1);

    // Inconsistent (rank 2 < aug rank 3) — previously MISCLASSIFIED as Infinite Solutions!
    const inc = solveLinearSystem(
      [[1, 1, 1], [1, 2, 3], [2, 3, 4]],
      [1, 2, 5]
    );
    expect(inc.data?.classification).toBe('inconsistent');
    expect(inc.data?.rankA).toBe(2);
    expect(inc.data?.rankAug).toBe(3);
  });

  it('verifies Cramer, LU, QR, Cholesky, Eigen, SVD, Vector Ops, Independence', () => {
    expect(cramersRule([[2, 1], [1, 3]], [5, 5]).data?.solution?.[0]).toBeCloseTo(2, 8);
    expect(luDecomposition([[4, 3], [6, 3]]).verification?.passed).toBe(true);
    expect(qrDecomposition([[1, 1], [1, 0], [0, 1]]).verification?.passed).toBe(true);
    expect(choleskyDecomposition([[4, 12], [12, 37]]).verification?.passed).toBe(true);
    expect(eigenSolver([[2, 1], [1, 2]]).data?.eigenvalues).toContain('3');
    expect(svd2x2([[3, 1], [1, 3]]).verification?.passed).toBe(true);
    expect(vectorOps([1, 0, 0], [0, 1, 0]).data?.cross).toEqual([0, 0, 1]);
    expect(isLinearlyIndependent([[1, 0], [0, 1]]).data?.independent).toBe(true);
    expect(isLinearlyIndependent([[1, 2], [2, 4]]).data?.independent).toBe(false);
  });
});

describe('Numerical Methods (Regression & Accuracy)', () => {
  it('finds √2 via Bisection, Newton-Raphson, Secant, Regula Falsi', () => {
    const sqrt2 = Math.SQRT2;
    expect(bisectionMethod('x^2 - 2', 1, 2, 1e-7).data?.root).toBeCloseTo(sqrt2, 6);
    expect(newtonRaphsonMethod('x^2 - 2', 1.5, 1e-9).data?.root).toBeCloseTo(sqrt2, 8);
    expect(secantMethod('x^2 - 2', 1, 2, 1e-9).data?.root).toBeCloseTo(sqrt2, 8);
    expect(regulaFalsiMethod('x^2 - 2', 1, 2, 1e-7).data?.root).toBeCloseTo(sqrt2, 6);
    expect(fixedPointMethod('cos(x)', 0.7, 1e-7).data?.root).toBeCloseTo(0.73908513, 6);
  });

  it('validates interpolation duplicates, spacing, and negative values', () => {
    expect(lagrangeInterpolation([1, 1, 2], [2, 3, 4], 1.5).status).toBe('error');
    expect(newtonDividedDifference([1, 1, 2], [2, 3, 4], 1.5).status).toBe('error');
    expect(newtonEqualSpacing([0, 1, 3], [0, 1, 9], 2, 'forward').status).toBe('error');
    // Negative result must compute cleanly with no issues
    expect(lagrangeInterpolation([0, 1, 2], [-5, -10, -15], 1.5).primaryValue).toBeCloseTo(-12.5, 6);
    expect(newtonDividedDifference([0, 1, 2], [1, 3, 7], 1.5).primaryValue).toBeCloseTo(4.75, 6);
    expect(newtonEqualSpacing([0, 1, 2], [1, 3, 7], 1.5, 'forward').primaryValue).toBeCloseTo(4.75, 6);
    expect(newtonEqualSpacing([0, 1, 2], [1, 3, 7], 1.5, 'backward').primaryValue).toBeCloseTo(4.75, 6);
    expect(cubicSpline([0, 1, 2, 3], [0, 1, 4, 9], 1.5).primaryValue).toBeCloseTo(2.2, 6);
  });

  it('integrates x^2 from 0 to 1 ≈ 1/3 and enforces Simpson interval rules', () => {
    expect(numericalIntegration('trapezoidal', { expr: 'x^2', a: 0, b: 1, n: 100 }).data?.integral).toBeCloseTo(1 / 3, 4);
    expect(numericalIntegration('simpson13', { expr: 'x^2', a: 0, b: 1, n: 10 }).data?.integral).toBeCloseTo(1 / 3, 8);
    expect(numericalIntegration('simpson38', { expr: 'x^2', a: 0, b: 1, n: 9 }).data?.integral).toBeCloseTo(1 / 3, 8);
    expect(numericalIntegration('simpson13', { expr: 'x^2', a: 0, b: 1, n: 5 }).status).toBe('error');
    expect(numericalIntegration('simpson38', { expr: 'x^2', a: 0, b: 1, n: 4 }).status).toBe('error');
    expect(numericalIntegration('simpson13', { xs: [0, 0.5, 1], ys: [0, 0.25, 1] }).data?.integral).toBeCloseTo(1 / 3, 8);
    expect(rombergIntegration('x^2', 0, 1, 4).data?.integral).toBeCloseTo(1 / 3, 10);
    expect(numericalDiff('x^3', 2, 0.001).data?.central).toBeCloseTo(12, 4);
  });

  it('handles Gauss-Jacobi, Gauss-Seidel, and SOR safely including zero diagonal & warnings', () => {
    const zeroDiag = iterativeLinearSolver('jacobi', [[0, 1], [1, 2]], [1, 3]);
    expect(zeroDiag.status).toBe('error');

    const A = [[4, 1], [1, 3]];
    const b = [1, 2];
    const gs = iterativeLinearSolver('seidel', A, b, { tol: 1e-8 });
    expect(gs.convergence?.converged).toBe(true);
    expect(gs.data!.solution[0]).toBeCloseTo(1 / 11, 6);
    expect(gs.data!.solution[1]).toBeCloseTo(7 / 11, 6);

    const gj = iterativeLinearSolver('jacobi', A, b, { tol: 1e-8 });
    expect(gj.convergence?.converged).toBe(true);

    const sor = iterativeLinearSolver('sor', A, b, { tol: 1e-8, omega: 1.1 });
    expect(sor.convergence?.converged).toBe(true);

    // Non-dominant warning MUST remain visible!
    const nonDom = iterativeLinearSolver('seidel', [[1, 2], [2, 1]], [3, 3], { maxIter: 5 });
    expect(nonDom.warnings.length).toBeGreaterThan(0);
  });
});

describe('Calculus & Foundations', () => {
  it('differentiates x^3 -> 3x^2 and verifies numerically', () => {
    const d = derivativeSolver('x^3', 1, 2);
    expect(d.status).toBe('ok');
    expect(d.data?.valueAtPoint).toBeCloseTo(12, 8);
    expect(d.verification?.passed).toBe(true);
  });

  it('integrates x^2 symbolically & definitely from 0 to 1 -> 1/3', () => {
    const res = integralSolver('x^2', 0, 1);
    expect(res.data?.definite).toBeCloseTo(1 / 3, 7);
    expect(res.verification?.passed).toBe(true);
  });

  it('computes limits, Taylor series, gradients, double integrals', () => {
    expect(limitSolver('sin(x)/x', 0).data?.limit).toBeCloseTo(1, 5);
    expect(taylorSeries('e^x', 0, 4).data?.coeffs[2]).toBeCloseTo(0.5, 8);
    expect(gradientSolver('x^2 + y^2', 3, 4).data?.mag).toBeCloseTo(10, 6);
    expect(doubleIntegral('1', 0, 2, 0, 3).data?.value).toBeCloseTo(6, 5);
  });

  it('computes foundations accurately', () => {
    expect(evaluateArithmetic('2*(3+4)^2').data?.value).toBe(98);
    expect(fractionOps(1, 2, '+', 1, 3).data?.num).toBe(5);
    expect(fractionOps(1, 2, '+', 1, 3).data?.den).toBe(6);
    expect(quadraticSolver(1, -5, 6).data?.roots).toEqual(['3', '2']);
    expect(sequenceSolver('ap', 2, 3, 5).data?.sum).toBe(40);
    expect(combinatoricsSolver(5, 2).data?.nCr).toBe(10);
    expect(complexOps(1, 2, 3, -4, '*').data?.re).toBeCloseTo(11, 8);
  });
});

describe('Probability, Statistics & Hypothesis Testing', () => {
  it('fixes Spearman tied ranks: [10, 10, 20] -> [1.5, 1.5, 3]', () => {
    const { ranks } = averageRanks([10, 10, 20]);
    expect(ranks).toEqual([1.5, 1.5, 3]);
    const sp = spearmanCorrelation([10, 10, 20], [1, 2, 3]);
    expect(sp.status).toBe('ok');
    expect(sp.data!.rho!).toBeCloseTo(Math.sqrt(3) / 2, 6);
  });

  it('returns undefined (not NaN) for constant Pearson data', () => {
    const p = pearsonCorrelation([5, 5, 5], [1, 2, 3]);
    expect(p.status).toBe('undefined');
    expect(p.data?.r).toBeNull();
  });

  it('verifies normal CDF(0) = 0.5 and bounds', () => {
    expect(normalCDF(0)).toBeCloseTo(0.5, 7);
    expect(normalInvCDF(normalCDF(1.96))).toBeCloseTo(1.96, 5);
    expect(tCDF(0, 10)).toBeCloseTo(0.5, 7);
    const nRes = continuousDistribution('normal', { mu: 0, sigma: 1, x: 0, mode: 'le' });
    expect(nRes.data?.probability).toBeCloseTo(0.5, 6);
    const bRes = discreteDistribution('binomial', { n: 10, p: 0.5, k: 5, mode: 'eq' });
    expect(bRes.data?.probability).toBeCloseTo(252 / 1024, 6);
    expect(bayesTheorem(0.01, 0.9, 0.09).data?.pAgivenB).toBeCloseTo(0.09174, 4);
  });

  it('verifies descriptive stats, regression, CI, and hypothesis tests', () => {
    expect(descriptiveStats([2, 4, 4, 4, 5, 5, 7, 9]).data?.mean).toBeCloseTo(5, 8);
    expect(linearRegression([1, 2, 3, 4], [2, 4, 6, 8]).data?.rSquared).toBeCloseTo(1, 8);
    expect(confidenceInterval('z', { mean: 100, sd: 15, n: 36, confLevel: 0.95 }).data?.margin).toBeCloseTo(4.9, 1);
    expect(oneSampleZTest(105, 100, 15, 36, 0.05, 'two').data?.reject).toBe(true);
    expect(oneSampleTTest(102, 100, 10, 25, 0.05, 'two').data?.reject).toBe(false);
    expect(welchTTest(10, 2, 20, 8, 2, 20, 0.05, 'two').data?.reject).toBe(true);
    expect(proportionZTest(60, 100, 0.5, 0.05, 'two').data?.reject).toBe(true);
    expect(chiSquareGoF([50, 50], [50, 50], 0.05).data?.pValue).toBeCloseTo(1, 6);
    expect(fVarianceTest(2, 10, 2, 10, 0.05, 'two').data?.statistic).toBeCloseTo(1, 6);
    expect(oneWayANOVA([[1, 2, 3], [10, 11, 12]], 0.05).data?.reject).toBe(true);
  });
});

describe('ODE, OR, Discrete, Transforms & AI/ML Math', () => {
  it('solves ODE y\' = y, y(0)=1 -> y(1) ≈ e via RK4', () => {
    const res = odeSolver('rk4', 'y', 0, 1, 0.1, 10, 'e^x');
    expect(res.primaryValue).toBeCloseTo(Math.E, 5);
  });

  it('solves LPP graphically & via Simplex', () => {
    const g = graphicalLPP(3, 2, [{ a: 1, b: 1, op: '<=', rhs: 4 }, { a: 1, b: 0, op: '<=', rhs: 2 }], 'max');
    expect(g.data?.z).toBeCloseTo(10, 6);
    const s = simplexMax([3, 2], [[1, 1], [1, 0]], [4, 2]);
    expect(s.data?.z).toBeCloseTo(10, 6);
    expect(transportationSolver([[2, 3], [4, 1]], [20, 30], [25, 25], 'least-cost').data?.totalCost).toBe(85);
  });

  it('handles Discrete, Transforms & ML metrics', () => {
    expect(setOperations('1,2,3', '2,3,4').data?.inter).toEqual(['2', '3']);
    expect(truthTableSolver('implies').data?.rows.length).toBe(4);
    expect(graphAlgorithms([[0, 1, 4], [1, 0, 2], [4, 2, 0]], 0, 2).data?.distances[2]).toBe(3);
    expect(dftAnalyzer([1, 0, -1, 0]).data?.magnitudes[1]).toBeCloseTo(2, 6);
    expect(infoTheory([0.5, 0.5]).data?.entropy).toBeCloseTo(1, 8);
    expect(mlActivations([0, 0]).data?.softmax[0]).toBeCloseTo(0.5, 8);
    expect(gradientDescent1D('x^2', 4, 0.1, 40).primaryValue as number).toBeCloseTo(0, 2);
    expect(similarityMetrics([1, 0], [1, 0]).data?.cosine).toBeCloseTo(1, 8);
    expect(markovChainSolver([[0.5, 0.5], [0.5, 0.5]], [1, 0], 5).data?.stationary[0]).toBeCloseTo(0.5, 6);
    expect(pca2D([1, 2, 3], [2, 4, 6]).data?.varianceRatio[0]).toBeCloseTo(1, 5);
    expect(lossFunctions([1, 2, 3], [1, 2, 3]).data?.mse).toBe(0);
  });
});

describe('Parser Edge Cases, New Solvers & Platform Integrity', () => {
  it('enforces operator precedence, right-associativity, and length limits', () => {
    expect(evaluateArithmetic('-2^2').data?.value).toBe(-4);
    expect(evaluateArithmetic('(-2)^2').data?.value).toBe(4);
    expect(evaluateArithmetic('2^3^2').data?.value).toBe(512);
    expect(evaluateArithmetic('2*(3+(4*2))').data?.value).toBe(22);
    expect(evaluateArithmetic('1'.repeat(260)).status).toBe('error');
    const c = evaluateArithmetic('sqrt(-1)');
    expect(['error', 'undefined']).toContain(c.status);
  });

  it('computes hypergeometric probabilities and guards invalid bounds', () => {
    // 5-card hand from 52-card deck with 13 hearts: P(X = 2 hearts)
    const exactExpected = (78 * 9139) / 2598960;
    const res = hypergeometricDistribution(52, 13, 5, 2, 'eq');
    expect(res.status).toBe('ok');
    expect(res.data?.probability).toBeCloseTo(exactExpected, 6);
    expect(hypergeometricDistribution(52, 13, 5, 5, 'le').data?.probability).toBeCloseTo(1, 6);
    expect(hypergeometricDistribution(10, 12, 3, 1, 'eq').status).toBe('error');
    expect(hypergeometricDistribution(10, 4, 15, 1, 'eq').status).toBe('error');
  });

  it('verifies paired t-test on matched samples and guards edge cases', () => {
    const res = pairedTTest([82, 85, 79, 90, 88, 76], [78, 81, 77, 84, 83, 74], 0.05, 'two');
    expect(res.status).toBe('ok');
    expect(res.data?.df).toBe(5);
    expect(res.data?.statistic).toBeGreaterThan(4);
    expect(res.data?.reject).toBe(true);
    expect(pairedTTest([1, 2], [1, 2, 3]).status).toBe('error');
    expect(pairedTTest([5, 6, 7], [4, 5, 6]).status).toBe('error');
  });

  it('verifies chi-square independence and warns on low expected counts', () => {
    const res = chiSquareIndependence([[30, 10], [15, 25]], 0.05);
    expect(res.status).toBe('ok');
    expect(res.data?.df).toBe(1);
    expect(res.data?.statistic).toBeCloseTo(11.42857, 4);
    expect(res.data?.reject).toBe(true);

    const lowExp = chiSquareIndependence([[2, 1], [1, 2]], 0.05);
    expect(lowExp.status).toBe('warning');
    expect(lowExp.warnings.length).toBeGreaterThan(0);

    expect(chiSquareIndependence([[-1, 5], [3, 4]]).status).toBe('error');
  });

  it('normalizes base paths and canonical URLs for both hosts', () => {
    expect(normalizeBase('/')).toBe('/');
    expect(normalizeBase('/Calculus')).toBe('/Calculus/');
    expect(normalizeBase('Calculus/')).toBe('/Calculus/');
    expect(withBase('/calculators/matrix-inverse/', '/')).toBe('/calculators/matrix-inverse/');
    expect(withBase('/calculators/matrix-inverse/', '/Calculus')).toBe('/Calculus/calculators/matrix-inverse/');
    expect(buildCanonicalUrl('https://harshalgondaliya.github.io', '/Calculus', '/formulas/')).toBe(
      'https://harshalgondaliya.github.io/Calculus/formulas/'
    );
    expect(buildCanonicalUrl('https://example.vercel.app/', '/', '/formulas/')).toBe(
      'https://example.vercel.app/formulas/'
    );
  });

  it('keeps registry, formulas, and practice questions internally consistent', () => {
    const modIds = new Set(MODULES.map((m) => m.id));
    const slugs = CALCULATORS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of CALCULATORS) {
      expect(modIds.has(c.moduleId)).toBe(true);
    }
    const slugSet = new Set(slugs);
    for (const f of FORMULAS) {
      expect(modIds.has(f.moduleId)).toBe(true);
      if (f.calculatorSlug) expect(slugSet.has(f.calculatorSlug)).toBe(true);
    }
    const qIds = PRACTICE_QUESTIONS.map((q) => q.id);
    expect(new Set(qIds).size).toBe(qIds.length);
    for (const q of PRACTICE_QUESTIONS) {
      expect(modIds.has(q.moduleId)).toBe(true);
      expect(q.hints.length).toBeGreaterThanOrEqual(3);
      if (q.type === 'mcq') {
        expect(q.options?.includes(String(q.answer))).toBe(true);
      }
    }
  });
});
