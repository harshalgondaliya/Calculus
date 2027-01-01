# Architecture & ADR

## Architecture Decision Record (ADR-001)

**Decision:** Migrate the static multi-page HTML/CSS/Vanilla JS site to **Astro 5 (static SSG) + React 19 islands + TypeScript (strict) + Tailwind CSS v4 + self-hosted KaTeX + custom safe AST math engine + Vitest**.

### Rationale
- **Crawlable & fast by default:** Static HTML renders all theory, formulas, examples, and SEO metadata at build time with zero global JS bloat.
- **Selective interactivity:** React islands hydrate only calculator workspaces, simulators, graphing labs, search modal, and practice engines.
- **GitHub Pages native:** Pure static output deployed with `base: '/Calculus'` and zero permanent backend required.
- **Zero unsafe evaluation:** Custom pure-TS recursive-descent parser eliminates `eval`/`new Function` and keeps bundle size tiny compared to full `math.js` (~700 KB).
- **Self-hosted KaTeX:** Works completely offline in PWA mode with zero third-party CDN failures.
- **Pure math separation:** Every solver under `src/math/algorithms/` is framework-agnostic TypeScript returning structured `SolverResult` objects, independently tested in Vitest.

### Folder Structure
```text
src/
  math/
    core/               # tolerances, formatting, errors, matrices, complex, special functions
    expression-parser/  # tokenizer, AST parser, evaluator, symbolic diff/int, LaTeX emitter
    algorithms/         # domain-organized pure solvers (foundations, calculus, linalg, numerical, ode, prob, stats, hyp, or, discrete, transforms, ml)
  content/
    registry.ts         # single source of truth for modules, calculators, aliases, difficulty
    formulas.ts         # searchable formula library + tables + glossary
    questions.ts        # seeded practice & mock exam generator templates
    topics.ts           # structured educational theory & worked examples
  components/
    ui/                 # Button, Card, Badge, Tabs, Alert, ThemeToggle
    layout/             # Header, Footer, SearchModal, Breadcrumbs
    math/               # KaTeXRenderer, MatrixInput, ExprInput
    charts/             # accessible responsive SVG plots (Function, Scatter, Histogram, Box, Bar, Graph, Field, Contour)
    calculators/        # reusable CalculatorWorkspace + domain interactive widgets
    learning/           # PracticeEngine, FormulaLibrary, ProgressDashboard
  layouts/              # BaseLayout (SEO, JSON-LD, theme boot, SW registration)
  pages/                # index, modules, calculators/[slug], formulas, practice, progress, lab, tables, about, privacy, accessibility, offline, 404
  styles/               # tokens.css, global.css
public/
  manifest.webmanifest
  sw.js
  robots.txt
  icons/
  <legacy-redirects>/   # meta-refresh + canonical redirects preserving old URLs
tests/
  unit/
  mathematical/
docs/
.github/workflows/
```
