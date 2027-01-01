# MathLab — Interactive Mathematics, Calculators & Exam Preparation

A production-quality, static, local-first mathematics platform built with **Astro 5**, **React 19 islands**, **TypeScript**, **Tailwind CSS v4**, and **self-hosted KaTeX**.

**Live Site (GitHub Pages):** `https://harshalgondaliya.github.io/Calculus/`  
**Repository:** `https://github.com/harshalgondaliya/Calculus`

> **Core Principle:** *Understand mathematics instead of memorizing formulas.*

## What’s Included (v2.0.0)

**94 verified calculators & simulators** across **14 modules** (119 static pages built in ~6 seconds):

1. **Mathematical Foundations (7):** Expression Evaluator, Fractions, Quadratic Solver, AP/GP Series, Permutations & Combinations, Complex Numbers, GCD/LCM
2. **Differential & Integral Calculus (8):** Symbolic Derivatives (1st–4th order + numeric cross-check), Definite & Supported Symbolic Integrals, Limits, Tangent & Normal, Taylor/Maclaurin Series, Area Between Curves, Arc Length, Volume of Revolution
3. **Multivariable & Vector Calculus (2):** Partial Derivatives & Gradient (with contour heatmap), Double Integrals
4. **Linear Algebra (15):** Matrix Arithmetic, Determinant, Inverse (with `A·A⁻¹ ≈ I` verification), Matrix Rank, RREF, Gauss-Jordan (exact Rouché–Capelli), Gaussian Elimination (`n×n`), Cramer's Rule, LU, QR, Cholesky, Eigenvalues/Power Method, 2×2 SVD, Vector Ops, Linear Independence
5. **Numerical Methods (18):** Bisection, Newton-Raphson, Secant, Regula Falsi, Fixed-Point, Newton Forward/Backward/Divided Difference, Lagrange, Natural Cubic Spline, Finite Differences, Trapezoidal, Simpson's 1/3, Simpson's 3/8 (formula + tabulated!), Romberg, Gauss-Jacobi, Gauss-Seidel, SOR
6. **Differential Equations (3):** Euler, Heun (RK2), Classical RK4 (with slope fields & exact-solution error comparator)
7. **Probability & Distributions (11):** Bayes' Theorem, Bernoulli, Binomial, Poisson, Geometric, Uniform, Normal, Exponential, Student's `t`, Chi-Square `χ²`, F-Distribution (PDF/PMF, CDF, shaded regions)
8. **Descriptive & Inferential Statistics (7):** Descriptive Stats Summary + Histogram, Karl Pearson `r` (constant-data safe), Spearman `ρ` (exact average tied ranks), Linear Regression, Z/t/Proportion Confidence Intervals
9. **Hypothesis Testing (7):** One-Sample Z, One-Sample t, Welch's Two-Sample t, Proportion Z, Chi-Square GoF, F-Test, One-Way ANOVA (with H₀/H₁, df, critical value, p-value, rejection region, and contextual interpretation)
10. **Operations Research (4):** Graphical LPP, Simplex Method (Bland's rule), Transportation (NWC & Least Cost)
11. **Discrete Mathematics (3):** Set Operations, Propositional Logic Truth Tables, Graph BFS & Dijkstra Shortest Path
12. **Transform Methods (1):** Discrete Fourier Transform (DFT) Spectrum Analyzer
13. **Mathematics for AI & ML (7):** Shannon Entropy / Cross-Entropy / KL Divergence, Activations & Softmax, 1D Gradient Descent Simulator, Similarity/Distance Metrics, Markov Chains, 2D PCA, Regression Losses (MSE/RMSE/MAE)
14. **Graphing Laboratory (1):** Multi-function 2D Grapher with discontinuity splitting

### Additional Platform Features
- **Safe AST Expression Parser:** Zero `eval()` / `new Function()` — supports implicit multiplication (`2x`, `x^2 + 2x + 1`, `2pi`), trig, exp, ln, sqrt, and complexity limits.
- **Global Fuzzy Search (`Ctrl+K` / `Cmd+K`):** Includes spelling aliases (`Gauss Seidal`, `Simpson 1/3`, `Pearson r`, `RK4`, `p-value`).
- **Formula Library:** Searchable KaTeX reference sheets with Copy LaTeX & print layouts.
- **Statistical Tables:** Build-time computed Standard Normal Z, Student's `t`, and Chi-Square `χ²` tables.
- **Practice Mode:** Progressive 4-step hints, MCQ & numeric checking, worked solutions, local score tracking.
- **Progress Dashboard:** Favorites, recent tools, JSON export, clear local data.
- **Themes & Accessibility:** Light / Dark / System theme, skip link, ARIA live regions, reduced-motion support, WCAG-conscious contrast.
- **PWA & Offline:** Web manifest, icon, offline fallback, versioned service worker scoped to `/Calculus/`.
- **Legacy URL Redirects:** All 14 original HTML paths redirect cleanly to their upgraded equivalents.

## Local Development

```bash
npm install
npm run dev        # Start local dev server
npm run typecheck  # Run TypeScript strict check
npm test           # Run Vitest mathematical & security suite (24/24 tests)
npm run build      # Build static site into dist/
```

## Security & Privacy

See [SECURITY.md](./SECURITY.md). All calculations run strictly client-side with zero analytics or tracking.

## License

No `LICENSE` file currently exists in the repository; please confirm the desired license before adding one (the previous README mentioned MIT).
