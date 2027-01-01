# Feature Matrix — calculus.

Tracks implemented modules and calculators from the live registry (`src/content/registry.ts`). Deferred ideas are listed separately so nothing unbuilt is presented as complete.

| # | Module | Legacy Replaced | Implemented Calculators | Count |
|---|--------|-----------------|------------------------|-------|
| 1 | Mathematical Foundations | — | Expression evaluator, fractions, quadratic solver, AP/GP series, nPr/nCr, complex numbers, GCD/LCM | 7 |
| 2 | Differential & Integral Calculus | — | Symbolic derivatives (1st–4th), integrals, limits, tangent & normal, Taylor/Maclaurin, area between curves, arc length, volume of revolution | 8 |
| 3 | Multivariable & Vector Calculus | — | Partial derivatives & gradient (contour heatmap), double integrals | 2 |
| 4 | Linear Algebra | Rank, Elimination, Gauss-Jordan, Inverse | Matrix arithmetic, determinant, inverse (`A·A⁻¹ ≈ I`), rank, RREF, Gauss-Jordan (Rouché–Capelli), Gaussian elimination, Cramer's rule, LU, QR, Cholesky, eigenvalues/power method, 2×2 SVD, vector ops, linear independence | 15 |
| 5 | Numerical Methods | Newton Forward/Backward/Divided, Lagrange, Jacobi, Seidel, Trapezoidal, Simpson 1/3 & 3/8 | Bisection, Newton-Raphson, secant, regula falsi, fixed-point, Newton forward, Newton backward, Newton divided difference, Lagrange, cubic spline, finite differences, trapezoidal, Simpson's 1/3, Simpson's 3/8, Romberg, Gauss-Jacobi, Gauss-Seidel, SOR | 18 |
| 6 | Differential Equations | — | Euler, Heun (RK2), classical RK4 | 3 |
| 7 | Probability & Distributions | — | Bayes, Bernoulli, binomial, Poisson, geometric, hypergeometric, uniform, normal, exponential, Student's `t`, Chi-Square `χ²`, F-distribution | 12 |
| 8 | Descriptive & Inferential Statistics | Karl Pearson, Spearman Rank | Descriptive stats, Pearson `r`, Spearman `ρ` (average tied ranks), linear regression, Z/t/proportion CIs | 7 |
| 9 | Hypothesis Testing | — | One-sample Z, one-sample t, Welch two-sample t, paired t, proportion Z, Chi-Square GoF, Chi-Square independence, F-test variances, one-way ANOVA | 9 |
| 10 | Operations Research | — | Graphical LPP, simplex (standard max), transportation (NWC & Least Cost) | 4 |
| 11 | Discrete Mathematics | — | Set operations, propositional logic truth tables, BFS & Dijkstra | 3 |
| 12 | Transform Methods | — | DFT spectrum analyzer | 1 |
| 13 | Mathematics for AI & ML | — | Entropy/cross-entropy/KL, activations & softmax, 1D gradient descent, similarity metrics, Markov chains, 2D PCA, regression losses | 7 |
| 14 | Graphing Laboratory | — | Multi-function 2D plotter with discontinuity splitting and hover coordinates | 1 |

**Total implemented:** **14 modules, 97 calculators, 45 formulas, 30 original practice questions, 14 legacy redirect stubs.**

## Platform capabilities

- Dual-base static build supporting `/Calculus/` (GitHub Pages) and `/` (Vercel) from one `main` branch
- Grouped fuzzy search (`Ctrl+K` / `Cmd+K`) with spelling aliases
- Formula library with examples, common-mistake notes, KaTeX copy, and print layouts
- Build-time `Z`, `t`, `χ²`, and `F` tables with reading instructions
- Practice engine with topic/difficulty filters, first-attempt scoring, missed-only review, 4 progressive hints, and worked solutions
- Local-first progress storage (`calculus-*`) with automatic migration from `mathlab-*` and JSON export/import
- Host-specific PWA manifest, service worker, `robots.txt`, and offline fallback

## Deferred / not yet implemented

- Big-M and Two-Phase simplex
- Vogel's Approximation Method, MODI, and Hungarian assignment
- Hidden Markov Models & Viterbi algorithm
- Polynomial / multiple linear regression
- Parametric, polar, and 3D WebGL plotting
- Web Workers for very large matrix workloads
