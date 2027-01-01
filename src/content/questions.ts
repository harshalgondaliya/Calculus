export interface PracticeQuestion {
  id: string;
  moduleId: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  type: 'numeric' | 'mcq';
  prompt: string;
  latex?: string;
  options?: string[];
  answer: number | string;
  tolerance?: number;
  hints: string[];
  solution: string;
}

/**
 * Original practice problems written and checked against the repository solvers.
 * Not scraped or sourced from past university exam papers.
 */
export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  // Foundations
  {
    id: 'q-quad-1', moduleId: 'foundations', difficulty: 'Beginner', type: 'numeric',
    prompt: 'What is the discriminant Δ = b² − 4ac of 2x² − 4x + 2 = 0?',
    latex: '2x^2 - 4x + 2 = 0',
    answer: 0, tolerance: 0,
    hints: ['Identify a = 2, b = −4, c = 2.', 'Formula: Δ = b² − 4ac.', 'Compute (−4)² − 4(2)(2).', '16 − 16 = 0 (one repeated real root).'],
    solution: 'Δ = (−4)² − 4(2)(2) = 16 − 16 = 0, so the equation has one repeated root at x = 1.',
  },
  {
    id: 'q-ap-1', moduleId: 'foundations', difficulty: 'Beginner', type: 'numeric',
    prompt: 'Find the sum of the first 10 terms of the arithmetic progression 2, 5, 8, …',
    latex: 'S_n = \\frac{n}{2}(2a_1 + (n-1)d)',
    answer: 155, tolerance: 0,
    hints: ['Read a₁ = 2, d = 3, n = 10.', 'Plug into S₁₀ = (10/2)(2·2 + 9·3).', 'Simplify inside: 4 + 27 = 31.', 'Compute 5 × 31.'],
    solution: 'S₁₀ = 5(4 + 27) = 5 × 31 = 155.',
  },
  {
    id: 'q-comb-1', moduleId: 'foundations', difficulty: 'Beginner', type: 'numeric',
    prompt: 'How many distinct ways can you choose 3 students from a group of 6 (order ignored)?',
    latex: '\\binom{6}{3}',
    answer: 20, tolerance: 0,
    hints: ['Order does not matter, so use combinations C(n, r).', 'C(6, 3) = 6! / (3! 3!).', 'Cancel 3!: (6 × 5 × 4) / (3 × 2 × 1).', '120 / 6 = 20.'],
    solution: 'C(6, 3) = (6 × 5 × 4) / 6 = 20.',
  },

  // Calculus
  {
    id: 'q-deriv-1', moduleId: 'calculus', difficulty: 'Beginner', type: 'numeric',
    prompt: "Find the value of f'(2) for f(x) = x³ + 2x.",
    latex: 'f(x) = x^3 + 2x',
    answer: 14, tolerance: 0.01,
    hints: ['Differentiate term by term using the power rule.', 'd/dx(xⁿ) = n·xⁿ⁻¹.', "Compute f'(x) = 3x² + 2.", 'Substitute x = 2: 3(4) + 2.'],
    solution: "f'(x) = 3x² + 2, so f'(2) = 3(2²) + 2 = 14.",
  },
  {
    id: 'q-deriv-2', moduleId: 'calculus', difficulty: 'Intermediate', type: 'mcq',
    prompt: "Which rule is required to differentiate f(x) = sin(x²)?",
    options: ['Power rule only', 'Quotient rule', 'Chain rule', 'Constant multiple rule'],
    answer: 'Chain rule',
    hints: ['Look at the structure: an outer function sin(u) applied to an inner function u = x².', 'Composite functions f(g(x)) require the chain rule.', "Derivative is cos(x²) · 2x.", 'Choose Chain rule.'],
    solution: "Because sin(x²) is a composition, apply the chain rule: d/dx[sin(x²)] = cos(x²) · 2x.",
  },
  {
    id: 'q-int-1', moduleId: 'calculus', difficulty: 'Beginner', type: 'numeric',
    prompt: 'Evaluate the definite integral of x² from 0 to 1 (round to 3 decimals).',
    latex: '\\int_0^1 x^2\\,dx',
    answer: 0.333, tolerance: 0.005,
    hints: ['Use the Fundamental Theorem of Calculus.', 'Antiderivative of x² is x³/3.', 'Evaluate F(1) − F(0).', '1³/3 − 0³/3 = 1/3 ≈ 0.333.'],
    solution: '∫₀¹ x² dx = [x³/3]₀¹ = 1/3 ≈ 0.3333.',
  },
  {
    id: 'q-limit-1', moduleId: 'calculus', difficulty: 'Intermediate', type: 'numeric',
    prompt: 'What is lim(x → 0) sin(x) / x?',
    latex: '\\lim_{x \\to 0} \\frac{\\sin x}{x}',
    answer: 1, tolerance: 0.001,
    hints: ['Direct substitution gives the indeterminate form 0/0.', 'Apply L’Hôpital’s rule or the small-angle approximation sin(x) ≈ x.', 'Differentiating numerator and denominator gives cos(x) / 1.', 'At x = 0, cos(0) = 1.'],
    solution: 'By L’Hôpital’s rule (or the squeeze theorem), lim(x→0) sin(x)/x = cos(0) = 1.',
  },

  // Multivariable
  {
    id: 'q-grad-1', moduleId: 'multivariable', difficulty: 'Intermediate', type: 'numeric',
    prompt: 'For f(x, y) = x² + 3y, what is the partial derivative ∂f/∂x evaluated at (x, y) = (4, 5)?',
    latex: 'f(x, y) = x^2 + 3y',
    answer: 8, tolerance: 0.01,
    hints: ['Treat y as a constant when differentiating with respect to x.', 'The derivative of 3y with respect to x is 0.', '∂f/∂x = 2x.', 'Evaluate at x = 4: 2(4) = 8.'],
    solution: '∂f/∂x = 2x + 0 = 2x, so at (4, 5) it equals 8.',
  },

  // Linear Algebra
  {
    id: 'q-rank-1', moduleId: 'linear-algebra', difficulty: 'Intermediate', type: 'numeric',
    prompt: 'What is the rank of the matrix [[0, 1, 0], [0, 0, 1]]?',
    latex: '\\begin{bmatrix}0 & 1 & 0\\\\0 & 0 & 1\\end{bmatrix}',
    answer: 2, tolerance: 0,
    hints: ['Count linearly independent rows (pivot rows) in Row-Echelon Form.', 'Column 1 is all zeros — skip to column 2 while keeping pivotRow = 0.', 'Row 1 has pivot at col 2; Row 2 has pivot at col 3.', 'Total pivot rows = 2.'],
    solution: 'Both rows have distinct leading 1s (in columns 2 and 3), so rank = 2.',
  },
  {
    id: 'q-det-1', moduleId: 'linear-algebra', difficulty: 'Beginner', type: 'numeric',
    prompt: 'Compute the determinant of [[1, 2], [3, 4]].',
    latex: '\\det\\begin{bmatrix}1 & 2\\\\3 & 4\\end{bmatrix}',
    answer: -2, tolerance: 0,
    hints: ['Use the 2×2 determinant formula.', 'det([[a,b],[c,d]]) = ad − bc.', 'Compute 1×4 − 2×3.', '4 − 6 = −2.'],
    solution: 'det(A) = (1)(4) − (2)(3) = 4 − 6 = −2.',
  },
  {
    id: 'q-rouche-1', moduleId: 'linear-algebra', difficulty: 'Intermediate', type: 'mcq',
    prompt: 'If rank(A) = 2 and rank([A|b]) = 3 for a linear system Ax = b, how many solutions exist?',
    options: ['Unique solution', 'Infinitely many solutions', 'No solution (inconsistent)', 'Depends on det(A)'],
    answer: 'No solution (inconsistent)',
    hints: ['Use the Rouché–Capelli theorem.', 'A system is consistent if and only if rank(A) = rank([A|b]).', 'Here 2 ≠ 3, meaning a row reduces to [0 0 … | nonzero].', 'Therefore no solution exists.'],
    solution: 'Because rank(A) < rank([A|b]), the augmented matrix contains a contradiction row, so the system is inconsistent.',
  },
  {
    id: 'q-inv-1', moduleId: 'linear-algebra', difficulty: 'Beginner', type: 'mcq',
    prompt: 'When does a square matrix A have NO inverse?',
    options: ['When A is symmetric', 'When det(A) = 0', 'When A has negative entries', 'When trace(A) = 0'],
    answer: 'When det(A) = 0',
    hints: ['A square matrix is invertible if and only if it is full rank.', 'Full rank corresponds to a non-zero determinant.', 'Singular matrices have det(A) = 0.', 'Select det(A) = 0.'],
    solution: 'A square matrix is singular (non-invertible) exactly when det(A) = 0.',
  },

  // Numerical Methods
  {
    id: 'q-simp-1', moduleId: 'numerical-methods', difficulty: 'Intermediate', type: 'mcq',
    prompt: "Which condition on the number of subintervals n is required for Simpson's 1/3 Rule?",
    options: ['n must be odd', 'n must be even', 'n must be a multiple of 3', 'Any positive integer n'],
    answer: 'n must be even',
    hints: ["Simpson's 1/3 fits a quadratic parabola over pairs of subintervals.", 'Each parabola spans 2 intervals (3 nodes).', 'Therefore n must be divisible by 2.', 'Select n must be even.'],
    solution: "Because Simpson's 1/3 integrates quadratic arcs over pairs of subintervals, n must be even.",
  },
  {
    id: 'q-simp38-1', moduleId: 'numerical-methods', difficulty: 'Intermediate', type: 'mcq',
    prompt: "Which condition on n is required for Simpson's 3/8 Rule?",
    options: ['n must be even', 'n must be odd', 'n must be divisible by 3', 'n must be a power of 2'],
    answer: 'n must be divisible by 3',
    hints: ["Simpson's 3/8 fits a cubic polynomial through 4 consecutive points.", 'Four points span 3 subintervals.', 'Hence n must be a multiple of 3.', 'Select n must be divisible by 3.'],
    solution: "Each cubic arc in Simpson's 3/8 rule spans 3 subintervals, requiring n mod 3 = 0.",
  },
  {
    id: 'q-nr-1', moduleId: 'numerical-methods', difficulty: 'Intermediate', type: 'numeric',
    prompt: 'One Newton-Raphson step on f(x) = x² − 2 starting at x₀ = 1.5 gives what value (3 decimals)?',
    latex: 'x_1 = x_0 - \\frac{x_0^2 - 2}{2x_0}',
    answer: 1.417, tolerance: 0.003,
    hints: ["Compute f'(x) = 2x.", 'Evaluate f(1.5) = 2.25 − 2 = 0.25.', "Evaluate f'(1.5) = 3.", 'x₁ = 1.5 − 0.25/3 ≈ 1.4167.'],
    solution: 'x₁ = 1.5 − (1.5² − 2)/(2·1.5) = 1.5 − 0.25/3 = 17/12 ≈ 1.4167.',
  },
  {
    id: 'q-bisect-1', moduleId: 'numerical-methods', difficulty: 'Intermediate', type: 'numeric',
    prompt: 'After 3 bisection iterations on [0, 4], what is the maximum possible error bound (b − a) / 2ⁿ?',
    latex: '|x_n - r| \\le \\frac{b - a}{2^n}',
    answer: 0.5, tolerance: 0.001,
    hints: ['Here b − a = 4 and n = 3.', 'Compute 2³ = 8.', 'Divide 4 by 8.', '4 / 8 = 0.5.'],
    solution: 'Error bound = (4 − 0) / 2³ = 4 / 8 = 0.5.',
  },

  // ODEs
  {
    id: 'q-euler-1', moduleId: 'ode', difficulty: 'Beginner', type: 'numeric',
    prompt: "Using Euler's method with h = 0.5 on y' = y, y(0) = 1, compute y₁.",
    latex: 'y_1 = y_0 + h\\,f(x_0, y_0)',
    answer: 1.5, tolerance: 0.001,
    hints: ['Here f(x, y) = y.', 'At (x₀, y₀) = (0, 1), slope f(0, 1) = 1.', 'Apply y₁ = 1 + 0.5 × 1.', 'y₁ = 1.5.'],
    solution: 'y₁ = y₀ + h·y₀ = 1 + 0.5(1) = 1.5 (exact e^0.5 ≈ 1.6487).',
  },
  {
    id: 'q-rk4-1', moduleId: 'ode', difficulty: 'Advanced', type: 'mcq',
    prompt: 'What is the global truncation error order of the classical RK4 method?',
    options: ['O(h)', 'O(h²)', 'O(h³)', 'O(h⁴)'],
    answer: 'O(h⁴)',
    hints: ['Euler is 1st-order O(h), Heun is 2nd-order O(h²).', 'Local error of RK4 is O(h⁵).', 'Accumulating over ~1/h steps drops one power of h.', 'Global error order is O(h⁴).'],
    solution: 'Classical RK4 has O(h⁵) local error per step and O(h⁴) global error.',
  },

  // Probability
  {
    id: 'q-norm-1', moduleId: 'probability', difficulty: 'Beginner', type: 'numeric',
    prompt: 'What is the cumulative probability P(Z ≤ 0) for the standard normal distribution?',
    latex: '\\Phi(0) = P(Z \\le 0)',
    answer: 0.5, tolerance: 0.001,
    hints: ['The standard normal distribution is symmetric around μ = 0.', 'Total area under the PDF equals 1.', 'Half the area lies to the left of 0.', 'Therefore Φ(0) = 0.5.'],
    solution: 'By symmetry around μ = 0, exactly 50% of probability mass lies below 0: Φ(0) = 0.5.',
  },
  {
    id: 'q-binom-1', moduleId: 'probability', difficulty: 'Beginner', type: 'numeric',
    prompt: 'A Binomial(n = 12, p = 0.25) random variable has what expected value μ?',
    latex: '\\mu = np',
    answer: 3, tolerance: 0,
    hints: ['Expected value of a binomial distribution is n · p.', 'Plug in n = 12 and p = 0.25.', '12 × 0.25 = 3.', 'Enter 3.'],
    solution: 'μ = np = 12 × 0.25 = 3.',
  },
  {
    id: 'q-hyper-1', moduleId: 'probability', difficulty: 'Intermediate', type: 'mcq',
    prompt: 'Which distribution models the number of successes when sampling WITHOUT replacement from a finite population?',
    options: ['Binomial', 'Poisson', 'Hypergeometric', 'Geometric'],
    answer: 'Hypergeometric',
    hints: ['Binomial assumes independent trials with constant p (with replacement).', 'Without replacement, probabilities change after each draw.', 'That exact finite-population model is the Hypergeometric distribution.', 'Choose Hypergeometric.'],
    solution: 'Sampling without replacement from a finite population follows the Hypergeometric distribution.',
  },

  // Statistics
  {
    id: 'q-spearman-1', moduleId: 'statistics', difficulty: 'Intermediate', type: 'mcq',
    prompt: 'For the dataset [10, 10, 20], what are the correct average ranks?',
    options: ['[1, 2, 3]', '[1, 2.5, 4]', '[1.5, 1.5, 3]', '[2, 2, 3]'],
    answer: '[1.5, 1.5, 3]',
    hints: ['Tied observations share the average of the rank positions they occupy.', 'The two 10s occupy positions 1 and 2.', 'Average of 1 and 2 is 1.5.', 'The next value 20 takes position 3.'],
    solution: 'Positions 1 and 2 are tied at 10 → average rank (1+2)/2 = 1.5 each; 20 takes rank 3.',
  },
  {
    id: 'q-pearson-1', moduleId: 'statistics', difficulty: 'Intermediate', type: 'mcq',
    prompt: 'If every observation in x equals 5 (zero variance), what is Karl Pearson correlation r(x, y)?',
    options: ['0', '1', '−1', 'Undefined'],
    answer: 'Undefined',
    hints: ['Look at the denominator of r: √(Σ(xᵢ − x̄)² · Σ(yᵢ − ȳ)²).', 'If all xᵢ = 5, then xᵢ − x̄ = 0 for every observation.', 'The denominator becomes 0.', 'Division by zero means r is undefined (not 0 or NaN).'],
    solution: 'Zero variance makes the denominator zero, so Pearson r is undefined.',
  },

  // Hypothesis Testing
  {
    id: 'q-hyp-1', moduleId: 'hypothesis-testing', difficulty: 'Intermediate', type: 'mcq',
    prompt: 'When p-value ≥ α in a hypothesis test, what is the statistically accurate conclusion?',
    options: ['Accept H₀ as proven true', 'Fail to reject H₀', 'Reject H₁ and accept H₀ permanently', 'Increase α until significant'],
    answer: 'Fail to reject H₀',
    hints: ['Hypothesis tests cannot prove a null hypothesis is strictly true.', 'They only evaluate whether evidence is strong enough to reject H₀.', 'When p ≥ α, evidence is insufficient to reject H₀.', 'Correct phrasing is "fail to reject H₀".'],
    solution: 'Proper statistical wording is "fail to reject H₀" — lack of evidence against H₀ does not prove it true.',
  },
  {
    id: 'q-chi2-1', moduleId: 'hypothesis-testing', difficulty: 'Intermediate', type: 'numeric',
    prompt: 'What are the degrees of freedom for a Chi-Square test of independence on a 3×4 contingency table?',
    latex: 'df = (r - 1)(c - 1)',
    answer: 6, tolerance: 0,
    hints: ['Here r = 3 rows and c = 4 columns.', 'Subtract 1 from each: (3 − 1) and (4 − 1).', 'Multiply 2 × 3.', 'df = 6.'],
    solution: 'df = (3 − 1)(4 − 1) = 2 × 3 = 6.',
  },

  // Operations Research
  {
    id: 'q-lpp-1', moduleId: 'operations-research', difficulty: 'Intermediate', type: 'mcq',
    prompt: 'Where does an optimal solution to a bounded linear program always occur (if one exists)?',
    options: ['At the origin only', 'At a corner point (vertex) of the feasible region', 'At the centroid of constraints', 'Outside the feasible region'],
    answer: 'At a corner point (vertex) of the feasible region',
    hints: ['The feasible region of an LP is a convex polygon/polytope.', 'Linear objective level curves are straight lines/planes.', 'By the fundamental theorem of LP, an optimum is reached at an extreme point.', 'Choose corner point (vertex).'],
    solution: 'If a bounded linear program has an optimal solution, at least one extreme point (vertex) attains the optimum.',
  },

  // Discrete Math
  {
    id: 'q-logic-1', moduleId: 'discrete', difficulty: 'Beginner', type: 'mcq',
    prompt: 'When is the logical implication P → Q FALSE?',
    options: ['P is true and Q is true', 'P is true and Q is false', 'P is false and Q is true', 'P is false and Q is false'],
    answer: 'P is true and Q is false',
    hints: ['Think of P → Q as a promise: "if P happens, then Q will happen."', 'A promise is broken only when the premise holds but the conclusion fails.', 'That occurs when P = T and Q = F.', 'Choose P is true and Q is false.'],
    solution: 'Implication P → Q is equivalent to ¬P ∨ Q, which is false exclusively when P is true and Q is false.',
  },

  // Transforms
  {
    id: 'q-dft-1', moduleId: 'transforms', difficulty: 'Intermediate', type: 'numeric',
    prompt: 'For signal x = [1, 1, 1, 1], what is the DC component X[0] of its DFT?',
    latex: 'X[0] = \\sum_{n=0}^{N-1} x[n]',
    answer: 4, tolerance: 0,
    hints: ['At k = 0, the complex exponential e⁰ equals 1.', 'So X[0] is simply the sum of all samples.', 'Compute 1 + 1 + 1 + 1.', 'X[0] = 4.'],
    solution: 'X[0] = Σ x[n] = 1 + 1 + 1 + 1 = 4.',
  },

  // AI & ML
  {
    id: 'q-ml-1', moduleId: 'ai-ml', difficulty: 'Beginner', type: 'numeric',
    prompt: 'What is the Shannon entropy (in bits) of a fair coin flip P = [0.5, 0.5]?',
    latex: 'H(P) = -\\sum p_i \\log_2 p_i',
    answer: 1, tolerance: 0.001,
    hints: ['Substitute p₁ = p₂ = 0.5 into the entropy formula.', 'log₂(0.5) = −1.', 'Compute −(0.5·(−1) + 0.5·(−1)).', 'Result = 1 bit.'],
    solution: 'H([0.5, 0.5]) = −(0.5·(−1) + 0.5·(−1)) = 1 bit.',
  },
  {
    id: 'q-mse-1', moduleId: 'ai-ml', difficulty: 'Beginner', type: 'numeric',
    prompt: 'Given actual y = [2, 4] and predictions ŷ = [3, 2], compute the Mean Squared Error (MSE).',
    latex: '\\text{MSE} = \\frac{1}{n}\\sum (y_i - \\hat{y}_i)^2',
    answer: 2.5, tolerance: 0.001,
    hints: ['Compute errors: (2 − 3) = −1 and (4 − 2) = 2.', 'Square each error: 1 and 4.', 'Sum them: 1 + 4 = 5.', 'Divide by n = 2: 5 / 2 = 2.5.'],
    solution: 'MSE = ((2 − 3)² + (4 − 2)²) / 2 = (1 + 4) / 2 = 2.5.',
  },
];
