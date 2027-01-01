# calculus.

Mathematics, worked out.

A local-first computational mathematics workbook built with Astro, React, TypeScript, Tailwind CSS, and self-hosted KaTeX. All calculations execute directly in the browser with no backend, accounts, ads, or analytics.

- **GitHub Pages:** `https://harshalgondaliya.github.io/Calculus/`
- **Repository:** `https://github.com/harshalgondaliya/Calculus`
- **Vercel:** Configured via `vercel.json` (root base `/`). Link the repository in Vercel to activate automatic production builds from `main`.

## Why this exists

The project began as a 14-page exam preparation website for numerical methods and linear algebra. Over time it was rebuilt into a structured workbook covering 14 mathematical subjects with **97 calculators**, **45 reference formulas**, **30 original practice problems**, and build-time statistical tables (`Z`, `t`, `χ²`, and `F`).

Each calculator pairs inputs with its formula, worked intermediate steps, verification checks where available (for example `A·A⁻¹ ≈ I`, LU/QR/Cholesky reconstruction, and numeric cross-checks for symbolic derivatives), warnings for boundary conditions, and SVG plots where geometry helps.

## Subjects (14 modules, 97 calculators)

1. **Mathematical Foundations (7):** Expression evaluator, fractions, quadratics, AP/GP series, permutations & combinations, complex numbers, GCD/LCM
2. **Differential & Integral Calculus (8):** Symbolic derivatives (1st–4th order), integrals, limits, tangent & normal, Taylor/Maclaurin series, area between curves, arc length, volume of revolution
3. **Multivariable & Vector Calculus (2):** Partial derivatives & gradient (with contour heatmap), double integrals
4. **Linear Algebra (15):** Matrix arithmetic, determinant, inverse, rank, RREF, Gauss-Jordan (Rouché–Capelli), Gaussian elimination, Cramer's rule, LU, QR, Cholesky, eigenvalues/power method, 2×2 SVD, vector operations, linear independence
5. **Numerical Methods (18):** Bisection, Newton-Raphson, secant, regula falsi, fixed-point, Newton forward/backward/divided difference, Lagrange, cubic spline, finite differences, trapezoidal, Simpson's 1/3, Simpson's 3/8, Romberg, Gauss-Jacobi, Gauss-Seidel, SOR
6. **Differential Equations (3):** Euler, Heun (RK2), classical RK4
7. **Probability & Distributions (12):** Bayes' theorem, Bernoulli, binomial, Poisson, geometric, hypergeometric, uniform, normal, exponential, Student's `t`, Chi-Square `χ²`, F-distribution
8. **Descriptive & Inferential Statistics (7):** Descriptive stats, Karl Pearson `r`, Spearman `ρ` (average tied ranks), linear regression, Z/t/proportion confidence intervals
9. **Hypothesis Testing (9):** One-sample Z, one-sample t, Welch's two-sample t, paired t, one-proportion Z, Chi-Square goodness-of-fit, Chi-Square test of independence, F-test for variances, one-way ANOVA
10. **Operations Research (4):** Graphical LPP, simplex method (standard max), transportation (Northwest Corner & Least Cost)
11. **Discrete Mathematics (3):** Set operations, propositional logic truth tables, BFS & Dijkstra shortest path
12. **Transform Methods (1):** Discrete Fourier Transform (DFT) spectrum analyzer
13. **Mathematics for AI & ML (7):** Shannon entropy / cross-entropy / KL divergence, activations & softmax, 1D gradient descent, similarity metrics, Markov chains, 2D PCA, regression losses (MSE/RMSE/MAE)
14. **Graphing Laboratory (1):** Multi-function 2D plotter with discontinuity splitting and hover coordinate readout

## Key engineering choices

- **Safe expression engine:** Custom recursive-descent AST parser (`src/math/expression-parser/index.ts`) with strict allowlists and complexity limits (`MAX_LENGTH = 250`, `MAX_DEPTH = 24`, `MAX_NODES = 256`). Zero `eval()` or `new Function()`.
- **Self-hosted math typography:** KaTeX CSS and fonts are bundled locally with `trust: false` and work offline in PWA mode.
- **Typography & palette:** Self-hosted `Inter Variable` with optical sizing and KaTeX native math fonts on a calm neutral palette (`#FAFAFA` / `#2563EB` light, `#111113` / `#93B4FF` dark), tabular numerals, subtle borders, and reduced-motion support.
- **Local-first state with migration:** Favorites, recents, theme preference, and practice progress stay in `localStorage` under `calculus-*` keys, automatically migrating any prior `mathlab-*` data. JSON export and import let you move saved data between GitHub Pages and Vercel.
- **Legacy URL preservation:** All 14 original HTML paths emit redirect stubs adapted to the active deployment base path.

## Local development

```bash
npm install
npm run dev
```

### Verification and builds

```bash
npm run typecheck         # Strict TypeScript check
npm test                  # Vitest suite (30 tests)
npm run build:pages       # Build for https://harshalgondaliya.github.io/Calculus/
npm run check:dist:pages  # Validate /Calculus/ asset, manifest, SW, and redirect paths
npm run build:vercel      # Build for root path /
npm run check:dist:vercel # Validate / asset, manifest, SW, and redirect paths
npm run verify            # Run typecheck, tests, and both host builds + checks
```

## Dual deployment architecture

A single `main` branch feeds both hosts through `astro.config.mjs` and `scripts/build-target.mjs`:

| Host | Base path | Build command | Assets generated per host |
|---|---|---|---|
| GitHub Pages | `/Calculus/` | `npm run build:pages` | `manifest.webmanifest`, `sw.js`, `robots.txt`, 14 legacy redirect stubs |
| Vercel | `/` | `npm run build:vercel` | Same artifacts scoped to `/` plus headers in `vercel.json` |

Supported environment variables: `ASTRO_SITE`, `ASTRO_BASE`, `CANONICAL_SITE`, `CANONICAL_BASE`.

GitHub Pages deploys automatically via `.github/workflows/ci-deploy.yml` after `typecheck`, `test`, `build:pages`, and `check:dist:pages` pass.

## Known limitations

- Symbolic indefinite integration covers elementary classes (polynomials, `1/x`, `exp(ax)`, `sin(ax)`, `cos(ax)`); non-elementary integrals fall back to labeled numerical integration.
- Deferred topics not yet implemented: Hungarian assignment, Big-M / Two-Phase simplex, Vogel's approximation method, HMM Viterbi, 3D WebGL plots, and Web Workers for very large matrices.
- GitHub Pages does not support custom HTTP response headers (headers are configured for Vercel in `vercel.json`).
- Practice problems are original exercises written and checked against the internal solvers — not scraped past university exam papers.
- No `LICENSE` file exists yet; confirm the preferred license before publishing one.

## Contributing & Security

See [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).
