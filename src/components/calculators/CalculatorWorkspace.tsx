import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Copy,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { CalculatorDef } from '@/content/registry';
import { formatNumber, parseNumberInput, parseNumberList } from '@/math/core/numeric';
import { errorResult, type SolverResult } from '@/math/core/types';
import {
  choleskyDecomposition,
  cramersRule,
  eigenSolver,
  isLinearlyIndependent,
  luDecomposition,
  matrixArithmetic,
  matrixDeterminant,
  matrixInverse,
  matrixRank,
  matrixRREF,
  qrDecomposition,
  solveLinearSystem,
  svd2x2,
  vectorOps,
  type Matrix,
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
  derivativeSolver,
  doubleIntegral,
  gradientSolver,
  integralApplications,
  integralSolver,
  limitSolver,
  tangentNormalSolver,
  taylorSeries,
} from '@/math/algorithms/calculus';
import {
  combinatoricsSolver,
  complexOps,
  evaluateArithmetic,
  fractionOps,
  gcdLcmSolver,
  quadraticSolver,
  sequenceSolver,
} from '@/math/algorithms/foundations';
import {
  bayesTheorem,
  continuousDistribution,
  discreteDistribution,
  hypergeometricDistribution,
  type TailMode,
} from '@/math/algorithms/probability';
import {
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
  type TailType,
} from '@/math/algorithms/statistics';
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
import { KaTeX } from '../math/KaTeX';
import { MathChart } from '../charts/MathCharts';
import { StepView } from './StepView';
import { getFavorites, recordRecent, toggleFavorite } from '@/lib/storage';

type FieldDef = {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'matrix' | 'checkbox';
  default: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  step?: string;
};

