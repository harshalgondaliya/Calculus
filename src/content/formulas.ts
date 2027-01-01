export interface FormulaEntry {
  id: string;
  title: string;
  moduleId: string;
  latex: string;
  meaning: string;
  conditions: string;
  example?: string;
  mistake?: string;
  calculatorSlug?: string;
}

export const FORMULAS: FormulaEntry[] = [
  { id: 'quad', title: 'Quadratic Formula', moduleId: 'foundations', latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', meaning: 'Solves ax² + bx + c = 0', conditions: 'a ≠ 0', example: 'x² − 5x + 6 = 0 → x = 2, 3', mistake: 'Dropping the negative sign on −b or dividing only the square root by 2a.', calculatorSlug: 'quadratic-solver' },
  { id: 'ap-sum', title: 'Arithmetic Series Sum', moduleId: 'foundations', latex: 'S_n = \\frac{n}{2}(2a_1 + (n-1)d)', meaning: 'Sum of first n AP terms', conditions: 'n ∈ ℕ', example: '1+2+…+10 = 10/2·11 = 55', calculatorSlug: 'sequences-series' },
  { id: 'gp-sum', title: 'Geometric Series Sum', moduleId: 'foundations', latex: 'S_n = a_1\\frac{1 - r^n}{1 - r}', meaning: 'Sum of first n GP terms', conditions: 'r ≠ 1', mistake: 'Using this formula when r = 1 instead of n·a₁.', calculatorSlug: 'sequences-series' },
  { id: 'ncr', title: 'Combinations (n choose r)', moduleId: 'foundations', latex: '\\binom{n}{r} = \\frac{n!}{r!(n-r)!}', meaning: 'Unordered selections of r items from n', conditions: '0 ≤ r ≤ n integers', example: 'C(5, 2) = 10', calculatorSlug: 'combinatorics' },

  { id: 'power-rule', title: 'Power Rule', moduleId: 'calculus', latex: '\\frac{d}{dx}x^n = n x^{n-1}', meaning: 'Derivative of monomial xⁿ', conditions: 'n ∈ ℝ', example: 'd/dx(x³) = 3x²', calculatorSlug: 'derivative-calculator' },
  { id: 'product-rule', title: 'Product Rule', moduleId: 'calculus', latex: "(uv)' = u'v + uv'", meaning: 'Derivative of a product', conditions: 'u, v differentiable', mistake: "Differentiating u and v separately as u'v'.", calculatorSlug: 'derivative-calculator' },
  { id: 'quotient-rule', title: 'Quotient Rule', moduleId: 'calculus', latex: "\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}", meaning: 'Derivative of a ratio', conditions: 'v(x) ≠ 0', mistake: 'Reversing the numerator subtraction order.', calculatorSlug: 'derivative-calculator' },
  { id: 'chain-rule', title: 'Chain Rule', moduleId: 'calculus', latex: "\\frac{d}{dx}f(g(x)) = f'(g(x))g'(x)", meaning: 'Derivative of composite functions', conditions: 'Differentiable at x, g(x)', example: 'd/dx(sin(3x)) = 3cos(3x)', calculatorSlug: 'derivative-calculator' },
  { id: 'ftc', title: 'Fundamental Theorem of Calculus', moduleId: 'calculus', latex: '\\int_a^b f(x)\\,dx = F(b) - F(a)', meaning: 'Links definite integral to antiderivative', conditions: "f continuous on [a, b], F' = f", calculatorSlug: 'integral-calculator' },
  { id: 'taylor', title: 'Taylor Series', moduleId: 'calculus', latex: 'f(x) = \\sum_{k=0}^{\\infty}\\frac{f^{(k)}(a)}{k!}(x - a)^k', meaning: 'Local polynomial expansion around a', conditions: 'Smooth inside convergence radius', example: 'eˣ ≈ 1 + x + x²/2 + x³/6', calculatorSlug: 'taylor-series' },
  { id: 'arc-len', title: 'Arc Length', moduleId: 'calculus', latex: 'L = \\int_a^b \\sqrt{1 + [f\'(x)]^2}\\,dx', meaning: 'Length of smooth curve y = f(x) over [a, b]', conditions: "f' continuous on [a, b]", calculatorSlug: 'arc-length' },

  { id: 'grad', title: 'Gradient Vector', moduleId: 'multivariable', latex: '\\nabla f = \\left\\langle \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y} \\right\\rangle', meaning: 'Direction of steepest ascent', conditions: 'Partial derivatives exist', example: 'For f = x² + y², ∇f = ⟨2x, 2y⟩', calculatorSlug: 'gradient-partials' },

  { id: 'rouche', title: 'Rouché–Capelli Theorem', moduleId: 'linear-algebra', latex: '\\text{Consistent} \\iff \\operatorname{rank}(A) = \\operatorname{rank}([A \\mid b])', meaning: 'Exact linear system solvability condition', conditions: 'Any m×n system Ax = b', mistake: 'Assuming a non-square system automatically has no unique solution or infinite solutions.', calculatorSlug: 'gauss-jordan-linear' },
  { id: 'inv-gj', title: 'Gauss-Jordan Inverse', moduleId: 'linear-algebra', latex: '[A \\mid I] \\xrightarrow{\\text{RREF}} [I \\mid A^{-1}]', meaning: 'Computes matrix inverse via row operations', conditions: 'Square matrix with det(A) ≠ 0', calculatorSlug: 'matrix-inverse' },
  { id: 'cramer', title: "Cramer's Rule", moduleId: 'linear-algebra', latex: 'x_i = \\frac{\\det(A_i)}{\\det(A)}', meaning: 'Replaces column i with b to solve for xᵢ', conditions: 'Square invertible A', calculatorSlug: 'cramers-rule' },
  { id: 'lu', title: 'Pivoted LU Factorization', moduleId: 'linear-algebra', latex: 'PA = LU', meaning: 'Decomposes A into lower & upper triangular matrices', conditions: 'Square matrix', calculatorSlug: 'lu-decomposition' },
  { id: 'eigen', title: 'Eigenvalue Equation', moduleId: 'linear-algebra', latex: 'A\\mathbf{v} = \\lambda\\mathbf{v},\\quad \\det(A - \\lambda I) = 0', meaning: 'Vectors whose direction is preserved by A', conditions: 'Square matrix A, v ≠ 0', calculatorSlug: 'eigenvalues-eigenvectors' },
  { id: 'svd', title: 'Singular Value Decomposition', moduleId: 'linear-algebra', latex: 'A = U\\Sigma V^T', meaning: 'Orthogonal–diagonal–orthogonal factorization', conditions: 'Any real matrix', calculatorSlug: 'svd-calculator' },

  { id: 'nr', title: 'Newton-Raphson Iteration', moduleId: 'numerical-methods', latex: "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}", meaning: 'Quadratic-convergence root finder', conditions: "f'(xₙ) ≠ 0, close initial guess", mistake: "Starting near a flat point where f'(xₙ) ≈ 0.", calculatorSlug: 'newton-raphson' },
  { id: 'bisect', title: 'Bisection Error Bound', moduleId: 'numerical-methods', latex: '|x_n - r| \\le \\frac{b - a}{2^n}', meaning: 'Guaranteed root error after n halving steps', conditions: 'f continuous and f(a)·f(b) < 0', calculatorSlug: 'bisection-method' },
  { id: 'lagrange', title: 'Lagrange Interpolation', moduleId: 'numerical-methods', latex: 'P(x) = \\sum_{i=0}^{n} y_i \\prod_{j\\ne i}\\frac{x - x_j}{x_i - x_j}', meaning: 'Unique degree-≤n polynomial through points', conditions: 'Distinct xᵢ', mistake: 'Duplicate x-values cause division by zero.', calculatorSlug: 'lagrange-interpolation' },
  { id: 'newton-dd', title: 'Newton Divided Difference', moduleId: 'numerical-methods', latex: 'P(x) = f[x_0] + \\sum_{k=1}^{n} f[x_0,\\dots,x_k]\\prod_{j=0}^{k-1}(x-x_j)', meaning: 'Incremental interpolation form', conditions: 'Distinct xᵢ', calculatorSlug: 'newton-divided-difference' },
  { id: 'trap', title: 'Trapezoidal Rule', moduleId: 'numerical-methods', latex: 'I \\approx \\frac{h}{2}\\left[y_0 + 2\\sum_{i=1}^{n-1} y_i + y_n\\right]', meaning: 'Piecewise linear numerical integral', conditions: 'Equal step h = (b-a)/n', calculatorSlug: 'trapezoidal-rule' },
  { id: 'simp13', title: "Simpson's 1/3 Rule", moduleId: 'numerical-methods', latex: 'I \\approx \\frac{h}{3}\\left[y_0 + 4\\sum_{\\text{odd}}y_i + 2\\sum_{\\text{even}}y_i + y_n\\right]', meaning: 'Piecewise quadratic integration', conditions: 'n must be even', mistake: 'Applying to an odd number of subintervals.', calculatorSlug: 'simpsons-1-3-rule' },
  { id: 'simp38', title: "Simpson's 3/8 Rule", moduleId: 'numerical-methods', latex: 'I \\approx \\frac{3h}{8}\\left[y_0 + 3\\sum_{3\\nmid i}y_i + 2\\sum_{3\\mid i}y_i + y_n\\right]', meaning: 'Piecewise cubic integration', conditions: 'n divisible by 3', calculatorSlug: 'simpsons-3-8-rule' },

  { id: 'euler-ode', title: "Euler's Method (ODE)", moduleId: 'ode', latex: 'y_{n+1} = y_n + h f(x_n, y_n)', meaning: 'First-order initial value problem step', conditions: 'Small step size h', calculatorSlug: 'euler-method' },
  { id: 'rk4', title: 'Classical RK4 Step', moduleId: 'ode', latex: 'y_{n+1} = y_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)', meaning: '4th-order ODE numerical step', conditions: 'Smooth f(x, y)', calculatorSlug: 'runge-kutta-4' },

  { id: 'bayes', title: "Bayes' Theorem", moduleId: 'probability', latex: 'P(A\\mid B) = \\frac{P(B\\mid A)P(A)}{P(B)}', meaning: 'Updates prior belief after observing B', conditions: 'P(B) > 0', mistake: 'Confusing P(A|B) with P(B|A) (base-rate fallacy).', calculatorSlug: 'bayes-theorem' },
  { id: 'binomial', title: 'Binomial PMF', moduleId: 'probability', latex: 'P(X=k) = \\binom{n}{k} p^k (1-p)^{n-k}', meaning: 'k successes in n independent trials', conditions: '0 ≤ p ≤ 1, 0 ≤ k ≤ n', calculatorSlug: 'binomial-distribution' },
  { id: 'poisson', title: 'Poisson PMF', moduleId: 'probability', latex: 'P(X=k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}', meaning: 'Count of rare events with rate λ', conditions: 'λ > 0, k ∈ {0, 1, 2, …}', calculatorSlug: 'poisson-distribution' },
  { id: 'hypergeo', title: 'Hypergeometric PMF', moduleId: 'probability', latex: 'P(X=k) = \\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}', meaning: 'Sampling without replacement from finite population N', conditions: 'max(0, n−(N−K)) ≤ k ≤ min(n, K)', calculatorSlug: 'hypergeometric-distribution' },
  { id: 'normal-pdf', title: 'Normal PDF', moduleId: 'probability', latex: 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}', meaning: 'Gaussian probability density', conditions: 'σ > 0', calculatorSlug: 'normal-distribution' },

  { id: 'sample-var', title: 'Sample Variance', moduleId: 'statistics', latex: 's^2 = \\frac{1}{n-1}\\sum_{i=1}^n (x_i - \\bar{x})^2', meaning: 'Unbiased sample spread (Bessel correction)', conditions: 'n ≥ 2', mistake: 'Dividing by n instead of n − 1 for a sample.', calculatorSlug: 'descriptive-statistics' },
  { id: 'pearson', title: 'Karl Pearson Correlation', moduleId: 'statistics', latex: 'r = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum (x_i - \\bar{x})^2 \\sum (y_i - \\bar{y})^2}}', meaning: 'Linear association strength ∈ [-1, 1]', conditions: 'Non-zero variance in both variables', calculatorSlug: 'pearson-correlation' },
  { id: 'spearman', title: 'Spearman Rank Correlation', moduleId: 'statistics', latex: '\\rho = 1 - \\frac{6\\sum d_i^2}{n(n^2-1)}', meaning: 'Monotonic association (use Pearson-on-ranks when tied)', conditions: 'No ties for simplified formula', mistake: 'Applying the shortcut formula when observations are tied.', calculatorSlug: 'spearman-correlation' },

  { id: 'ztest', title: 'One-Sample Z Statistic', moduleId: 'hypothesis-testing', latex: 'z = \\frac{\\bar{x} - \\mu_0}{\\sigma / \\sqrt{n}}', meaning: 'Tests mean when population σ is known', conditions: 'Normal or large n', calculatorSlug: 'one-sample-z-test' },
  { id: 'ttest', title: 'One-Sample t Statistic', moduleId: 'hypothesis-testing', latex: 't = \\frac{\\bar{x} - \\mu_0}{s / \\sqrt{n}},\\quad df = n - 1', meaning: 'Tests mean when σ is unknown', conditions: 'Approx. normal sample', calculatorSlug: 'one-sample-t-test' },
  { id: 'paired-t', title: 'Paired t Statistic', moduleId: 'hypothesis-testing', latex: 't = \\frac{\\bar{d}}{s_d / \\sqrt{n}},\\quad df = n - 1', meaning: 'Tests mean difference of matched pairs', conditions: 'dᵢ = x₁ᵢ − x₂ᵢ approx. normal', calculatorSlug: 'paired-t-test' },
  { id: 'chi2-indep', title: 'Chi-Square Statistic', moduleId: 'hypothesis-testing', latex: '\\chi^2 = \\sum \\frac{(O - E)^2}{E}', meaning: 'Measures discrepancy between observed & expected counts', conditions: 'Expected counts ideally ≥ 5', calculatorSlug: 'chi-square-independence' },

  { id: 'dft', title: 'Discrete Fourier Transform', moduleId: 'transforms', latex: 'X[k] = \\sum_{n=0}^{N-1} x[n] e^{-i 2\\pi k n / N}', meaning: 'Frequency spectrum of discrete signal', conditions: 'Finite sequence length N', calculatorSlug: 'dft-analyzer' },

  { id: 'entropy', title: 'Shannon Entropy', moduleId: 'ai-ml', latex: 'H(P) = -\\sum_{i} p_i \\log_2 p_i', meaning: 'Expected information in bits', conditions: 'pᵢ ≥ 0, ∑pᵢ = 1', example: 'Fair coin [0.5, 0.5] → 1 bit', calculatorSlug: 'information-theory' },
  { id: 'kl', title: 'KL Divergence', moduleId: 'ai-ml', latex: 'D_{KL}(P \\| Q) = \\sum_{i} p_i \\log_2\\frac{p_i}{q_i}', meaning: 'Relative entropy from Q to P (asymmetric)', conditions: 'qᵢ > 0 whenever pᵢ > 0', mistake: 'Assuming D_KL(P ‖ Q) equals D_KL(Q ‖ P).', calculatorSlug: 'information-theory' },
  { id: 'softmax', title: 'Softmax Function', moduleId: 'ai-ml', latex: '\\operatorname{softmax}(z)_i = \\frac{e^{z_i}}{\\sum_j e^{z_j}}', meaning: 'Converts logits to probability vector', conditions: 'Subtract max(z) for numerical stability', calculatorSlug: 'ml-activations' },
  { id: 'gd', title: 'Gradient Descent Update', moduleId: 'ai-ml', latex: 'x_{t+1} = x_t - \\eta\\,\\nabla f(x_t)', meaning: 'Iterative steepest-descent optimization', conditions: 'Learning rate η > 0', mistake: 'Choosing η too large causes oscillation or divergence.', calculatorSlug: 'gradient-descent' },
  { id: 'mse', title: 'Mean Squared Error', moduleId: 'ai-ml', latex: '\\text{MSE} = \\frac{1}{n}\\sum_{i=1}^n (y_i - \\hat{y}_i)^2', meaning: 'Average squared regression prediction error', conditions: 'Continuous targets', calculatorSlug: 'ml-loss-functions' },
];
