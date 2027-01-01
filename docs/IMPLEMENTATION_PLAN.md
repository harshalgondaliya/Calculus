# Implementation Plan & Live Tracker

**Status Legend:** `[x]` Completed | `[~]` In Progress | `[ ]` Pending | `[!]` Blocked / Deferred

## Phase 0 — Repository Investigation & Planning
- [x] Inspect full directory, files, git remotes, branches, commit log, and toolchain
- [x] Complete audit of existing 14 calculators, security, math, UX, SEO, and assets
- [~] Author baseline docs (`PROJECT_AUDIT.md`, `IMPLEMENTATION_PLAN.md`, `FEATURE_MATRIX.md`, `MATHEMATICAL_VERIFICATION.md`, `ARCHITECTURE.md`)

## Phase 1 — Modern Architecture & Core Math Foundation (P0)
- [ ] Configure Astro 5 + React 19 + TypeScript + Tailwind v4 + KaTeX + Vitest
- [ ] Implement safe AST expression parser, evaluator, symbolic differentiator, LaTeX formatter, and security limits
- [ ] Implement core numerical utilities (`EPS`, stable summation, formatting, `-0` normalization, matrix pivoting, error metrics)
- [ ] Implement & verify all repaired legacy algorithms (Inverse, Rank, Gauss-Jordan Rouché–Capelli, Gauss Elimination, Jacobi, Seidel, Lagrange, Newton Forward/Backward/Divided, Trapezoidal, Simpson 1/3 & 3/8, Pearson, Spearman tied ranks)
- [ ] Add comprehensive Vitest unit, mathematical, property-based, and security tests

## Phase 2 — Design System, Navigation, Search & PWA (P1)
- [ ] Build light/dark/system design token system with self-hosted KaTeX fonts
- [ ] Build responsive layout (header, subject menu, mobile drawer, breadcrumbs, skip link, footer)
- [ ] Build global fuzzy/alias search & `Ctrl+K` / `Cmd+K` command palette
- [ ] Build reusable `CalculatorWorkspace` layout (input panel, KaTeX step-by-step derivations, verification, visualization, export/copy/print/favorite/save)
- [ ] Redesign homepage with hero graph preview, quick workspace, live subject counts, interactive simulator preview, pathways, practice & revision
- [ ] Add PWA manifest, icons, versioned service worker (`/Calculus/` scope), and offline page

## Phase 3 — Complete Mathematics Modules & Simulators (P1–P3)
- [ ] Module 1: Mathematical Foundations
- [ ] Module 2: Differential Calculus (symbolic AST + numeric checks)
- [ ] Module 3: Integral Calculus (definite, numerical, supported symbolic antiderivatives)
- [ ] Module 4: Multivariable & Vector Calculus
- [ ] Module 5: Linear Algebra (full matrix suite, LU/QR/Cholesky/Eigen/SVD)
- [ ] Module 6: Numerical Methods (roots, interpolation, differentiation, integration, iterative solvers)
- [ ] Module 7: Differential Equations (Euler, Heun/RK2, RK4, slope fields, exact comparisons)
- [ ] Module 8: Probability & Distributions (discrete + continuous + shaded CDF/PDF/PMF + quantiles)
- [ ] Module 9: Descriptive & Inferential Statistics (charts, correlation, regression, CI, CLT, LLN)
- [ ] Module 10: Hypothesis Testing (Z, t, Welch, paired, chi-square, F, ANOVA + tables)
- [ ] Module 11: Operations Research (Graphical LPP, Simplex, Transportation, Hungarian)
- [ ] Module 12: Discrete Mathematics (Sets, Logic Truth Tables, Recurrences, Graphs/BFS/DFS/Dijkstra/Kruskal)
- [ ] Module 13: Transform Methods (Laplace/Z tables, Fourier Series, DFT/FFT)
- [ ] Module 14: Mathematics for AI & ML (Entropy/KL/CE, Loss, Activations, Gradient Descent, Logistic, PCA, Markov, Metrics, Viterbi)
- [ ] Module 15: Graphing Laboratory (multi-function, parametric, polar, contour)

## Phase 4 — Learning, Practice, Formula Library & SEO (P2)
- [ ] Topic learning pages with intuitive explanations, definitions, worked examples, mistakes, practice links
- [ ] Interactive local-first Practice & Exam engine (seeded questions, progressive hints, MCQ/numeric/matrix verification, timed mock exams, spaced repetition)
- [ ] IndexedDB / localStorage progress tracking with JSON export & clear controls
- [ ] Searchable Formula Library with Copy LaTeX, favorites, printable sheets, distribution tables, symbol glossary
- [ ] Legacy URL redirect pages for all 14 original HTML paths + case-insensitive Newton link safety
- [ ] Technical SEO (meta tags, canonicals, OG, JSON-LD, XML sitemap, robots.txt, custom 404)

## Phase 5 — Cleanup, QA, CI/CD, Docs & Deployment (P4)
- [ ] Remove obsolete legacy files and `__pycache__`, add `.gitignore`
- [ ] Author full documentation (`README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`, `DEPLOYMENT.md`, `FINAL_PROJECT_REPORT.md`)
- [ ] Run `astro check`, Vitest suite, production build, internal link checker, bundle size report
- [ ] Configure `.github/workflows/ci-deploy.yml` for GitHub Pages (`/Calculus/` base path)
- [ ] Commit cleanly, push to `origin/main` (if auth available), verify deployment status
