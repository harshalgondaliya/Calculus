# Contributing to MathLab

Thank you for contributing!

## Local Development

```bash
npm install
npm run dev
```

## Verification Before Opening a PR

```bash
npm run typecheck
npm test
npm run build
```

## Adding a Calculator

1. Add a pure, UI-independent solver function in `src/math/algorithms/`.
2. Return a structured `SolverResult` (`status`, `summary`, `resultLatex`, `steps`, `warnings`, `errors`, optional `verification` and `plot`).
3. Add independent tests (standard, boundary, invalid, singular, negative, floating-point drift) in `tests/unit/math.test.ts`.
4. Register the tool in `src/content/registry.ts` — homepage counts, module pages, search, and sitemap update automatically.
5. Wire its input fields and solver dispatch in `src/components/calculators/CalculatorWorkspace.tsx`.
6. Never use `eval()`, `new Function()`, or raw unsanitized HTML injection.
