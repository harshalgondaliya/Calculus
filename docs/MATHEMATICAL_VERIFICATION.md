# Mathematical Verification Protocol

## 1. Core Principles

- **No silent approximations:** Numerical approximations are labeled clearly with method, step size `h` or iterations, and error/residual estimates.
- **No premature rounding:** Intermediate calculations stay in IEEE-754 double precision; rounding occurs only at display formatting.
- **Negative zero normalization:** Values with `|x| < 1e-12` (or `-0`) normalize to `0` for display.
- **Scale-aware tolerance:** Default `EPS = 1e-10` with relative scaling `EPS * max(1, ||A||_inf)` where appropriate for matrix pivots and singularity detection.
- **No arbitrary code execution:** All user expressions parse through a strict recursive-descent AST parser with explicit function/constant/variable allowlists and complexity bounds (max length 250, max depth 24, max nodes 256).

## 2. Independent Verification Checks (Enforced in Vitest)

| Domain | Test Case | Expected Result |
|--------|-----------|-----------------|
| Expression Parser | `x^2 + 2x + 1` at `x = 3` | `16` |
| Expression Parser | `2pi` | `2π` |
| Expression Parser | `constructor` / `alert(1)` / `process` | Rejected with safe parse error |
| Differentiation | `d/dx(x^3)` | `3x^2` (matches numeric derivative) |
| Definite Integration | `∫_0^1 x^2 dx` | `1/3 ± 1e-6` |
| Root Finding | Positive root of `x^2 - 2 = 0` | `√2 ≈ 1.41421356 ± 1e-6` |
| Matrix Rank | `rank([[0,1,0],[0,0,1]])` | `2` |
| Determinant | `det([[1,2],[3,4]])` | `-2` |
| Matrix Inverse | `A · A⁻¹` for invertible `A` | `I` within `1e-9`; singular rejected |
| Linear Systems | Rouché–Capelli on unique, infinite, inconsistent | Exact `rank(A)` vs `rank([A|b])` classification |
| Pearson Correlation | Constant dataset `[5,5,5]` | Defined status `undefined` (no `NaN`) |
| Spearman Correlation | `[10,10,20]` | Ranks `[1.5, 1.5, 3]` |
| Normal Distribution | Standard Normal CDF at `0` | `0.5 ± 1e-7` |
| Simpson's Rules | Odd `n` (1/3), non-multiple-of-3 (3/8) | Explicitly rejected |
| Interpolation | Duplicate `x` values | Explicitly rejected |
| Gauss-Jacobi/Seidel | Zero diagonal, non-convergent, dominant systems | Safe handling, visible warnings, residual |
| Probability Bounds | All PMF/PDF/CDF outputs | `CDF ∈ [0,1]`, monotone non-decreasing |
| Decompositions | `LU ≈ PA`, `QR ≈ A`, `L Lᵀ ≈ A` | Reconstruction max error `< 1e-9` |

## 3. Known Limitations

- Symbolic differentiation supports elementary expressions built from allowlisted arithmetic, power, trig, hyperbolic, `exp`, `ln`/`log`/`log2`, `sqrt`, `cbrt`, and `abs`.
- Symbolic indefinite integration covers polynomial terms, `1/x`, `exp(ax)`, `sin(ax)`, `cos(ax)`, and constant multiples/sums; arbitrary non-elementary integrals (e.g., `exp(-x^2)`) fall back to labeled numerical integration.
- All floating-point computations use IEEE-754 64-bit precision. Very ill-conditioned matrices (high condition number) trigger warnings.