function getFieldsForKind(kind: CalculatorDef['kind']): FieldDef[] {
  switch (kind) {
    case 'arithmetic':
      return [{ key: 'expr', label: 'Expression', type: 'text', default: '2*(3 + 4)^2 + sqrt(16) - sin(pi/2)' }];
    case 'fraction':
      return [
        { key: 'n1', label: 'Numerator 1', type: 'number', default: '1', step: '1' },
        { key: 'd1', label: 'Denominator 1', type: 'number', default: '2', step: '1' },
        { key: 'op', label: 'Operation', type: 'select', default: '+', options: [{ value: '+', label: '+' }, { value: '-', label: '−' }, { value: '*', label: '×' }, { value: '/', label: '÷' }] },
        { key: 'n2', label: 'Numerator 2', type: 'number', default: '1', step: '1' },
        { key: 'd2', label: 'Denominator 2', type: 'number', default: '3', step: '1' },
      ];
    case 'quadratic':
      return [
        { key: 'a', label: 'Coefficient a (x²)', type: 'number', default: '1' },
        { key: 'b', label: 'Coefficient b (x)', type: 'number', default: '-5' },
        { key: 'c', label: 'Constant c', type: 'number', default: '6' },
      ];
    case 'sequence':
      return [
        { key: 'type', label: 'Progression', type: 'select', default: 'ap', options: [{ value: 'ap', label: 'Arithmetic (AP)' }, { value: 'gp', label: 'Geometric (GP)' }] },
        { key: 'a1', label: 'First term (a₁)', type: 'number', default: '2' },
        { key: 'step', label: 'Common difference (d) / ratio (r)', type: 'number', default: '3' },
        { key: 'n', label: 'Number of terms (n)', type: 'number', default: '10', step: '1' },
      ];
    case 'combinatorics':
      return [
        { key: 'n', label: 'Total items (n)', type: 'number', default: '10', step: '1' },
        { key: 'r', label: 'Selected items (r)', type: 'number', default: '3', step: '1' },
      ];
    case 'complex':
      return [
        { key: 'a', label: 'Real(z₁)', type: 'number', default: '3' },
        { key: 'b', label: 'Imag(z₁)', type: 'number', default: '4' },
        { key: 'op', label: 'Operation', type: 'select', default: '*', options: [{ value: '+', label: '+' }, { value: '-', label: '−' }, { value: '*', label: '×' }, { value: '/', label: '÷' }] },
        { key: 'c', label: 'Real(z₂)', type: 'number', default: '1' },
        { key: 'd', label: 'Imag(z₂)', type: 'number', default: '-2' },
      ];
    case 'gcd-lcm':
      return [
        { key: 'a', label: 'Integer a', type: 'number', default: '48', step: '1' },
        { key: 'b', label: 'Integer b', type: 'number', default: '18', step: '1' },
      ];
    case 'derivative':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'x^3 + 2x*sin(x)' },
        { key: 'order', label: 'Derivative order (1–4)', type: 'number', default: '1', step: '1' },
        { key: 'at', label: 'Evaluate at x (optional)', type: 'text', default: '2' },
      ];
    case 'integral':
      return [
        { key: 'expr', label: 'Integrand f(x)', type: 'text', default: 'x^2 + 2x + 1' },
        { key: 'a', label: 'Lower limit a (optional)', type: 'text', default: '0' },
        { key: 'b', label: 'Upper limit b (optional)', type: 'text', default: '1' },
      ];
    case 'limit':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'sin(x)/x' },
        { key: 'x0', label: 'Approach point x₀', type: 'number', default: '0' },
      ];
    case 'tangent':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'x^2 - 2x + 3' },
        { key: 'x0', label: 'Point x₀', type: 'number', default: '2' },
      ];
    case 'taylor':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'e^x' },
        { key: 'center', label: 'Center x₀ (0 = Maclaurin)', type: 'number', default: '0' },
        { key: 'deg', label: 'Polynomial degree (1–8)', type: 'number', default: '5', step: '1' },
      ];
    case 'gradient':
      return [
        { key: 'expr', label: 'Function f(x, y)', type: 'text', default: 'x^2 + x*y + y^2' },
        { key: 'x0', label: 'x₀', type: 'number', default: '1' },
        { key: 'y0', label: 'y₀', type: 'number', default: '2' },
      ];
    case 'double-integral':
      return [
        { key: 'expr', label: 'Function f(x, y)', type: 'text', default: 'x^2 + y^2' },
        { key: 'xMin', label: 'x min', type: 'number', default: '0' },
        { key: 'xMax', label: 'x max', type: 'number', default: '2' },
        { key: 'yMin', label: 'y min', type: 'number', default: '0' },
        { key: 'yMax', label: 'y max', type: 'number', default: '1' },
      ];
    case 'area-between':
      return [
        { key: 'expr', label: 'Upper curve f(x)', type: 'text', default: 'x' },
        { key: 'expr2', label: 'Lower curve g(x)', type: 'text', default: 'x^2' },
        { key: 'a', label: 'Lower limit a', type: 'number', default: '0' },
        { key: 'b', label: 'Upper limit b', type: 'number', default: '1' },
      ];
    case 'arc-length':
    case 'volume-disk':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'x^2' },
        { key: 'a', label: 'Lower limit a', type: 'number', default: '0' },
        { key: 'b', label: 'Upper limit b', type: 'number', default: '2' },
      ];
    case 'matrix-arith':
      return [
        { key: 'op', label: 'Operation', type: 'select', default: 'mul', options: [{ value: 'add', label: 'A + B' }, { value: 'sub', label: 'A − B' }, { value: 'mul', label: 'A × B' }, { value: 'transpose', label: 'Aᵀ (Transpose)' }, { value: 'scalar', label: 'k · A' }] },
        { key: 'matA', label: 'Matrix A (rows by newline)', type: 'matrix', default: '1, 2\n3, 4' },
        { key: 'matB', label: 'Matrix B (rows by newline)', type: 'matrix', default: '2, 0\n1, 3' },
        { key: 'scalar', label: 'Scalar k (for k·A)', type: 'number', default: '3' },
      ];
    case 'matrix-det':
    case 'matrix-inv':
    case 'matrix-rref':
    case 'lu':
    case 'qr':
    case 'cholesky':
    case 'eigen':
    case 'svd':
    case 'lin-indep':
      return [
        {
          key: 'matA',
          label: kind === 'svd' ? '2×2 Matrix A' : kind === 'lin-indep' ? 'Vectors as rows' : 'Matrix A (rows separated by newline)',
          type: 'matrix',
          default:
            kind === 'cholesky' ? '4, 12, -16\n12, 37, -43\n-16, -43, 98'
              : kind === 'svd' || kind === 'eigen' ? '3, 1\n1, 3'
              : kind === 'matrix-inv' ? '2, 1, 1\n1, 3, 2\n1, 0, 0'
              : kind === 'matrix-det' ? '1, 2\n3, 4'
              : '4, 3\n6, 3',
        },
      ];
    case 'matrix-rank':
      return [
        { key: 'matA', label: 'Matrix A (try rectangular too!)', type: 'matrix', default: '0, 1, 0\n0, 0, 1' },
      ];
    case 'linear-gj':
    case 'linear-gauss':
    case 'cramer':
      return [
        { key: 'matA', label: 'Coefficient Matrix A', type: 'matrix', default: '2, 1, -1\n-3, -1, 2\n-2, 1, 2' },
        { key: 'vecB', label: 'Constants Vector b', type: 'text', default: '8, -11, -3' },
      ];
    case 'gauss-jacobi':
    case 'gauss-seidel':
    case 'sor':
      return [
        { key: 'matA', label: 'Coefficient Matrix A', type: 'matrix', default: '4, 1, 1\n1, 5, 1\n1, 1, 6' },
        { key: 'vecB', label: 'Constants Vector b', type: 'text', default: '7, -8, 6' },
        { key: 'tol', label: 'Tolerance (ε)', type: 'number', default: '0.0001' },
        { key: 'maxIter', label: 'Max Iterations', type: 'number', default: '50', step: '1' },
        ...(kind === 'sor' ? [{ key: 'omega', label: 'Relaxation ω (0 < ω < 2)', type: 'number', default: '1.15' } as FieldDef] : []),
        { key: 'reorder', label: 'Auto-reorder rows for diagonal dominance', type: 'checkbox', default: 'true' },
      ];
    case 'vector-ops':
      return [
        { key: 'u', label: 'Vector u', type: 'text', default: '1, 2, 3' },
        { key: 'v', label: 'Vector v', type: 'text', default: '4, -5, 6' },
      ];
    case 'bisection':
    case 'regula-falsi':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'x^2 - 2' },
        { key: 'a', label: 'Lower bracket a', type: 'number', default: '1' },
        { key: 'b', label: 'Upper bracket b', type: 'number', default: '2' },
        { key: 'tol', label: 'Tolerance', type: 'number', default: '0.000001' },
      ];
    case 'newton-raphson':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'x^2 - 2' },
        { key: 'x0', label: 'Initial guess x₀', type: 'number', default: '1.5' },
        { key: 'tol', label: 'Tolerance', type: 'number', default: '0.0000001' },
      ];
    case 'secant':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'x^2 - 2' },
        { key: 'x0', label: 'x₀', type: 'number', default: '1' },
        { key: 'x1', label: 'x₁', type: 'number', default: '2' },
        { key: 'tol', label: 'Tolerance', type: 'number', default: '0.000001' },
      ];
    case 'fixed-point':
      return [
        { key: 'expr', label: 'g(x) where x = g(x)', type: 'text', default: 'cos(x)' },
        { key: 'x0', label: 'Initial guess x₀', type: 'number', default: '0.7' },
        { key: 'tol', label: 'Tolerance', type: 'number', default: '0.000001' },
      ];
    case 'newton-forward':
    case 'newton-backward':
    case 'newton-divided':
    case 'lagrange':
    case 'cubic-spline':
      return [
        { key: 'xs', label: 'x values (comma-separated)', type: 'text', default: '0, 1, 2, 3' },
        { key: 'ys', label: 'y = f(x) values', type: 'text', default: '1, 3, 7, 13' },
        { key: 'target', label: 'Target x to interpolate', type: 'number', default: '1.5' },
      ];
    case 'num-diff':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'x^3 + sin(x)' },
        { key: 'x', label: 'Point x', type: 'number', default: '2' },
        { key: 'h', label: 'Step size h', type: 'number', default: '0.001' },
      ];
    case 'trapezoidal':
    case 'simpson13':
    case 'simpson38':
      return [
        { key: 'mode', label: 'Input Mode', type: 'select', default: 'formula', options: [{ value: 'formula', label: 'Formula f(x)' }, { value: 'table', label: 'Tabulated (x, y)' }] },
        { key: 'expr', label: 'Function f(x) [formula mode]', type: 'text', default: 'x^2 + 2x + 1' },
        { key: 'a', label: 'Lower limit a', type: 'number', default: '0' },
        { key: 'b', label: 'Upper limit b', type: 'number', default: '3' },
        { key: 'n', label: 'Intervals n', type: 'number', default: kind === 'simpson38' ? '6' : '6', step: '1' },
        { key: 'xs', label: 'Tabulated x [table mode]', type: 'text', default: '0, 0.5, 1, 1.5, 2, 2.5, 3' },
        { key: 'ys', label: 'Tabulated y [table mode]', type: 'text', default: '1, 2.25, 4, 6.25, 9, 12.25, 16' },
      ];
    case 'romberg':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'x^2' },
        { key: 'a', label: 'Lower limit a', type: 'number', default: '0' },
        { key: 'b', label: 'Upper limit b', type: 'number', default: '1' },
        { key: 'levels', label: 'Levels (2–8)', type: 'number', default: '5', step: '1' },
      ];
    case 'ode-euler':
    case 'ode-heun':
    case 'ode-rk4':
      return [
        { key: 'expr', label: "dy/dx = f(x, y)", type: 'text', default: 'y' },
        { key: 'x0', label: 'Initial x₀', type: 'number', default: '0' },
        { key: 'y0', label: 'Initial y₀', type: 'number', default: '1' },
        { key: 'h', label: 'Step size h', type: 'number', default: '0.1' },
        { key: 'steps', label: 'Number of steps', type: 'number', default: '10', step: '1' },
        { key: 'exact', label: 'Exact solution y(x) (optional)', type: 'text', default: 'e^x' },
      ];
    case 'bayes':
      return [
        { key: 'pA', label: 'Prior P(A)', type: 'number', default: '0.01' },
        { key: 'pBA', label: 'Sensitivity P(B | A)', type: 'number', default: '0.9' },
        { key: 'pBnotA', label: 'False positive P(B | Aᶜ)', type: 'number', default: '0.09' },
      ];
    case 'dist-binomial':
      return [
        { key: 'n', label: 'Trials (n)', type: 'number', default: '10', step: '1' },
        { key: 'p', label: 'Success prob (p)', type: 'number', default: '0.5' },
        { key: 'mode', label: 'Probability type', type: 'select', default: 'eq', options: [{ value: 'eq', label: 'P(X = k)' }, { value: 'le', label: 'P(X ≤ k)' }, { value: 'ge', label: 'P(X ≥ k)' }, { value: 'between', label: 'P(k₁ ≤ X ≤ k₂)' }] },
        { key: 'k', label: 'k (or k₁)', type: 'number', default: '5', step: '1' },
        { key: 'k2', label: 'k₂ (for between)', type: 'number', default: '7', step: '1' },
      ];
    case 'dist-poisson':
      return [
        { key: 'lambda', label: 'Rate λ', type: 'number', default: '4' },
        { key: 'mode', label: 'Probability type', type: 'select', default: 'le', options: [{ value: 'eq', label: 'P(X = k)' }, { value: 'le', label: 'P(X ≤ k)' }, { value: 'ge', label: 'P(X ≥ k)' }, { value: 'between', label: 'P(k₁ ≤ X ≤ k₂)' }] },
        { key: 'k', label: 'k', type: 'number', default: '5', step: '1' },
        { key: 'k2', label: 'k₂', type: 'number', default: '7', step: '1' },
      ];
    case 'dist-geometric':
    case 'dist-bernoulli':
      return [
        { key: 'p', label: 'Probability p', type: 'number', default: '0.3' },
        { key: 'mode', label: 'Probability type', type: 'select', default: 'eq', options: [{ value: 'eq', label: 'P(X = k)' }, { value: 'le', label: 'P(X ≤ k)' }, { value: 'ge', label: 'P(X ≥ k)' }] },
        { key: 'k', label: 'k', type: 'number', default: kind === 'dist-bernoulli' ? '1' : '3', step: '1' },
      ];
    case 'dist-normal':
      return [
        { key: 'mu', label: 'Mean (μ)', type: 'number', default: '0' },
        { key: 'sigma', label: 'Std Dev (σ)', type: 'number', default: '1' },
        { key: 'mode', label: 'Probability type', type: 'select', default: 'le', options: [{ value: 'le', label: 'P(X ≤ x)' }, { value: 'ge', label: 'P(X ≥ x)' }, { value: 'between', label: 'P(x₁ ≤ X ≤ x₂)' }, { value: 'eq', label: 'Point P(X = x)' }] },
        { key: 'x', label: 'x (or x₁)', type: 'number', default: '1.96' },
        { key: 'x2', label: 'x₂ (for between)', type: 'number', default: '1.96' },
      ];
    case 'dist-uniform':
      return [
        { key: 'a', label: 'Lower bound a', type: 'number', default: '0' },
        { key: 'b', label: 'Upper bound b', type: 'number', default: '10' },
        { key: 'mode', label: 'Probability type', type: 'select', default: 'between', options: [{ value: 'le', label: 'P(X ≤ x)' }, { value: 'ge', label: 'P(X ≥ x)' }, { value: 'between', label: 'P(x₁ ≤ X ≤ x₂)' }] },
        { key: 'x', label: 'x₁', type: 'number', default: '2' },
        { key: 'x2', label: 'x₂', type: 'number', default: '7' },
      ];
    case 'dist-exponential':
      return [
        { key: 'lambda', label: 'Rate λ', type: 'number', default: '0.5' },
        { key: 'mode', label: 'Probability type', type: 'select', default: 'le', options: [{ value: 'le', label: 'P(X ≤ x)' }, { value: 'ge', label: 'P(X ≥ x)' }, { value: 'between', label: 'P(x₁ ≤ X ≤ x₂)' }] },
        { key: 'x', label: 'x₁', type: 'number', default: '2' },
        { key: 'x2', label: 'x₂', type: 'number', default: '4' },
      ];
    case 'dist-t':
    case 'dist-chi2':
      return [
        { key: 'df', label: 'Degrees of freedom', type: 'number', default: kind === 'dist-t' ? '10' : '5' },
        { key: 'mode', label: 'Probability type', type: 'select', default: 'le', options: [{ value: 'le', label: 'P(X ≤ x)' }, { value: 'ge', label: 'P(X ≥ x)' }, { value: 'between', label: 'P(x₁ ≤ X ≤ x₂)' }] },
        { key: 'x', label: 'x₁', type: 'number', default: kind === 'dist-t' ? '1.812' : '11.07' },
        { key: 'x2', label: 'x₂', type: 'number', default: '2' },
      ];
    case 'dist-f':
      return [
        { key: 'df', label: 'Numerator df (d₁)', type: 'number', default: '5' },
        { key: 'df2', label: 'Denominator df (d₂)', type: 'number', default: '10' },
        { key: 'mode', label: 'Probability type', type: 'select', default: 'ge', options: [{ value: 'le', label: 'P(F ≤ x)' }, { value: 'ge', label: 'P(F ≥ x)' }] },
        { key: 'x', label: 'x', type: 'number', default: '3.33' },
      ];
    case 'descriptive':
      return [{ key: 'data', label: 'Data values (comma or space separated)', type: 'text', default: '12, 15, 18, 20, 22, 22, 25, 28, 30, 58' }];
    case 'pearson':
    case 'spearman':
    case 'regression':
    case 'pca':
      return [
        { key: 'xs', label: 'X values', type: 'text', default: kind === 'spearman' ? '10, 10, 20, 30, 40' : '1, 2, 3, 4, 5' },
        { key: 'ys', label: 'Y values', type: 'text', default: kind === 'spearman' ? '1, 2, 3, 4, 5' : '2.1, 3.9, 6.2, 7.8, 10.1' },
      ];
    case 'ci-z':
    case 'ci-t':
      return [
        { key: 'mean', label: 'Sample mean x̄', type: 'number', default: '100' },
        { key: 'sd', label: kind === 'ci-z' ? 'Population σ' : 'Sample s', type: 'number', default: '15' },
        { key: 'n', label: 'Sample size n', type: 'number', default: '36', step: '1' },
        { key: 'conf', label: 'Confidence level', type: 'number', default: '0.95' },
      ];
    case 'ci-prop':
      return [
        { key: 'x', label: 'Successes x', type: 'number', default: '62', step: '1' },
        { key: 'n', label: 'Sample size n', type: 'number', default: '100', step: '1' },
        { key: 'conf', label: 'Confidence level', type: 'number', default: '0.95' },
      ];
    case 'hyp-z':
    case 'hyp-t':
      return [
        { key: 'mean', label: 'Sample mean x̄', type: 'number', default: '105' },
        { key: 'mu0', label: 'Null mean μ₀', type: 'number', default: '100' },
        { key: 'sd', label: kind === 'hyp-z' ? 'Population σ' : 'Sample s', type: 'number', default: '15' },
        { key: 'n', label: 'Sample size n', type: 'number', default: '36', step: '1' },
        { key: 'alpha', label: 'Significance α', type: 'number', default: '0.05' },
        { key: 'tail', label: 'Alternative Tail', type: 'select', default: 'two', options: [{ value: 'two', label: 'Two-tailed (≠)' }, { value: 'left', label: 'Left-tailed (<)' }, { value: 'right', label: 'Right-tailed (>)' }] },
      ];
    case 'hyp-welch':
      return [
        { key: 'm1', label: 'Mean 1', type: 'number', default: '82' },
        { key: 's1', label: 'SD 1', type: 'number', default: '8' },
        { key: 'n1', label: 'n₁', type: 'number', default: '25', step: '1' },
        { key: 'm2', label: 'Mean 2', type: 'number', default: '76' },
        { key: 's2', label: 'SD 2', type: 'number', default: '10' },
        { key: 'n2', label: 'n₂', type: 'number', default: '28', step: '1' },
        { key: 'alpha', label: 'α', type: 'number', default: '0.05' },
        { key: 'tail', label: 'Tail', type: 'select', default: 'two', options: [{ value: 'two', label: 'Two-tailed' }, { value: 'left', label: 'Left-tailed' }, { value: 'right', label: 'Right-tailed' }] },
      ];
    case 'hyp-prop':
      return [
        { key: 'x', label: 'Successes x', type: 'number', default: '60', step: '1' },
        { key: 'n', label: 'Sample size n', type: 'number', default: '100', step: '1' },
        { key: 'p0', label: 'Null proportion p₀', type: 'number', default: '0.5' },
        { key: 'alpha', label: 'α', type: 'number', default: '0.05' },
        { key: 'tail', label: 'Tail', type: 'select', default: 'two', options: [{ value: 'two', label: 'Two-tailed' }, { value: 'left', label: 'Left-tailed' }, { value: 'right', label: 'Right-tailed' }] },
      ];
    case 'hyp-chi2-gof':
      return [
        { key: 'obs', label: 'Observed counts', type: 'text', default: '18, 22, 16, 24' },
        { key: 'exp', label: 'Expected counts', type: 'text', default: '20, 20, 20, 20' },
        { key: 'alpha', label: 'α', type: 'number', default: '0.05' },
      ];
    case 'hyp-paired-t':
      return [
        { key: 'before', label: 'Sample 1 / Before values', type: 'text', default: '82, 85, 79, 90, 88, 76' },
        { key: 'after', label: 'Sample 2 / After values', type: 'text', default: '78, 81, 77, 84, 83, 74' },
        { key: 'alpha', label: 'Significance level α', type: 'number', default: '0.05' },
        { key: 'tail', label: 'Tail', type: 'select', default: 'two', options: [{ value: 'two', label: 'Two-tailed' }, { value: 'left', label: 'Left-tailed' }, { value: 'right', label: 'Right-tailed' }] },
      ];
    case 'hyp-chi2-indep':
      return [
        { key: 'table', label: 'Contingency table (rows of comma-separated counts)', type: 'matrix', default: '30, 10\n15, 25' },
        { key: 'alpha', label: 'Significance level α', type: 'number', default: '0.05' },
      ];
    case 'dist-hypergeometric':
      return [
        { key: 'N', label: 'Population size N', type: 'number', default: '52', step: '1' },
        { key: 'K', label: 'Success states in population K', type: 'number', default: '13', step: '1' },
        { key: 'n', label: 'Draws without replacement n', type: 'number', default: '5', step: '1' },
        { key: 'k', label: 'Observed successes k', type: 'number', default: '2', step: '1' },
        { key: 'k2', label: 'Upper bound k₂ (for between)', type: 'number', default: '3', step: '1' },
        { key: 'mode', label: 'Probability mode', type: 'select', default: 'eq', options: [{ value: 'eq', label: 'P(X = k)' }, { value: 'le', label: 'P(X ≤ k)' }, { value: 'ge', label: 'P(X ≥ k)' }, { value: 'between', label: 'P(k ≤ X ≤ k₂)' }] },
      ];
    case 'hyp-f':
      return [
        { key: 's1', label: 'Sample SD s₁', type: 'number', default: '4.5' },
        { key: 'n1', label: 'n₁', type: 'number', default: '16', step: '1' },
        { key: 's2', label: 'Sample SD s₂', type: 'number', default: '3.0' },
        { key: 'n2', label: 'n₂', type: 'number', default: '16', step: '1' },
        { key: 'alpha', label: 'α', type: 'number', default: '0.05' },
        { key: 'tail', label: 'Tail', type: 'select', default: 'two', options: [{ value: 'two', label: 'Two-tailed' }, { value: 'left', label: 'Left-tailed' }, { value: 'right', label: 'Right-tailed' }] },
      ];
    case 'hyp-anova':
      return [
        { key: 'groups', label: 'Groups (one group per line)', type: 'matrix', default: '12, 14, 15, 13\n18, 19, 20, 17\n10, 11, 13, 12' },
        { key: 'alpha', label: 'α', type: 'number', default: '0.05' },
      ];
    case 'lpp-graphical':
      return [
        { key: 'goal', label: 'Goal', type: 'select', default: 'max', options: [{ value: 'max', label: 'Maximize' }, { value: 'min', label: 'Minimize' }] },
        { key: 'c1', label: 'Objective c₁ (x)', type: 'number', default: '3' },
        { key: 'c2', label: 'Objective c₂ (y)', type: 'number', default: '2' },
        { key: 'cons', label: 'Constraints (a, b, <= or >=, rhs per line)', type: 'matrix', default: '1, 1, <=, 4\n1, 0, <=, 2' },
      ];
    case 'simplex':
      return [
        { key: 'c', label: 'Objective coefficients c (max c·x)', type: 'text', default: '3, 2' },
        { key: 'matA', label: 'Constraint matrix A (≤)', type: 'matrix', default: '1, 1\n1, 0' },
        { key: 'b', label: 'RHS vector b (≥ 0)', type: 'text', default: '4, 2' },
      ];
    case 'transport-nwc':
    case 'transport-lc':
      return [
        { key: 'costs', label: 'Cost matrix', type: 'matrix', default: '2, 3\n4, 1' },
        { key: 'supply', label: 'Supply', type: 'text', default: '20, 30' },
        { key: 'demand', label: 'Demand', type: 'text', default: '25, 25' },
      ];
    case 'sets':
      return [
        { key: 'a', label: 'Set A (comma-separated)', type: 'text', default: '1, 2, 3, 4' },
        { key: 'b', label: 'Set B (comma-separated)', type: 'text', default: '3, 4, 5, 6' },
      ];
    case 'truth-table':
      return [
        { key: 'op', label: 'Logical operator', type: 'select', default: 'implies', options: [{ value: 'and', label: 'AND (∧)' }, { value: 'or', label: 'OR (∨)' }, { value: 'xor', label: 'XOR (⊕)' }, { value: 'implies', label: 'Implies (→)' }, { value: 'iff', label: 'Iff (↔)' }, { value: 'nand', label: 'NAND (↑)' }, { value: 'nor', label: 'NOR (↓)' }] },
      ];
    case 'graph-dijkstra':
      return [
        { key: 'adj', label: 'Adjacency weight matrix (0 = no edge)', type: 'matrix', default: '0, 4, 1, 0\n4, 0, 2, 5\n1, 2, 0, 8\n0, 5, 8, 0' },
        { key: 'src', label: 'Source vertex (0-based)', type: 'number', default: '0', step: '1' },
        { key: 'dst', label: 'Target vertex (0-based)', type: 'number', default: '3', step: '1' },
      ];
    case 'dft':
      return [{ key: 'sig', label: 'Signal samples x[n]', type: 'text', default: '1, 0, -1, 0, 1, 0, -1, 0' }];
    case 'info-theory':
      return [
        { key: 'p', label: 'Distribution P (sums to 1)', type: 'text', default: '0.5, 0.25, 0.25' },
        { key: 'q', label: 'Distribution Q (optional, for KL)', type: 'text', default: '0.333, 0.333, 0.334' },
      ];
    case 'activations':
      return [{ key: 'z', label: 'Logits vector z', type: 'text', default: '-2, -0.5, 0, 1.5, 3' }];
    case 'gradient-descent':
      return [
        { key: 'expr', label: 'Loss function f(x)', type: 'text', default: 'x^2 + 2*sin(x)' },
        { key: 'x0', label: 'Start x₀', type: 'number', default: '3' },
        { key: 'lr', label: 'Learning rate η', type: 'number', default: '0.1' },
        { key: 'steps', label: 'Iterations', type: 'number', default: '30', step: '1' },
      ];
    case 'similarity':
      return [
        { key: 'u', label: 'Vector u', type: 'text', default: '1, 2, 3' },
        { key: 'v', label: 'Vector v', type: 'text', default: '2, 4, 5' },
      ];
    case 'markov':
      return [
        { key: 'P', label: 'Transition matrix P (rows sum to 1)', type: 'matrix', default: '0.7, 0.3\n0.4, 0.6' },
        { key: 'pi', label: 'Initial state distribution π₀', type: 'text', default: '1, 0' },
        { key: 'steps', label: 'Steps n', type: 'number', default: '10', step: '1' },
      ];
    case 'loss':
      return [
        { key: 'y', label: 'Actual values y', type: 'text', default: '3, 5, 2.5, 7' },
        { key: 'yh', label: 'Predicted values ŷ', type: 'text', default: '2.5, 5.2, 2, 7.8' },
      ];
    case 'graph-lab':
      return [
        { key: 'expr', label: 'Function f(x)', type: 'text', default: 'sin(x) + 0.3*x' },
        { key: 'expr2', label: 'Function g(x) (optional)', type: 'text', default: 'cos(x)' },
        { key: 'xMin', label: 'x min', type: 'number', default: '-8' },
        { key: 'xMax', label: 'x max', type: 'number', default: '8' },
      ];
  }
}

