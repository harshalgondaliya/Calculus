# Changelog

## 2.1.0 — Product Refinement, Original Identity & Dual Deployment (2027-01-01)

### Changed
- Renamed brand from `MathLab` to **`calculus.`** with a new geometric drafting icon and scientific editorial palette (`#F7F6F2` / `#245B48` / `#B66A36` light, `#141917` / `#8DC8AC` / `#E4A46D` dark).
- Redesigned header, grouped fuzzy search modal, mobile drawer, homepage (editorial hero + numbered 14-subject index + coursework pathways), and footer.
- Extracted `StepView.tsx`, added preloaded-example labels and stale-result warnings when calculator inputs change.
- Improved chart contrast in dark mode, replaced rainbow contour ramp with a botanical-to-copper ramp, added hover coordinate readouts on function plots, and added line legends.
- Added safe localStorage migration from `mathlab-*` to `calculus-*` plus JSON progress import so data can move between hosts.

### Added
- Environment-aware dual deployment (`scripts/build-target.mjs`, `scripts/check-dist.mjs`, `src/lib/paths.ts`, `vercel.json`) supporting both GitHub Pages (`/Calculus/`) and Vercel (`/`).
- Three new verified calculators: **Hypergeometric Distribution**, **Paired Two-Sample t-Test**, and **Chi-Square Test of Independence** (94 → **97** total).
- Expanded formula library to **45 entries** with examples and common mistakes.
- Expanded original practice bank from 10 → **30 problems** with topic/difficulty filters, first-attempt scoring, and missed-only review.
- Added F-distribution critical-value table and reading instructions to `/tables/`.
- Expanded Vitest suite from 24 → **30 tests** covering parser precedence, new solvers, path normalization, and content integrity.

## 2.0.0 — Complete Platform Upgrade (2027-01-01)

### Added
- Migrated to **Astro 5 (static SSG) + React 19 islands + TypeScript (strict) + Tailwind CSS v4 + self-hosted KaTeX + Vitest**.
- **94 verified calculators & simulators** across **14 modules**: Foundations, Calculus, Multivariable, Linear Algebra, Numerical Methods, ODEs, Probability, Statistics, Hypothesis Testing, Operations Research, Discrete Math, Transforms, AI & ML Math, and Graphing Lab.
- Safe pure-TS recursive-descent AST expression parser with implicit multiplication, symbolic differentiation (with numeric cross-check), and supported symbolic integration.
- Global fuzzy/alias search palette (`Ctrl+K` / `Cmd+K`), light/dark/system themes, Formula Library with Copy LaTeX & print layouts, Practice Mode with progressive 4-step hints, build-time Z/t/χ² statistical tables, and local-first Progress dashboard.
- PWA manifest, icons, offline page, and versioned service worker scoped to `/Calculus/`.
- SEO metadata, canonical URLs, JSON-LD structured data, XML sitemap, `robots.txt`, custom 404 page, and legacy URL redirect stubs.
- GitHub Actions CI/CD workflow (`.github/workflows/ci-deploy.yml`).

### Fixed (All Baseline Bugs Resolved)
- **Matrix Inverse (`IJE`):** Fixed complete HTML/JS function & DOM ID mismatch; added pivoting, singularity check, and `A·A⁻¹ ≈ I` verification.
- **Matrix Rank (`r.js`):** Fixed independent pivot row/column tracking & scale-aware epsilon tolerance (`[[0,1,0],[0,0,1]]` now returns `2`).
- **Gauss-Jordan Linear (`LJE.js`):** Fixed Rouché–Capelli classification using true `rank(A)` vs `rank([A|b])` and parametric free variables.
- **Spearman Correlation (`sr.js`):** Fixed average tied-rank assignment (`[10,10,20]` → `[1.5,1.5,3]`) and switched to exact Pearson-on-ranks.
- **Pearson Correlation (`kp.js`):** Handled zero variance / constant datasets cleanly (no `NaN`).
- **Lagrange Interpolation (`lagrange.js`):** Removed negative-value infinite animation loop; added duplicate-`x` validation and plot.
- **Numerical Integration (`tr`, `si1`, `si2`):** Eliminated `new Function()` and `innerHTML` XSS; fixed implicit multiplication (`x^2 + 2x + 1`); added tabulated data mode.
- **Gauss-Jacobi & Gauss-Seidel:** Added zero-diagonal guard, persistent dominance warnings, optional auto-row reordering, residuals, and convergence plots.
- **Links & Cleanup:** Fixed case-sensitive `1.Newton_Divided_difference` path, removed missing `divided.jpg` reference, removed duplicate Boxicons CDN links, removed `__pycache__`, and added `.gitignore`.
