export interface FormulaEntry {
  id: string;
  title: string;
  moduleId: string;
  latex: string;
  meaning: string;
  conditions: string;
  calculatorSlug?: string;
}

export const FORMULAS: FormulaEntry[] = [
  { id: 'quad', title: 'Quadratic Formula', moduleId: 'foundations', latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', meaning: 'Solves ax² + bx + c = 0', conditions: 'a ≠ 0', calculatorSlug: 'quadratic-solver' },
  { id: 'ap-sum', title: 'Arithmetic Series Sum', moduleId: 'foundations', latex: 'S_n = \\frac{n}{2}(2a_1 + (n-1)d)', meaning: 'Sum of first n AP terms', conditions: 'n ∈ ℕ', calculatorSlug: 'sequences-series' },
  { id: 'gp-sum', title: 'Geometric Series Sum', moduleId: 'foundations', latex: 'S_n = a_1\\frac{1 - r^n}{1 - r}', meaning: 'Sum of first n GP terms', conditions: 'r ≠ 1', calculatorSlug: 'sequences-series' },
  { id: 'power-rule', title: 'Power Rule', moduleId: 'calculus', latex: '\\frac{d}{dx}x^n = n x^{n-1}', meaning: 'Derivative of monomial xⁿ', conditions: 'n ∈ ℝ', calculatorSlug: 'derivative-calculator' },
  { id: 'product-rule', title: 'Product Rule', moduleId: 'calculus', latex: '(uv)\' = u\'v + uv\'', meaning: 'Derivative of a product', conditions: 'u, v differentiable', calculatorSlug: 'derivative-calculator' },
  { id: 'quotient-rule', title: 'Quotient Rule', moduleId: 'calculus', latex: '\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}', meaning: 'Derivative of a ratio', conditions: 'v(x) ≠ 0', calculatorSlug: 'derivative-calculator' },
  { id: 'chain-rule', title: 'Chain Rule', moduleId: 'calculus', latex: '\\frac{d}{dx}f(g(x)) = f\'(g(x))g\'(x)', meaning: 'Derivative of composite functions', conditions: 'Differentiable at x, g(x)', calculatorSlug: 'derivative-calculator' },
  { id: 'ftc', title: 'Fundamental Theorem of Calculus', moduleId: 'calculus', latex: '\\int_a^b f(x)\\,dx = F(b) - F(a)', meaning: 'Links definite integral to antiderivative', conditions: 'f continuous on [a, b], F\' = f', calculatorSlug: 'integral-calculator' },
  { id: 'taylor', title: 'Taylor Series', moduleId: 'calculus', latex: 'f(x) = \\sum_{k=0}^{\\infty}\\frac{f^{(k)}(a)}{k!}(x - a)^k', meaning: 'Local polynomial expansion around a', conditions: 'Smooth inside convergence radius', calculatorSlug: 'taylor-series' },
  { id: 'grad', title: 'Gradient Vector', moduleId: 'multivariable', latex: '\\nabla f = \\left\\langle \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y} \\right\\rangle', meaning: 'Direction of steepest ascent', conditions: 'Partial derivatives exist', calculatorSlug: 'gradient-partials' },
  { id: 'rouche', title: 'Rouché–Capelli Theorem', moduleId: 'linear-algebra', latex: '\\text{Consistent} \\iff \\operatorname{rank}(A) = \\operatorname{rank}([A \\mid b])', meaning: 'Exact linear system solvability condition', conditions: 'Any m×n system Ax = b', calculatorSlug: 'gauss-jordan-linear' },
  { id: 'inv-gj', title: 'Gauss-Jordan Inverse', moduleId: 'linear-algebra', latex: '[A \\mid I] \\xrightarrow{\\text{RREF}} [I \\mid A^{-1}]', meaning: 'Computes matrix inverse via row operations', conditions: 'det(A) ≠ 0', calculatorSlug: 'matrix-inverse' },
  { id: 'lu', title: 'Pivoted LU Factorization', moduleId: 'linear-algebra', latex: 'PA = LU', meaning: 'Decomposes A into lower & upper triangular matrices', conditions: 'Square matrix', calculatorSlug: 'lu-decomposition' },
  { id: 'svd', title: 'Singular Value Decomposition', moduleId: 'linear-algebra', latex: 'A = U\\Sigma V^T', meaning: 'Orthogonal-diagonal-orthogonal decomposition', conditions: 'Any real matrix', calculatorSlug: 'svd-calculator' },
  { id: 'nr', title: 'Newton-Raphson Iteration', moduleId: 'numerical-methods', latex: 'x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}', meaning: 'Quadratic-convergence root finder', conditions: "f'(x_n) ≠ 0, close guess", calculatorSlug: 'newton-raphson' },
  { id: 'lagrange', title: 'Lagrange Interpolation', moduleId: 'numerical-methods', latex: 'P(x) = \\sum_{i=0}^{n} y_i \\prod_{j\\ne i}\\frac{x - x_j}{x_i - x_j}', meaning: 'Unique degree-≤n polynomial through points', conditions: 'Distinct xᵢ', calculatorSlug: 'lagrange-interpolation' },
  { id: 'newton-dd', title: 'Newton Divided Difference', moduleId: 'numerical-methods', latex: 'P(x) = f[x_0] + \\sum_{k=1}^{n} f[x_0,\\dots,x_k]\\prod_{j=0}^{k-1}(x-x_j)', meaning: 'Incremental interpolation form', conditions: 'Distinct xᵢ', calculatorSlug: 'newton-divided-difference' },
  { id: 'trap', title: 'Trapezoidal Rule', moduleId: 'numerical-methods', latex: 'I \\approx \\frac{h}{2}\\left[y_0 + 2\\sum_{i=1}^{n-1} y_i + y_n\\right]', meaning: 'Piecewise linear numerical integral', conditions: 'Equal step h = (b-a)/n', calculatorSlug: 'trapezoidal-rule' },
  { id: 'simp13', title: "Simpson's 1/3 Rule", moduleId: 'numerical-methods', latex: 'I \\approx \\frac{h}{3}\\left[y_0 + 4\\sum_{\\text{odd}}y_i + 2\\sum_{\\text{even}}y_i + y_n\\right]', meaning: 'Piecewise quadratic integration', conditions: 'n must be even', calculatorSlug: 'simpsons-1-3-rule' },
  { id: 'simp38', title: "Simpson's 3/8 Rule", moduleId: 'numerical-methods', latex: 'I \\approx \\frac{3h}{8}\\left[y_0 + 3\\sum_{3\\nmid i}y_i + 2\\sum_{3\\mid i}y_i + y_n\\right]', meaning: 'Piecewise cubic integration', conditions: 'n divisible by 3', calculatorSlug: 'simpsons-3-8-rule' },
  { id: 'rk4', title: 'Classical RK4 Step', moduleId: 'ode', latex: 'y_{n+1} = y_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)', meaning: '4th-order ODE numerical step', conditions: 'Smooth f(x, y)', calculatorSlug: 'runge-kutta-4' },
  { id: 'bayes', title: "Bayes' Theorem", moduleId: 'probability', latex: 'P(A\\mid B) = \\frac{P(B\\mid A)P(A)}{P(B)}', meaning: 'Updates belief after observing B', conditions: 'P(B) > 0', calculatorSlug: 'bayes-theorem' },
  { id: 'normal-pdf', title: 'Normal PDF', moduleId: 'probability', latex: 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}', meaning: 'Gaussian probability density', conditions: 'σ > 0', calculatorSlug: 'normal-distribution' },
  { id: 'pearson', title: 'Karl Pearson Correlation', moduleId: 'statistics', latex: 'r = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum (x_i - \\bar{x})^2 \\sum (y_i - \\bar{y})^2}}', meaning: 'Linear association strength ∈ [-1, 1]', conditions: 'Non-zero variance', calculatorSlug: 'pearson-correlation' },
  { id: 'spearman', title: 'Spearman Rank Correlation', moduleId: 'statistics', latex: '\\rho = 1 - \\frac{6\\sum d_i^2}{n(n^2-1)}', meaning: 'Monotonic association (use rank-Pearson when tied)', conditions: 'No ties for simplified form', calculatorSlug: 'spearman-correlation' },
  { id: 'ztest', title: 'One-Sample Z Statistic', moduleId: 'hypothesis-testing', latex: 'z = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}', meaning: 'Tests mean when σ is known', conditions: 'Normal or large n', calculatorSlug: 'one-sample-z-test' },
  { id: 'ttest', title: 'One-Sample t Statistic', moduleId: 'hypothesis-testing', latex: 't = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}},\\quad df = n - 1', meaning: 'Tests mean when σ is unknown', conditions: 'Approx. normal sample', calculatorSlug: 'one-sample-t-test' },
  { id: 'dft', title: 'Discrete Fourier Transform', moduleId: 'transforms', latex: 'X[k] = \\sum_{n=0}^{N-1} x[n] e^{-i 2\\pi k n / N}', meaning: 'Frequency spectrum of discrete signal', conditions: 'Finite sequence length N', calculatorSlug: 'dft-analyzer' },
  { id: 'entropy', title: 'Shannon Entropy', moduleId: 'ai-ml', latex: 'H(P) = -\\sum_{i} p_i \\log_2 p_i', meaning: 'Expected information in bits', conditions: 'pᵢ ≥ 0, ∑pᵢ = 1', calculatorSlug: 'information-theory' },
  { id: 'kl', title: 'KL Divergence', moduleId: 'ai-ml', latex: 'D_{KL}(P \\| Q) = \\sum_{i} p_i \\log_2\\frac{p_i}{q_i}', meaning: 'Relative entropy from Q to P', conditions: 'qᵢ > 0 whenever pᵢ > 0', calculatorSlug: 'information-theory' },
  { id: 'softmax', title: 'Softmax Function', moduleId: 'ai-ml', latex: '\\operatorname{softmax}(z)_i = \\frac{e^{z_i}}{\\sum_j e^{z_j}}', meaning: 'Converts logits to probability vector', conditions: 'Shift by max(z) for stability', calculatorSlug: 'ml-activations' },
  { id: 'gd', title: 'Gradient Descent Update', moduleId: 'ai-ml', latex: 'x_{t+1} = x_t - \\eta\\,\\nabla f(x_t)', meaning: 'Iterative steepest-descent optimization', conditions: 'Learning rate η > 0', calculatorSlug: 'gradient-descent' },
];