function parseMatrixText(raw: string): Matrix {
  const lines = raw.trim().split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) throw new Error('Matrix cannot be empty.');
  return lines.map((line, i) => parseNumberList(line, `row ${i + 1}`));
}

function runSolver(kind: CalculatorDef['kind'], v: Record<string, string>): SolverResult<any> {
  try {
    switch (kind) {
      case 'arithmetic': return evaluateArithmetic(v.expr);
      case 'fraction': return fractionOps(parseNumberInput(v.n1), parseNumberInput(v.d1), v.op as any, parseNumberInput(v.n2), parseNumberInput(v.d2));
      case 'quadratic': return quadraticSolver(parseNumberInput(v.a), parseNumberInput(v.b), parseNumberInput(v.c));
      case 'sequence': return sequenceSolver(v.type as any, parseNumberInput(v.a1), parseNumberInput(v.step), parseNumberInput(v.n));
      case 'combinatorics': return combinatoricsSolver(parseNumberInput(v.n), parseNumberInput(v.r));
      case 'complex': return complexOps(parseNumberInput(v.a), parseNumberInput(v.b), parseNumberInput(v.c), parseNumberInput(v.d), v.op as any);
      case 'gcd-lcm': return gcdLcmSolver(parseNumberInput(v.a), parseNumberInput(v.b));
      case 'derivative': return derivativeSolver(v.expr, parseNumberInput(v.order), v.at.trim() ? parseNumberInput(v.at) : undefined);
      case 'integral': return integralSolver(v.expr, v.a.trim() ? parseNumberInput(v.a) : undefined, v.b.trim() ? parseNumberInput(v.b) : undefined);
      case 'limit': return limitSolver(v.expr, parseNumberInput(v.x0));
      case 'tangent': return tangentNormalSolver(v.expr, parseNumberInput(v.x0));
      case 'taylor': return taylorSeries(v.expr, parseNumberInput(v.center), parseNumberInput(v.deg));
      case 'gradient': return gradientSolver(v.expr, parseNumberInput(v.x0), parseNumberInput(v.y0));
      case 'double-integral': return doubleIntegral(v.expr, parseNumberInput(v.xMin), parseNumberInput(v.xMax), parseNumberInput(v.yMin), parseNumberInput(v.yMax));
      case 'area-between': return integralApplications('area-between', v.expr, v.expr2, parseNumberInput(v.a), parseNumberInput(v.b));
      case 'arc-length': return integralApplications('arc-length', v.expr, '', parseNumberInput(v.a), parseNumberInput(v.b));
      case 'volume-disk': return integralApplications('volume-disk', v.expr, '', parseNumberInput(v.a), parseNumberInput(v.b));
      case 'matrix-arith': return matrixArithmetic(parseMatrixText(v.matA), v.op === 'transpose' || v.op === 'scalar' ? null : parseMatrixText(v.matB), v.op as any, parseNumberInput(v.scalar || '1'));
      case 'matrix-det': return matrixDeterminant(parseMatrixText(v.matA));
      case 'matrix-inv': return matrixInverse(parseMatrixText(v.matA));
      case 'matrix-rank': return matrixRank(parseMatrixText(v.matA));
      case 'matrix-rref': return matrixRREF(parseMatrixText(v.matA));
      case 'linear-gj': return solveLinearSystem(parseMatrixText(v.matA), parseNumberList(v.vecB), 'gauss-jordan');
      case 'linear-gauss': return solveLinearSystem(parseMatrixText(v.matA), parseNumberList(v.vecB), 'gaussian');
      case 'cramer': return cramersRule(parseMatrixText(v.matA), parseNumberList(v.vecB));
      case 'lu': return luDecomposition(parseMatrixText(v.matA));
      case 'qr': return qrDecomposition(parseMatrixText(v.matA));
      case 'cholesky': return choleskyDecomposition(parseMatrixText(v.matA));
      case 'eigen': return eigenSolver(parseMatrixText(v.matA));
      case 'svd': return svd2x2(parseMatrixText(v.matA));
      case 'vector-ops': return vectorOps(parseNumberList(v.u), parseNumberList(v.v));
      case 'lin-indep': return isLinearlyIndependent(parseMatrixText(v.matA));
      case 'bisection': return bisectionMethod(v.expr, parseNumberInput(v.a), parseNumberInput(v.b), parseNumberInput(v.tol));
      case 'newton-raphson': return newtonRaphsonMethod(v.expr, parseNumberInput(v.x0), parseNumberInput(v.tol));
      case 'secant': return secantMethod(v.expr, parseNumberInput(v.x0), parseNumberInput(v.x1), parseNumberInput(v.tol));
      case 'regula-falsi': return regulaFalsiMethod(v.expr, parseNumberInput(v.a), parseNumberInput(v.b), parseNumberInput(v.tol));
      case 'fixed-point': return fixedPointMethod(v.expr, parseNumberInput(v.x0), parseNumberInput(v.tol));
      case 'newton-forward': return newtonEqualSpacing(parseNumberList(v.xs), parseNumberList(v.ys), parseNumberInput(v.target), 'forward');
      case 'newton-backward': return newtonEqualSpacing(parseNumberList(v.xs), parseNumberList(v.ys), parseNumberInput(v.target), 'backward');
      case 'newton-divided': return newtonDividedDifference(parseNumberList(v.xs), parseNumberList(v.ys), parseNumberInput(v.target));
      case 'lagrange': return lagrangeInterpolation(parseNumberList(v.xs), parseNumberList(v.ys), parseNumberInput(v.target));
      case 'cubic-spline': return cubicSpline(parseNumberList(v.xs), parseNumberList(v.ys), parseNumberInput(v.target));
      case 'num-diff': return numericalDiff(v.expr, parseNumberInput(v.x), parseNumberInput(v.h));
      case 'trapezoidal':
      case 'simpson13':
      case 'simpson38':
        return v.mode === 'table'
          ? numericalIntegration(kind, { xs: parseNumberList(v.xs), ys: parseNumberList(v.ys) })
          : numericalIntegration(kind, { expr: v.expr, a: parseNumberInput(v.a), b: parseNumberInput(v.b), n: parseNumberInput(v.n) });
      case 'romberg': return rombergIntegration(v.expr, parseNumberInput(v.a), parseNumberInput(v.b), parseNumberInput(v.levels));
      case 'gauss-jacobi':
      case 'gauss-seidel':
      case 'sor':
        return iterativeLinearSolver(
          kind === 'gauss-jacobi' ? 'jacobi' : kind === 'gauss-seidel' ? 'seidel' : 'sor',
          parseMatrixText(v.matA),
          parseNumberList(v.vecB),
          { tol: parseNumberInput(v.tol), maxIter: parseNumberInput(v.maxIter), omega: v.omega ? parseNumberInput(v.omega) : undefined, autoReorder: v.reorder === 'true' }
        );
      case 'ode-euler':
      case 'ode-heun':
      case 'ode-rk4':
        return odeSolver(kind === 'ode-euler' ? 'euler' : kind === 'ode-heun' ? 'heun' : 'rk4', v.expr, parseNumberInput(v.x0), parseNumberInput(v.y0), parseNumberInput(v.h), parseNumberInput(v.steps), v.exact);
      case 'bayes': return bayesTheorem(parseNumberInput(v.pA), parseNumberInput(v.pBA), parseNumberInput(v.pBnotA));
      case 'dist-binomial': return discreteDistribution('binomial', { n: parseNumberInput(v.n), p: parseNumberInput(v.p), k: parseNumberInput(v.k), k2: parseNumberInput(v.k2 || v.k), mode: v.mode as TailMode });
      case 'dist-poisson': return discreteDistribution('poisson', { lambda: parseNumberInput(v.lambda), k: parseNumberInput(v.k), k2: parseNumberInput(v.k2 || v.k), mode: v.mode as TailMode });
      case 'dist-geometric': return discreteDistribution('geometric', { p: parseNumberInput(v.p), k: parseNumberInput(v.k), mode: v.mode as TailMode });
      case 'dist-bernoulli': return discreteDistribution('bernoulli', { p: parseNumberInput(v.p), k: parseNumberInput(v.k), mode: v.mode as TailMode });
      case 'dist-hypergeometric': return hypergeometricDistribution(parseNumberInput(v.N), parseNumberInput(v.K), parseNumberInput(v.n), parseNumberInput(v.k), v.mode as TailMode, v.k2 ? parseNumberInput(v.k2) : undefined);
      case 'dist-normal': return continuousDistribution('normal', { mu: parseNumberInput(v.mu), sigma: parseNumberInput(v.sigma), x: parseNumberInput(v.x), x2: parseNumberInput(v.x2 || v.x), mode: v.mode as TailMode });
      case 'dist-uniform': return continuousDistribution('uniform', { a: parseNumberInput(v.a), b: parseNumberInput(v.b), x: parseNumberInput(v.x), x2: parseNumberInput(v.x2 || v.x), mode: v.mode as TailMode });
      case 'dist-exponential': return continuousDistribution('exponential', { lambda: parseNumberInput(v.lambda), x: parseNumberInput(v.x), x2: parseNumberInput(v.x2 || v.x), mode: v.mode as TailMode });
      case 'dist-t': return continuousDistribution('t', { df: parseNumberInput(v.df), x: parseNumberInput(v.x), x2: parseNumberInput(v.x2 || v.x), mode: v.mode as TailMode });
      case 'dist-chi2': return continuousDistribution('chi2', { df: parseNumberInput(v.df), x: parseNumberInput(v.x), x2: parseNumberInput(v.x2 || v.x), mode: v.mode as TailMode });
      case 'dist-f': return continuousDistribution('f', { df: parseNumberInput(v.df), df2: parseNumberInput(v.df2), x: parseNumberInput(v.x), mode: v.mode as TailMode });
      case 'descriptive': return descriptiveStats(parseNumberList(v.data));
      case 'pearson': return pearsonCorrelation(parseNumberList(v.xs), parseNumberList(v.ys));
      case 'spearman': return spearmanCorrelation(parseNumberList(v.xs), parseNumberList(v.ys));
      case 'regression': return linearRegression(parseNumberList(v.xs), parseNumberList(v.ys));
      case 'ci-z': return confidenceInterval('z', { mean: parseNumberInput(v.mean), sd: parseNumberInput(v.sd), n: parseNumberInput(v.n), confLevel: parseNumberInput(v.conf) });
      case 'ci-t': return confidenceInterval('t', { mean: parseNumberInput(v.mean), sd: parseNumberInput(v.sd), n: parseNumberInput(v.n), confLevel: parseNumberInput(v.conf) });
      case 'ci-prop': return confidenceInterval('proportion', { successes: parseNumberInput(v.x), n: parseNumberInput(v.n), confLevel: parseNumberInput(v.conf) });
      case 'hyp-z': return oneSampleZTest(parseNumberInput(v.mean), parseNumberInput(v.mu0), parseNumberInput(v.sd), parseNumberInput(v.n), parseNumberInput(v.alpha), v.tail as TailType);
      case 'hyp-t': return oneSampleTTest(parseNumberInput(v.mean), parseNumberInput(v.mu0), parseNumberInput(v.sd), parseNumberInput(v.n), parseNumberInput(v.alpha), v.tail as TailType);
      case 'hyp-welch': return welchTTest(parseNumberInput(v.m1), parseNumberInput(v.s1), parseNumberInput(v.n1), parseNumberInput(v.m2), parseNumberInput(v.s2), parseNumberInput(v.n2), parseNumberInput(v.alpha), v.tail as TailType);
      case 'hyp-paired-t': return pairedTTest(parseNumberList(v.before), parseNumberList(v.after), parseNumberInput(v.alpha), v.tail as TailType);
      case 'hyp-prop': return proportionZTest(parseNumberInput(v.x), parseNumberInput(v.n), parseNumberInput(v.p0), parseNumberInput(v.alpha), v.tail as TailType);
      case 'hyp-chi2-gof': return chiSquareGoF(parseNumberList(v.obs), parseNumberList(v.exp), parseNumberInput(v.alpha));
      case 'hyp-chi2-indep': return chiSquareIndependence(parseMatrixText(v.table), parseNumberInput(v.alpha));
      case 'hyp-f': return fVarianceTest(parseNumberInput(v.s1), parseNumberInput(v.n1), parseNumberInput(v.s2), parseNumberInput(v.n2), parseNumberInput(v.alpha), v.tail as TailType);
      case 'hyp-anova': return oneWayANOVA(parseMatrixText(v.groups), parseNumberInput(v.alpha));
      case 'lpp-graphical': {
        const cons = v.cons.trim().split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
          const parts = line.split(',').map((s) => s.trim());
          return { a: parseNumberInput(parts[0]), b: parseNumberInput(parts[1]), op: (parts[2] === '>=' ? '>=' : '<=') as '<=' | '>=', rhs: parseNumberInput(parts[3]) };
        });
        return graphicalLPP(parseNumberInput(v.c1), parseNumberInput(v.c2), cons, v.goal as 'max' | 'min');
      }
      case 'simplex': return simplexMax(parseNumberList(v.c), parseMatrixText(v.matA), parseNumberList(v.b));
      case 'transport-nwc': return transportationSolver(parseMatrixText(v.costs), parseNumberList(v.supply), parseNumberList(v.demand), 'nwc');
      case 'transport-lc': return transportationSolver(parseMatrixText(v.costs), parseNumberList(v.supply), parseNumberList(v.demand), 'least-cost');
      case 'sets': return setOperations(v.a, v.b);
      case 'truth-table': return truthTableSolver(v.op as any);
      case 'graph-dijkstra': return graphAlgorithms(parseMatrixText(v.adj), parseNumberInput(v.src), parseNumberInput(v.dst));
      case 'dft': return dftAnalyzer(parseNumberList(v.sig));
      case 'info-theory': return infoTheory(parseNumberList(v.p), v.q.trim() ? parseNumberList(v.q) : undefined);
      case 'activations': return mlActivations(parseNumberList(v.z));
      case 'gradient-descent': return gradientDescent1D(v.expr, parseNumberInput(v.x0), parseNumberInput(v.lr), parseNumberInput(v.steps));
      case 'similarity': return similarityMetrics(parseNumberList(v.u), parseNumberList(v.v));
      case 'markov': return markovChainSolver(parseMatrixText(v.P), parseNumberList(v.pi), parseNumberInput(v.steps));
      case 'pca': return pca2D(parseNumberList(v.xs), parseNumberList(v.ys));
      case 'loss': return lossFunctions(parseNumberList(v.y), parseNumberList(v.yh));
      case 'graph-lab': {
        const xMin = parseNumberInput(v.xMin);
        const xMax = parseNumberInput(v.xMax);
        if (xMin >= xMax) return errorResult('x min must be less than x max.');
        return {
          status: 'ok',
          summary: `Plotting f(x) = ${v.expr}${v.expr2.trim() ? ` and g(x) = ${v.expr2}` : ''} on [${xMin}, ${xMax}]`,
          steps: [],
          warnings: [],
          errors: [],
          plot: {
            type: 'function',
            title: `Graph of ${v.expr}${v.expr2.trim() ? ` & ${v.expr2}` : ''}`,
            payload: { expr: v.expr, expr2: v.expr2.trim() || undefined, xMin, xMax },
          },
        };
      }
    }
  } catch (e) {
    return errorResult((e as Error).message);
  }
}

