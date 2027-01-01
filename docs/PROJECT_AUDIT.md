# Project Audit — Existing Calculus Website Baseline

**Audit Date:** 2027-01-01  
**Repository:** `https://github.com/harshalgondaliya/Calculus.git`  
**Branch:** `main` (clean working tree)  
**Latest Baseline Commit:** `284675c0b25ea22f0f242e8548139c97c12316da` (`Upgrades and adding new Components`, 2025-08-06)

## 1. Baseline Inventory (Verified)

- **Architecture:** Static HTML5, CSS3, Vanilla JavaScript (no bundler, no package manager, no tests, no CI/CD)
- **HTML Pages:** 15 (`index.html` + 14 calculator pages across 7 folders)
- **JavaScript Files:** 14 (~2,000 lines total)
- **CSS Files:** 16 (~89 KB total; includes exact byte-for-byte duplicates `si1.css === si2.css` and `IJE.css === LJE.css`)
- **Images:** 2 (`1.Newton_interpolation/forward.jpg` 401 KB, `1.Newton_interpolation/backward.jpg` 498 KB)
- **Obsolete Tracked Artifact:** `__pycache__/newton_interpolation.cpython-311.pyc` (no `.gitignore`)
- **License File:** Not present (`README.md` cites MIT License without a `LICENSE` file; preserved for owner decision)

## 2. Existing Features (14 Calculators / 7 Categories)

1. **Interpolation:** Newton Forward/Backward (`1.Newton_interpolation/newton_interpolation.html`), Newton Divided Difference (`1.Newton_Divided_difference/newton_divided.html`), Lagrange (`1.Lagrange/lagrange.html`)
2. **Gauss Iterative:** Gauss-Jacobi (`2.Gauss/gauss_jacobi.html`), Gauss-Seidel (`2.Gauss/gauss_seidal.html`)
3. **Correlation:** Karl Pearson (`3.Coorelation/kp.html`), Spearman Rank (`3.Coorelation/sr.html`)
4. **Numerical Integration:** Trapezoidal (`4.Numerical_Integration/tr.html`), Simpson's 1/3 (`4.Numerical_Integration/si1.html`), Simpson's 3/8 (`4.Numerical_Integration/si2.html`)
5. **Matrix Rank:** Gauss Elimination Rank (`5.Gauss_Rank/r.html`)
6. **Elimination:** 3×3 Gauss Elimination (`6.Elimination/el.html`)
7. **Gauss-Jordan:** 3×3 Linear Solver (`7.Inverse/LJE.html`), Dynamic Inverse (`7.Inverse/IJE.html`)

## 3. Critical Defects Found

### Mathematical Correctness
- **Matrix Inverse (`7.Inverse/IJE.html` + `IJE.js`):** Completely non-functional due to mismatched handler names (`createMatrixInputs`/`findInverse` vs `createMatrix`/`calculateInverse`) and DOM IDs (`numRows`/`numCols`/`matrixInputs`/`inverseMatrix` vs `rows`/`cols`/`matrix`/`result`).
- **Spearman Rank Correlation (`3.Coorelation/sr.js`):** Broken tied-rank algorithm (`[10,10,20]` yields `[1, 2.5, 4]` instead of `[1.5, 1.5, 3]`); omits tie-correction / rank-Pearson formula and `n < 2` guard.
- **Gauss-Jordan System Classification (`7.Inverse/LJE.js`):** Infers augmented rank as `rank === 3 ? rank : rank + 1`, misclassifying consistent rank-deficient systems (infinite solutions) and inconsistent rank-2 systems (no solution).
- **Matrix Rank (`5.Gauss_Rank/r.js`):** Uses exact `=== 0` without tolerance and advances row and column simultaneously on zero columns (`[[0,1,0],[0,0,1]]` yields rank 1 instead of 2).
- **Lagrange Interpolation (`1.Lagrange/lagrange.js`):** Animation loop checks `currentValue >= targetValue` starting at `0`, causing infinite loop for negative results; no duplicate `x` rejection; timers never canceled.
- **Pearson Correlation (`3.Coorelation/kp.js`):** Zero variance yields `NaN`; no `n < 2` guard; ASCII scatter plot divides by zero on constant arrays.
- **Gauss-Jacobi & Gauss-Seidel (`2.Gauss/*.js`):** No zero-diagonal guard; non-diagonally-dominant warning is overwritten immediately by `displayResults()`.
- **Newton Divided Difference & Forward/Backward (`1.Newton_*`):** Missing duplicate-`x` and equal-spacing validation; no difference tables displayed.
- **Gauss Elimination (`6.Elimination/el.js`):** Exact `=== 0` pivot check; hardcoded 3×3; stale output preserved after error.

### Security Vulnerabilities
- **Arbitrary JS Execution & XSS (`4.Numerical_Integration/tr.js`, `si1.js`, `si2.js`):** Uses `new Function('x', 'return ' + funcStr.replace(/\^/g, '**'))` and injects raw `funcStr` via `innerHTML`. Placeholder `x^2 + 2x + 1` crashes due to missing implicit multiplication handling.

### Broken Links, Assets & Dependencies
- `index.html` links to `1.Newton_Divided_Difference/newton_divided.html` (404 on case-sensitive Linux/GitHub Pages vs actual `1.Newton_Divided_difference`).
- `newton_divided.html` links to missing `divided.jpg`.
- Duplicate Boxicons CDN links (`2.0.5` + deprecated `cdn.jsdelivr.net/boxicons/2.0.7/...`) on `index.html`, `si1.html`, `si2.html`.
- Invalid icon class `bx-y` in `newton_divided.html`.
- Missing Boxicons stylesheet on pages where JS renders `<i class='bx bx-error-circle'></i>` (`IJE.js`, `LJE.js`).
- Zero calculator pages have a Home/Back navigation link.

### Accessibility, UX & Responsive Gaps
- Blocking `alert()` dialogs in integration pages.
- Missing `step="any"` on decimal inputs (`newton_divided`, `newton_interpolation`, `si1`, `si2`); `LJE.html` uses `type="text"`.
- No dark mode, no skip link, no ARIA error regions, no keyboard command palette, ASCII scatter plots without accessible data tables.
- Only 4 of 14 calculator pages use `common.css`; `lagrange.css` references undefined CSS variables.

### SEO, Performance & Technical Debt
- No meta descriptions, canonical URLs, Open Graph tags, JSON-LD, sitemap, `robots.txt`, or custom 404 page.
- Uncompressed 899 KB of raw JPEG formula screenshots (replaced by KaTeX typography).
- Leftover portfolio JS inside `newton_interpolation.js` (`showMenu`, `scrollActive`, `.home__data`).
- Merged/contradictory `README.md` referencing nonexistent Python 3.8, `requirements.txt`, and `LICENSE`.
- Tracked `__pycache__/newton_interpolation.cpython-311.pyc` binary.
- No tests, no type checking, no linting, no CI/CD workflow.

## 4. Baseline Measurements

- **Node.js:** `v22.12.0`
- **npm:** `11.21.2`
- **Git:** `2.43.0.windows.1`
- **Build / Tests / Lighthouse baseline:** No build pipeline or test runner existed in the baseline repository. Total raw asset footprint: ~1.05 MB (899 KB JPEGs + 89 KB CSS + ~55 KB JS/HTML).
