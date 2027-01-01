# Feature Matrix — Mathematics Platform

Tracks every planned and implemented module, calculator, simulator, and learning capability. Counts on the homepage are derived directly from the live TypeScript registry (`src/content/registry.ts`).

| # | Module | Legacy Replaced | Key Implemented Capabilities |
|---|--------|-----------------|------------------------------|
| 1 | Mathematical Foundations | — | Arithmetic evaluator, Fractions, Percentages, Ratio/Proportion, Scientific notation, Exponents & Logs, Complex numbers, Polynomial ops, Quadratics, AP/GP series, Permutations & Combinations |
| 2 | Differential Calculus | — | Symbolic AST derivatives (1st–4th order), Product/Quotient/Chain rules, Limits (numeric two-sided), Tangents & Normals, Critical points & extrema, Taylor/Maclaurin series |
| 3 | Integral Calculus | — | Definite integral (Simpson/adaptive), Supported symbolic antiderivatives (verified by differentiation), Area between curves, Arc length, Volume of revolution |
| 4 | Multivariable & Vector Calculus | — | Partial derivatives, Gradient & directional derivative, Jacobian, Hessian, 2D double integral, Vector dot/cross/projection/Gram-Schmidt, Divergence & Curl, Vector field plot |
| 5 | Linear Algebra | Matrix Rank, Gauss Elimination, Gauss-Jordan Linear, Gauss-Jordan Inverse | Matrix add/sub/mul/scalar/transpose, Determinant, Cofactors & Adjugate, Inverse (verified `A·A⁻¹ ≈ I`), Rank (row/col pivoting), REF/RREF, Gaussian Elimination (`n×n`), Gauss-Jordan (Rouché–Capelli), Cramer's rule, LU, QR, Cholesky, Eigenvalues (2×2 exact + Power method), SVD (2×2 exact), Linear independence |
| 6 | Numerical Methods | Newton Forward/Backward, Newton Divided, Lagrange, Gauss-Jacobi, Gauss-Seidel, Trapezoidal, Simpson 1/3, Simpson 3/8 | Bisection, Regula Falsi, Newton-Raphson, Secant, Fixed-Point, Newton Forward/Backward/Divided, Lagrange, Cubic Spline, Numerical Differentiation, Trapezoidal, Simpson 1/3, Simpson 3/8, Romberg, Gauss-Jacobi, Gauss-Seidel, SOR, Error analysis |
| 7 | Differential Equations | — | Euler, Modified Euler / Heun (RK2), Classical RK4, Direction/slope field, Exact-vs-numerical error comparator |
| 8 | Probability | — | Basic/Conditional/Bayes, Total Probability, Bernoulli, Binomial, Poisson, Geometric, Hypergeometric, Uniform, Normal, Exponential, Student's t, Chi-Square, F-distribution (PDF/PMF, CDF, quantiles, shaded regions) |
| 9 | Statistics | Karl Pearson, Spearman Rank | Descriptive summary (mean/median/mode/weighted/geo/harm, quartiles, IQR, variance/SD, CV, skewness, kurtosis, outliers, histogram, box plot), Covariance, Pearson `r`, Spearman `ρ` (tied ranks), Linear/Polynomial/Exponential regression, Confidence intervals, LLN & CLT simulators |
| 10 | Hypothesis Testing | — | One/Two-sample Z, Proportion Z, One/Two-sample t, Welch t, Paired t, Chi-Square GoF & Independence, F-test, One-Way ANOVA + Z/t/χ² tables |
| 11 | Operations Research | — | Graphical LPP (feasible region), Simplex Method (step tableaus), Transportation (NWC, Least Cost, VAM), Hungarian Assignment |
| 12 | Discrete Mathematics | — | Set ops & Venn, Propositional logic truth tables, Boolean evaluator, Recurrence solver, Graph adjacency + BFS/DFS/Dijkstra/Kruskal |
| 13 | Transform Methods | — | Laplace transform reference & numeric evaluator, Z-transform reference, Fourier series approximator, DFT/FFT spectrum analyzer |
| 14 | Mathematics for AI & ML | — | Entropy, Cross-Entropy, Information Gain, KL Divergence, MSE/MAE/Huber, Activations (Sigmoid/Tanh/ReLU/Softmax), Gradient Descent simulator, Logistic Regression, PCA, Markov Chains, Similarity/Distance metrics, Viterbi (HMM) |
| 15 | Graphing Laboratory | — | Multi-function 2D plotter, Parametric, Polar, Contour/Heatmap (`f(x,y)`) |

### Platform Capabilities
- Global search (`Ctrl+K` / `Cmd+K`) with fuzzy matching and spelling aliases
- Formula library with KaTeX rendering, Copy LaTeX, print view, distribution tables, symbol glossary
- Practice & Exam Preparation with seeded questions, progressive hints, MCQ/numeric/matrix checking, timed mock exams
- Local-first progress tracking, saved calculations, favorites, recent history, export/clear
- Light / dark / system themes, WCAG 2.2 AA focus/keyboard/contrast/reduced-motion support
- Static SEO, JSON-LD, XML sitemap, `robots.txt`, custom 404, legacy URL redirects
- PWA manifest, offline support, versioned service worker (`/Calculus/`)