export const CalculatorWorkspace: React.FC<{ calc: CalculatorDef }> = ({ calc }) => {
  const fields = getFieldsForKind(calc.kind);
  const defaults = Object.fromEntries(fields.map((f) => [f.key, f.default]));
  const [values, setValues] = useState<Record<string, string>>(defaults);
  const [result, setResult] = useState<SolverResult<any> | null>(null);
  const [isExample, setIsExample] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [fav, setFav] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setFav(getFavorites().includes(calc.slug));
    recordRecent(calc.slug, calc.shortTitle);
    setResult(runSolver(calc.kind, defaults));
    setIsExample(true);
    setIsDirty(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calc.slug]);

  const handleFieldChange = (key: string, nextVal: string) => {
    setValues((prev) => ({ ...prev, [key]: nextVal }));
    setIsDirty(true);
  };

  const handleCalculate = (e?: React.FormEvent) => {
    e?.preventDefault();
    const res = runSolver(calc.kind, values);
    setResult(res);
    setIsExample(false);
    setIsDirty(false);
  };

  const handleReset = () => {
    setValues(defaults);
    setResult(runSolver(calc.kind, defaults));
    setIsExample(true);
    setIsDirty(false);
  };

  const toggleFav = () => {
    setFav(toggleFavorite(calc.slug));
  };

  const copySummary = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(`${calc.title}: ${result.summary}${result.resultLatex ? `\n${result.resultLatex}` : ''}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  const statusMeta = result
    ? {
        ok: { label: 'Verified result', color: 'var(--ok)', bg: 'var(--ok-soft)', icon: CheckCircle2 },
        approximate: { label: 'Numerical approximation', color: 'var(--primary)', bg: 'var(--primary-soft)', icon: Sparkles },
        warning: { label: 'Review warnings', color: 'var(--warn)', bg: 'var(--warn-soft)', icon: AlertTriangle },
        undefined: { label: 'Undefined / singular', color: 'var(--warn)', bg: 'var(--warn-soft)', icon: AlertTriangle },
        error: { label: 'Input or domain error', color: 'var(--err)', bg: 'var(--err-soft)', icon: XCircle },
      }[result.status]
    : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Input Panel */}
      <form onSubmit={handleCalculate} className="lg:col-span-5 surface-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border)]">
          <h2 className="text-base font-bold">Inputs &amp; parameters</h2>
          <div className="flex items-center gap-1.5 no-print">
            <button type="button" onClick={toggleFav} className="btn-secondary !p-1.5" aria-label={fav ? 'Remove from saved tools' : 'Save tool to favorites'} title={fav ? 'Saved' : 'Save tool'}>
              <Bookmark size={14} fill={fav ? 'currentColor' : 'none'} style={{ color: fav ? 'var(--primary)' : undefined }} />
            </button>
            <button type="button" onClick={handleReset} className="btn-secondary !px-2 !py-1.5 text-xs" title="Reset to preloaded example">
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {fields.map((f) => (
            <div key={f.key}>
              {f.type === 'checkbox' ? (
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={values[f.key] === 'true'}
                    onChange={(e) => handleFieldChange(f.key, String(e.target.checked))}
                    className="w-4 h-4 accent-[var(--primary)]"
                  />
                  <span>{f.label}</span>
                </label>
              ) : (
                <>
                  <label htmlFor={`field-${f.key}`} className="block text-xs font-medium mb-1" style={{ color: 'var(--fg-muted)' }}>
                    {f.label}
                  </label>
                  {f.type === 'select' ? (
                    <select
                      id={`field-${f.key}`}
                      className="field-input"
                      value={values[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                    >
                      {f.options?.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  ) : f.type === 'matrix' ? (
                    <textarea
                      id={`field-${f.key}`}
                      rows={4}
                      className="field-input font-mono-num text-sm"
                      value={values[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      spellCheck={false}
                    />
                  ) : (
                    <input
                      id={`field-${f.key}`}
                      type={f.type === 'number' ? 'number' : 'text'}
                      step={f.type === 'number' ? f.step || 'any' : undefined}
                      className="field-input font-mono-num"
                      value={values[f.key]}
                      placeholder={f.placeholder}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      spellCheck={false}
                    />
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        <button type="submit" className="btn-primary w-full">
          <Play size={14} /> Calculate
        </button>

        {calc.formulaLatex && (
          <div className="pt-3 border-t border-[var(--border)]">
            <div className="text-[11px] font-mono-num uppercase tracking-wider mb-1" style={{ color: 'var(--fg-subtle)' }}>
              Formula
            </div>
            <KaTeX latex={calc.formulaLatex} display />
          </div>
        )}
      </form>

      {/* Output / Solution Panel */}
      <div className="lg:col-span-7 space-y-5 min-w-0" aria-live="polite">
        {result && statusMeta && (
          <>
            <div className="surface-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded"
                    style={{ color: statusMeta.color, backgroundColor: statusMeta.bg }}
                  >
                    <statusMeta.icon size={13} /> {statusMeta.label}
                  </span>
                  {isExample && !isDirty && (
                    <span className="text-[11px] font-mono-num px-2 py-0.5 rounded border border-[var(--border)]" style={{ color: 'var(--fg-subtle)' }}>
                      Preloaded example
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 no-print">
                  <button type="button" onClick={copySummary} className="btn-secondary !px-2.5 !py-1 text-xs">
                    <Copy size={12} /> {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button type="button" onClick={() => window.print()} className="btn-secondary !px-2.5 !py-1 text-xs">
                    <Printer size={12} /> Print
                  </button>
                </div>
              </div>

              {isDirty && (
                <div className="text-xs px-3 py-2 rounded border" style={{ backgroundColor: 'var(--accent-2-soft)', borderColor: 'var(--accent-2)', color: 'var(--warn)' }}>
                  Inputs changed — select <strong>Calculate</strong> to update this result.
                </div>
              )}

              <p className="text-base font-semibold leading-snug" style={{ color: result.status === 'error' ? 'var(--err)' : 'var(--fg)' }}>
                {result.summary}
              </p>

              {result.resultLatex && (
                <div className="surface-subtle p-3 overflow-x-auto">
                  <KaTeX latex={result.resultLatex} display />
                </div>
              )}

              {result.verification && (
                <div
                  className="text-xs px-3 py-2 rounded-lg flex items-center gap-2"
                  style={{
                    backgroundColor: result.verification.passed ? 'var(--ok-soft)' : 'var(--warn-soft)',
                    color: result.verification.passed ? 'var(--ok)' : 'var(--warn)',
                  }}
                >
                  <CheckCircle2 size={14} />
                  <span>
                    <strong>Verification ({result.verification.label}):</strong> {result.verification.passed ? 'PASSED' : 'CHECK'} — {result.verification.detail}
                  </span>
                </div>
              )}

              {result.warnings.length > 0 && (
                <div className="space-y-1.5">
                  {result.warnings.map((w, i) => (
                    <div key={i} className="text-xs px-3 py-2 rounded-lg flex items-start gap-2" style={{ backgroundColor: 'var(--warn-soft)', color: 'var(--warn)' }}>
                      <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {result.plot && <MathChart plot={result.plot} />}

            {result.steps.length > 0 && (
              <div className="surface-card p-5 space-y-4">
                <h2 className="text-base font-bold pb-2 border-b border-[var(--border)]">Worked steps</h2>
                <div className="space-y-4">
                  {result.steps.map((s, i) => (
                    <StepView key={i} step={s} index={i + 1} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
