export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ModuleDef {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  difficulty: Difficulty;
  symbol: string;
  color: string;
  pathway: string[];
}

export interface CalculatorDef {
  slug: string;
  moduleId: string;
  title: string;
  shortTitle: string;
  description: string;
  difficulty: Difficulty;
  kind:
    | 'arithmetic' | 'fraction' | 'quadratic' | 'sequence' | 'combinatorics' | 'complex' | 'gcd-lcm'
    | 'derivative' | 'integral' | 'limit' | 'tangent' | 'taylor'
    | 'gradient' | 'double-integral' | 'area-between' | 'arc-length' | 'volume-disk'
    | 'matrix-arith' | 'matrix-det' | 'matrix-inv' | 'matrix-rank' | 'matrix-rref' | 'linear-gj' | 'linear-gauss' | 'cramer' | 'lu' | 'qr' | 'cholesky' | 'eigen' | 'svd' | 'vector-ops' | 'lin-indep'
    | 'bisection' | 'newton-raphson' | 'secant' | 'regula-falsi' | 'fixed-point'
    | 'newton-forward' | 'newton-backward' | 'newton-divided' | 'lagrange' | 'cubic-spline'
    | 'num-diff' | 'trapezoidal' | 'simpson13' | 'simpson38' | 'romberg'
    | 'gauss-jacobi' | 'gauss-seidel' | 'sor'
    | 'ode-euler' | 'ode-heun' | 'ode-rk4'
    | 'bayes' | 'dist-binomial' | 'dist-poisson' | 'dist-geometric' | 'dist-bernoulli' | 'dist-hypergeometric' | 'dist-normal' | 'dist-uniform' | 'dist-exponential' | 'dist-t' | 'dist-chi2' | 'dist-f'
    | 'descriptive' | 'pearson' | 'spearman' | 'regression' | 'ci-z' | 'ci-t' | 'ci-prop'
    | 'hyp-z' | 'hyp-t' | 'hyp-welch' | 'hyp-paired-t' | 'hyp-prop' | 'hyp-chi2-gof' | 'hyp-chi2-indep' | 'hyp-f' | 'hyp-anova'
    | 'lpp-graphical' | 'simplex' | 'transport-nwc' | 'transport-lc'
    | 'sets' | 'truth-table' | 'graph-dijkstra'
    | 'dft'
    | 'info-theory' | 'activations' | 'gradient-descent' | 'similarity' | 'markov' | 'pca' | 'loss'
    | 'graph-lab';
  aliases: string[];
  formulaLatex?: string;
  legacy?: boolean;
  theory?: {
    intro: string;
    objectives: string[];
    prerequisites: string[];
    mistakes: string[];
    applications: string[];
  };
}

export const MODULES: ModuleDef[] = [
  { id: 'foundations', slug: 'foundations', name: 'Mathematical Foundations', shortName: 'Foundations', description: 'Arithmetic, fractions, quadratics, complex numbers, series, and combinatorics.', difficulty: 'Beginner', symbol: '∑', color: '#2563eb', pathway: ['Engineering Math', 'CS Math'] },
  { id: 'calculus', slug: 'calculus', name: 'Differential & Integral Calculus', shortName: 'Calculus', description: 'Symbolic AST derivatives, limits, Taylor series, integrals, and geometric applications.', difficulty: 'Intermediate', symbol: '∫', color: '#0d9488', pathway: ['Engineering Math', 'Exam Prep', 'AI & ML Math'] },
  { id: 'multivariable', slug: 'multivariable', name: 'Multivariable & Vector Calculus', shortName: 'Multivariable', description: 'Partial derivatives, gradients, contour maps, and double integrals.', difficulty: 'Advanced', symbol: '∇', color: '#7c3aed', pathway: ['Engineering Math', 'AI & ML Math'] },
  { id: 'linear-algebra', slug: 'linear-algebra', name: 'Linear Algebra', shortName: 'Linear Algebra', description: 'Matrices, determinants, verified inverses, Rouché–Capelli systems, LU, QR, eigenvalues, and SVD.', difficulty: 'Intermediate', symbol: 'det', color: '#4f46e5', pathway: ['Engineering Math', 'Exam Prep', 'AI & ML Math', 'CS Math'] },
  { id: 'numerical-methods', slug: 'numerical-methods', name: 'Numerical Methods', shortName: 'Numerical Methods', description: 'Root-finding, interpolation, numerical differentiation, quadrature, and iterative linear solvers.', difficulty: 'Intermediate', symbol: '≈', color: '#d97706', pathway: ['Numerical Methods', 'Engineering Math', 'Exam Prep'] },
  { id: 'ode', slug: 'ode', name: 'Differential Equations', shortName: 'ODEs', description: 'Euler, Heun (RK2), and classical RK4 solvers with slope fields and error checks.', difficulty: 'Intermediate', symbol: 'dy', color: '#e11d48', pathway: ['Engineering Math', 'Numerical Methods'] },
  { id: 'probability', slug: 'probability', name: 'Probability & Distributions', shortName: 'Probability', description: 'Bayes theorem plus discrete and continuous distributions with interactive shaded curves.', difficulty: 'Intermediate', symbol: 'P(A)', color: '#0284c7', pathway: ['Exam Prep', 'AI & ML Math'] },
  { id: 'statistics', slug: 'statistics', name: 'Descriptive & Inferential Statistics', shortName: 'Statistics', description: 'Summary metrics, histograms, Pearson & tie-adjusted Spearman correlation, regression, and CIs.', difficulty: 'Intermediate', symbol: 'x̄', color: '#059669', pathway: ['Exam Prep', 'AI & ML Math'] },
  { id: 'hypothesis-testing', slug: 'hypothesis-testing', name: 'Hypothesis Testing', shortName: 'Hypothesis Tests', description: 'Z, t, Welch, proportion, chi-square, F, and ANOVA tests with p-values and rejection regions.', difficulty: 'Advanced', symbol: 'H₀', color: '#b45309', pathway: ['Exam Prep', 'AI & ML Math'] },
  { id: 'operations-research', slug: 'operations-research', name: 'Operations Research & Optimization', shortName: 'Optimization', description: 'Graphical LPP, Simplex method tableaus, and transportation optimization.', difficulty: 'Advanced', symbol: 'max', color: '#9333ea', pathway: ['Engineering Math', 'CS Math'] },
  { id: 'discrete', slug: 'discrete', name: 'Discrete Mathematics', shortName: 'Discrete Math', description: 'Set theory, logic truth tables, BFS traversal, and Dijkstra shortest paths.', difficulty: 'Intermediate', symbol: '∧', color: '#0891b2', pathway: ['CS Math'] },
  { id: 'transforms', slug: 'transforms', name: 'Transform Methods', shortName: 'Transforms', description: 'Discrete Fourier Transform (DFT) spectrum analyzer and Laplace/Z transform reference.', difficulty: 'Advanced', symbol: 'ℱ', color: '#be123c', pathway: ['Engineering Math'] },
  { id: 'ai-ml', slug: 'ai-ml', name: 'Mathematics for AI & ML', shortName: 'AI & ML Math', description: 'Entropy, KL divergence, activations, loss functions, gradient descent, PCA, Markov chains, and similarity.', difficulty: 'Advanced', symbol: 'σ(z)', color: '#4338ca', pathway: ['AI & ML Math', 'CS Math'] },
  { id: 'graphing', slug: 'graphing', name: 'Graphing Laboratory', shortName: 'Graphing Lab', description: 'Interactive multi-function 2D graphing with discontinuity splitting and coordinate inspection.', difficulty: 'Beginner', symbol: 'f(x)', color: '#16a34a', pathway: ['Engineering Math', 'Exam Prep'] },
];

export const CALCULATORS: CalculatorDef[] = [
  // Foundations
  { slug: 'arithmetic-evaluator', moduleId: 'foundations', title: 'Safe Expression Evaluator', shortTitle: 'Expression Evaluator', description: 'Evaluate arithmetic, trig, log, and constant expressions safely with LaTeX formatting.', difficulty: 'Beginner', kind: 'arithmetic', aliases: ['calculator', 'expr', 'eval'] },
  { slug: 'fractions-calculator', moduleId: 'foundations', title: 'Fractions Calculator', shortTitle: 'Fractions', description: 'Add, subtract, multiply, and divide fractions with GCD reduction steps.', difficulty: 'Beginner', kind: 'fraction', aliases: ['fraction', 'gcd', 'simplify'] },
  { slug: 'quadratic-solver', moduleId: 'foundations', title: 'Quadratic Equation Solver', shortTitle: 'Quadratic Solver', description: 'Solve ax² + bx + c = 0 with discriminant, vertex, complex roots, and parabola graph.', difficulty: 'Beginner', kind: 'quadratic', aliases: ['quadratic', 'roots', 'parabola'], formulaLatex: 'x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}' },
  { slug: 'sequences-series', moduleId: 'foundations', title: 'AP & GP Series Calculator', shortTitle: 'AP / GP Series', description: 'Compute nth terms and partial sums for arithmetic and geometric progressions.', difficulty: 'Beginner', kind: 'sequence', aliases: ['ap', 'gp', 'series', 'progression'] },
  { slug: 'combinatorics', moduleId: 'foundations', title: 'Permutations & Combinations', shortTitle: 'nPr / nCr', description: 'Calculate exact permutations, combinations, and binomial coefficients.', difficulty: 'Beginner', kind: 'combinatorics', aliases: ['npr', 'ncr', 'binomial', 'factorial'] },
  { slug: 'complex-numbers', moduleId: 'foundations', title: 'Complex Numbers Calculator', shortTitle: 'Complex Numbers', description: 'Perform +, −, ×, ÷ on complex numbers with polar magnitude and phase angle.', difficulty: 'Intermediate', kind: 'complex', aliases: ['complex', 'imaginary', 'polar'] },
  { slug: 'gcd-lcm', moduleId: 'foundations', title: 'GCD & LCM Calculator', shortTitle: 'GCD / LCM', description: 'Find greatest common divisor and least common multiple of two integers.', difficulty: 'Beginner', kind: 'gcd-lcm', aliases: ['gcd', 'lcm', 'hcf'] },

  // Calculus
  { slug: 'derivative-calculator', moduleId: 'calculus', title: 'Symbolic Derivative Calculator', shortTitle: 'Derivatives', description: 'Compute 1st–4th order symbolic derivatives with rule traces and numeric cross-checks.', difficulty: 'Intermediate', kind: 'derivative', aliases: ['derivative', 'diff', 'chain rule', 'product rule'], formulaLatex: "f'(x) = \\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}" },
  { slug: 'integral-calculator', moduleId: 'calculus', title: 'Integral Calculator', shortTitle: 'Integrals', description: 'Compute definite integrals and supported symbolic antiderivatives verified by differentiation.', difficulty: 'Intermediate', kind: 'integral', aliases: ['integral', 'antiderivative', 'definite integral'], formulaLatex: '\\int_a^b f(x)\\,dx' },
  { slug: 'limit-calculator', moduleId: 'calculus', title: 'Limit Estimator', shortTitle: 'Limits', description: 'Estimate two-sided limits numerically with approach tables and continuity warnings.', difficulty: 'Intermediate', kind: 'limit', aliases: ['limit', 'lim', 'lhopital'] },
  { slug: 'tangent-normal', moduleId: 'calculus', title: 'Tangent & Normal Line', shortTitle: 'Tangent & Normal', description: 'Find tangent and normal line equations at any point with interactive curve plotting.', difficulty: 'Intermediate', kind: 'tangent', aliases: ['tangent', 'normal', 'slope'] },
  { slug: 'taylor-series', moduleId: 'calculus', title: 'Taylor & Maclaurin Series', shortTitle: 'Taylor Series', description: 'Generate polynomial approximations around x₀ and compare visually against f(x).', difficulty: 'Advanced', kind: 'taylor', aliases: ['taylor', 'maclaurin', 'series expansion'], formulaLatex: 'P_n(x)=\\sum_{k=0}^{n}\\frac{f^{(k)}(a)}{k!}(x-a)^k' },
  { slug: 'area-between-curves', moduleId: 'calculus', title: 'Area Between Curves', shortTitle: 'Area Between Curves', description: 'Compute bounded area between f(x) and g(x) over [a, b].', difficulty: 'Intermediate', kind: 'area-between', aliases: ['area', 'curves'] },
  { slug: 'arc-length', moduleId: 'calculus', title: 'Arc Length Calculator', shortTitle: 'Arc Length', description: 'Approximate curve arc length via numerical quadrature.', difficulty: 'Advanced', kind: 'arc-length', aliases: ['arc length', 'curve length'] },
  { slug: 'volume-of-revolution', moduleId: 'calculus', title: 'Volume of Revolution (Disk)', shortTitle: 'Volume of Revolution', description: 'Calculate volume when revolving y = f(x) about the x-axis.', difficulty: 'Advanced', kind: 'volume-disk', aliases: ['volume', 'revolution', 'disk'] },

  // Multivariable
  { slug: 'gradient-partials', moduleId: 'multivariable', title: 'Partial Derivatives & Gradient', shortTitle: 'Gradient & Partials', description: 'Symbolic ∂f/∂x, ∂f/∂y, gradient magnitude, and contour heatmap of f(x, y).', difficulty: 'Advanced', kind: 'gradient', aliases: ['partial', 'gradient', 'nabla', 'contour'] },
  { slug: 'double-integral', moduleId: 'multivariable', title: 'Double Integral Calculator', shortTitle: 'Double Integral', description: 'Approximate ∬ f(x, y) dA over rectangular regions using 2D composite Simpson rule.', difficulty: 'Advanced', kind: 'double-integral', aliases: ['double integral', 'multivariable integral'] },

  // Linear Algebra
  { slug: 'matrix-arithmetic', moduleId: 'linear-algebra', title: 'Matrix Arithmetic', shortTitle: 'Matrix Arithmetic', description: 'Add, subtract, multiply, scale, and transpose dynamic matrices up to 10×10.', difficulty: 'Beginner', kind: 'matrix-arith', aliases: ['matrix add', 'matrix multiply', 'transpose'] },
  { slug: 'matrix-determinant', moduleId: 'linear-algebra', title: 'Matrix Determinant', shortTitle: 'Determinant', description: 'Compute det(A) via partial-pivoted elimination with step-by-step row swaps.', difficulty: 'Intermediate', kind: 'matrix-det', aliases: ['det', 'determinant'] },
  { slug: 'matrix-inverse', moduleId: 'linear-algebra', title: 'Matrix Inverse Calculator', shortTitle: 'Matrix Inverse', description: 'Repaired Gauss-Jordan inverse with singularity detection and A·A⁻¹ = I verification.', difficulty: 'Intermediate', kind: 'matrix-inv', aliases: ['inverse', 'ije', 'a^-1', 'gauss jordan inverse'], legacy: true, formulaLatex: '[A\\mid I]\\to[I\\mid A^{-1}]' },
  { slug: 'matrix-rank', moduleId: 'linear-algebra', title: 'Matrix Rank Calculator', shortTitle: 'Matrix Rank', description: 'Repaired rank & nullity solver using independent pivot row/column tracking.', difficulty: 'Intermediate', kind: 'matrix-rank', aliases: ['rank', 'nullity', 'echelon'], legacy: true },
  { slug: 'matrix-rref', moduleId: 'linear-algebra', title: 'RREF Calculator', shortTitle: 'RREF', description: 'Compute Reduced Row Echelon Form with full row-operation history.', difficulty: 'Intermediate', kind: 'matrix-rref', aliases: ['rref', 'row reduction'] },
  { slug: 'gauss-jordan-linear', moduleId: 'linear-algebra', title: 'Gauss-Jordan Linear Solver', shortTitle: 'Gauss-Jordan Systems', description: 'Repaired n×n solver with exact Rouché–Capelli classification and free variables.', difficulty: 'Intermediate', kind: 'linear-gj', aliases: ['lje', 'gauss jordan', 'linear system', 'rouche capelli'], legacy: true },
  { slug: 'gaussian-elimination', moduleId: 'linear-algebra', title: 'Gaussian Elimination Solver', shortTitle: 'Gauss Elimination', description: 'Generalized n×n linear solver with partial pivoting and residual verification.', difficulty: 'Intermediate', kind: 'linear-gauss', aliases: ['gauss elimination', 'elimination'], legacy: true },
  { slug: 'cramers-rule', moduleId: 'linear-algebra', title: "Cramer's Rule Solver", shortTitle: "Cramer's Rule", description: 'Solve square linear systems using determinant ratios step-by-step.', difficulty: 'Intermediate', kind: 'cramer', aliases: ['cramer'] },
  { slug: 'lu-decomposition', moduleId: 'linear-algebra', title: 'LU Decomposition (PA = LU)', shortTitle: 'LU Decomposition', description: 'Factorize square matrices with partial pivoting and reconstruction verification.', difficulty: 'Advanced', kind: 'lu', aliases: ['lu', 'factorization'] },
  { slug: 'qr-decomposition', moduleId: 'linear-algebra', title: 'QR Decomposition', shortTitle: 'QR Decomposition', description: 'Modified Gram-Schmidt QR factorization with Q·R ≈ A verification.', difficulty: 'Advanced', kind: 'qr', aliases: ['qr', 'gram schmidt'] },
  { slug: 'cholesky-decomposition', moduleId: 'linear-algebra', title: 'Cholesky Decomposition', shortTitle: 'Cholesky (LLᵀ)', description: 'Factorize symmetric positive-definite matrices into L·Lᵀ with verification.', difficulty: 'Advanced', kind: 'cholesky', aliases: ['cholesky', 'spd'] },
  { slug: 'eigenvalues-eigenvectors', moduleId: 'linear-algebra', title: 'Eigenvalues & Eigenvectors', shortTitle: 'Eigenvalues', description: 'Exact 2×2 eigenpairs (including complex) and Power Method for larger matrices.', difficulty: 'Advanced', kind: 'eigen', aliases: ['eigen', 'power method', 'spectral'] },
  { slug: 'svd-calculator', moduleId: 'linear-algebra', title: 'Singular Value Decomposition (2×2)', shortTitle: 'SVD (2×2)', description: 'Exact 2×2 A = UΣVᵀ factorization with reconstruction check.', difficulty: 'Advanced', kind: 'svd', aliases: ['svd', 'singular value'] },
  { slug: 'vector-operations', moduleId: 'linear-algebra', title: 'Vector Operations', shortTitle: 'Vector Ops', description: 'Dot product, 3D cross product, magnitudes, angle, and projection.', difficulty: 'Beginner', kind: 'vector-ops', aliases: ['dot', 'cross', 'projection', 'vector'] },
  { slug: 'linear-independence', moduleId: 'linear-algebra', title: 'Linear Independence Checker', shortTitle: 'Linear Independence', description: 'Determine whether a set of vectors is linearly independent via rank.', difficulty: 'Intermediate', kind: 'lin-indep', aliases: ['independence', 'span', 'basis'] },

  // Numerical Methods
  { slug: 'bisection-method', moduleId: 'numerical-methods', title: 'Bisection Method Calculator', shortTitle: 'Bisection', description: 'Bracketed root-finding with sign-change verification and iteration table.', difficulty: 'Intermediate', kind: 'bisection', aliases: ['bisection', 'root finding'] },
  { slug: 'newton-raphson', moduleId: 'numerical-methods', title: 'Newton-Raphson Method', shortTitle: 'Newton-Raphson', description: 'Fast tangent-based root finder with convergence tracking and plot.', difficulty: 'Intermediate', kind: 'newton-raphson', aliases: ['newton raphson', 'root'], formulaLatex: "x_{n+1} = x_n - \\frac{f(x_n)}{f'(x_n)}" },
  { slug: 'secant-method', moduleId: 'numerical-methods', title: 'Secant Method', shortTitle: 'Secant Method', description: 'Derivative-free root finding using two-point secant updates.', difficulty: 'Intermediate', kind: 'secant', aliases: ['secant'] },
  { slug: 'regula-falsi', moduleId: 'numerical-methods', title: 'Regula Falsi (False Position)', shortTitle: 'Regula Falsi', description: 'Linear interpolation bracket root solver with iteration log.', difficulty: 'Intermediate', kind: 'regula-falsi', aliases: ['false position', 'regula falsi'] },
  { slug: 'fixed-point', moduleId: 'numerical-methods', title: 'Fixed-Point Iteration', shortTitle: 'Fixed-Point', description: 'Solve x = g(x) iteratively with divergence protection.', difficulty: 'Intermediate', kind: 'fixed-point', aliases: ['fixed point', 'iteration'] },
  { slug: 'newton-forward', moduleId: 'numerical-methods', title: 'Newton Forward Interpolation', shortTitle: 'Newton Forward', description: 'Repaired equally spaced interpolation with full forward difference table.', difficulty: 'Intermediate', kind: 'newton-forward', aliases: ['newton forward', 'newton interpolation'], legacy: true },
  { slug: 'newton-backward', moduleId: 'numerical-methods', title: 'Newton Backward Interpolation', shortTitle: 'Newton Backward', description: 'Equally spaced interpolation near the end of a table with difference table.', difficulty: 'Intermediate', kind: 'newton-backward', aliases: ['newton backward'], legacy: true },
  { slug: 'newton-divided-difference', moduleId: 'numerical-methods', title: 'Newton Divided Difference', shortTitle: 'Divided Difference', description: 'Repaired arbitrary-spacing interpolation with duplicate-x check and full table.', difficulty: 'Intermediate', kind: 'newton-divided', aliases: ['divided difference', 'newton divided'], legacy: true },
  { slug: 'lagrange-interpolation', moduleId: 'numerical-methods', title: 'Lagrange Interpolation', shortTitle: 'Lagrange', description: 'Repaired Lagrange polynomial solver with basis values and interactive plot.', difficulty: 'Intermediate', kind: 'lagrange', aliases: ['lagrange'], legacy: true },
  { slug: 'cubic-spline', moduleId: 'numerical-methods', title: 'Natural Cubic Spline', shortTitle: 'Cubic Spline', description: 'Smooth piecewise cubic interpolation avoiding Runge oscillation.', difficulty: 'Advanced', kind: 'cubic-spline', aliases: ['spline', 'cubic spline'] },
  { slug: 'numerical-differentiation', moduleId: 'numerical-methods', title: 'Numerical Differentiation', shortTitle: 'Finite Differences', description: 'Compare forward, backward, and central finite-difference derivatives.', difficulty: 'Intermediate', kind: 'num-diff', aliases: ['finite difference', 'numerical derivative'] },
  { slug: 'trapezoidal-rule', moduleId: 'numerical-methods', title: 'Trapezoidal Rule Calculator', shortTitle: 'Trapezoidal Rule', description: 'Safe formula & tabulated numerical integration with node weight table and area plot.', difficulty: 'Intermediate', kind: 'trapezoidal', aliases: ['trapezoidal', 'tr', 'quadrature'], legacy: true },
  { slug: 'simpsons-1-3-rule', moduleId: 'numerical-methods', title: "Simpson's 1/3 Rule Calculator", shortTitle: "Simpson's 1/3", description: 'Safe parabolic integration (even n required) for formulas and tabulated data.', difficulty: 'Intermediate', kind: 'simpson13', aliases: ['simpson 1/3', 'simpson', 'si1'], legacy: true },
  { slug: 'simpsons-3-8-rule', moduleId: 'numerical-methods', title: "Simpson's 3/8 Rule Calculator", shortTitle: "Simpson's 3/8", description: 'Safe cubic integration (n divisible by 3) for formulas and tabulated data.', difficulty: 'Intermediate', kind: 'simpson38', aliases: ['simpson 3/8', 'si2'], legacy: true },
  { slug: 'romberg-integration', moduleId: 'numerical-methods', title: 'Romberg Integration', shortTitle: 'Romberg', description: 'High-accuracy Richardson extrapolation tableau for definite integrals.', difficulty: 'Advanced', kind: 'romberg', aliases: ['romberg', 'richardson'] },
  { slug: 'gauss-jacobi', moduleId: 'numerical-methods', title: 'Gauss-Jacobi Method', shortTitle: 'Gauss-Jacobi', description: 'Repaired iterative solver with dominance check, auto-reorder, residual, and convergence plot.', difficulty: 'Intermediate', kind: 'gauss-jacobi', aliases: ['jacobi', 'gauss jacobi'], legacy: true },
  { slug: 'gauss-seidel', moduleId: 'numerical-methods', title: 'Gauss-Seidel Method', shortTitle: 'Gauss-Seidel', description: 'Repaired iterative solver using immediate updates, warnings, residual, and plot.', difficulty: 'Intermediate', kind: 'gauss-seidel', aliases: ['seidel', 'seidal', 'gauss seidal', 'gauss seidel'], legacy: true },
  { slug: 'sor-method', moduleId: 'numerical-methods', title: 'Successive Over-Relaxation (SOR)', shortTitle: 'SOR Method', description: 'Accelerate Gauss-Seidel convergence with tunable relaxation factor ω.', difficulty: 'Advanced', kind: 'sor', aliases: ['sor', 'over relaxation'] },

  // ODEs
  { slug: 'euler-method', moduleId: 'ode', title: "Euler's Method (ODE)", shortTitle: "Euler's Method", description: 'First-order IVP solver with slope field and optional exact-solution error comparison.', difficulty: 'Intermediate', kind: 'ode-euler', aliases: ['euler', 'ode'] },
  { slug: 'heun-method', moduleId: 'ode', title: "Modified Euler / Heun's Method (RK2)", shortTitle: 'Heun (RK2)', description: 'Predictor-corrector second-order ODE solver with error tracking.', difficulty: 'Intermediate', kind: 'ode-heun', aliases: ['heun', 'rk2', 'modified euler'] },
  { slug: 'runge-kutta-4', moduleId: 'ode', title: 'Runge-Kutta 4th Order (RK4)', shortTitle: 'RK4 Method', description: 'High-accuracy classical RK4 ODE solver with trajectory plot and exact comparison.', difficulty: 'Intermediate', kind: 'ode-rk4', aliases: ['rk4', 'runge kutta', 'ode'] },

  // Probability
  { slug: 'bayes-theorem', moduleId: 'probability', title: "Bayes' Theorem Calculator", shortTitle: "Bayes' Theorem", description: 'Compute posterior probability P(A|B) and total probability P(B).', difficulty: 'Beginner', kind: 'bayes', aliases: ['bayes', 'conditional probability'] },
  { slug: 'binomial-distribution', moduleId: 'probability', title: 'Binomial Distribution', shortTitle: 'Binomial', description: 'Exact PMF, CDF, moments, and interactive highlighted probability chart.', difficulty: 'Intermediate', kind: 'dist-binomial', aliases: ['binomial', 'pmf'] },
  { slug: 'poisson-distribution', moduleId: 'probability', title: 'Poisson Distribution', shortTitle: 'Poisson', description: 'Model rare event counts with exact PMF/CDF and bar plot.', difficulty: 'Intermediate', kind: 'dist-poisson', aliases: ['poisson'] },
  { slug: 'geometric-distribution', moduleId: 'probability', title: 'Geometric Distribution', shortTitle: 'Geometric', description: 'Trials until first success with PMF/CDF visualization.', difficulty: 'Intermediate', kind: 'dist-geometric', aliases: ['geometric'] },
  { slug: 'bernoulli-distribution', moduleId: 'probability', title: 'Bernoulli Distribution', shortTitle: 'Bernoulli', description: 'Single binary trial probability, mean, and variance.', difficulty: 'Beginner', kind: 'dist-bernoulli', aliases: ['bernoulli'] },
  { slug: 'hypergeometric-distribution', moduleId: 'probability', title: 'Hypergeometric Distribution', shortTitle: 'Hypergeometric', description: 'Sampling without replacement from a finite population with exact PMF, CDF, and moments.', difficulty: 'Intermediate', kind: 'dist-hypergeometric', aliases: ['hypergeometric', 'without replacement', 'urn'] },
  { slug: 'normal-distribution', moduleId: 'probability', title: 'Normal Distribution Calculator', shortTitle: 'Normal (Gaussian)', description: 'PDF, CDF, tails, and shaded bell curve for any μ and σ.', difficulty: 'Intermediate', kind: 'dist-normal', aliases: ['normal', 'gaussian', 'z score', 'bell curve'] },
  { slug: 'uniform-distribution', moduleId: 'probability', title: 'Uniform Distribution', shortTitle: 'Uniform', description: 'Continuous uniform [a, b] density, CDF, and shaded area.', difficulty: 'Beginner', kind: 'dist-uniform', aliases: ['uniform'] },
  { slug: 'exponential-distribution', moduleId: 'probability', title: 'Exponential Distribution', shortTitle: 'Exponential', description: 'Waiting-time distribution with rate λ, density, and tail areas.', difficulty: 'Intermediate', kind: 'dist-exponential', aliases: ['exponential'] },
  { slug: 't-distribution', moduleId: 'probability', title: "Student's t-Distribution", shortTitle: "Student's t", description: 'PDF, CDF, and shaded tails by degrees of freedom.', difficulty: 'Intermediate', kind: 'dist-t', aliases: ['t distribution', 'student t'] },
  { slug: 'chi-square-distribution', moduleId: 'probability', title: 'Chi-Square (χ²) Distribution', shortTitle: 'Chi-Square', description: 'Right-skewed χ² density, CDF, and critical tails.', difficulty: 'Advanced', kind: 'dist-chi2', aliases: ['chi2', 'chi square'] },
  { slug: 'f-distribution', moduleId: 'probability', title: 'F-Distribution Calculator', shortTitle: 'F-Distribution', description: 'Snedecor F density, CDF, and variance-ratio tail shading.', difficulty: 'Advanced', kind: 'dist-f', aliases: ['f distribution'] },

  // Statistics
  { slug: 'descriptive-statistics', moduleId: 'statistics', title: 'Descriptive Statistics Suite', shortTitle: 'Descriptive Stats', description: 'Mean, median, mode, quartiles, IQR, variance, SD, skewness, kurtosis, outliers, and histogram.', difficulty: 'Beginner', kind: 'descriptive', aliases: ['mean', 'median', 'std dev', 'variance', 'iqr', 'histogram'] },
  { slug: 'pearson-correlation', moduleId: 'statistics', title: 'Karl Pearson Correlation (r)', shortTitle: 'Pearson r', description: 'Repaired linear correlation solver with zero-variance protection and regression scatter plot.', difficulty: 'Intermediate', kind: 'pearson', aliases: ['pearson', 'pearson r', 'kp', 'correlation'], legacy: true },
  { slug: 'spearman-correlation', moduleId: 'statistics', title: 'Spearman Rank Correlation (ρ)', shortTitle: 'Spearman ρ', description: 'Repaired rank correlation with exact average tied ranks and Pearson-on-ranks.', difficulty: 'Intermediate', kind: 'spearman', aliases: ['spearman', 'rank correlation', 'sr', 'rho'], legacy: true },
  { slug: 'linear-regression', moduleId: 'statistics', title: 'Simple Linear Regression', shortTitle: 'Linear Regression', description: 'Ordinary least squares best-fit line with R², residual SE, and scatter plot.', difficulty: 'Intermediate', kind: 'regression', aliases: ['regression', 'ols', 'best fit'] },
  { slug: 'confidence-interval-z', moduleId: 'statistics', title: 'Confidence Interval (Z)', shortTitle: 'Z Confidence Interval', description: 'Population-SD known confidence interval with critical value and margin.', difficulty: 'Intermediate', kind: 'ci-z', aliases: ['confidence interval', 'ci', 'z interval'] },
  { slug: 'confidence-interval-t', moduleId: 'statistics', title: 'Confidence Interval (t)', shortTitle: 't Confidence Interval', description: 'Sample-SD confidence interval using Student t critical values.', difficulty: 'Intermediate', kind: 'ci-t', aliases: ['t interval', 'confidence interval'] },
  { slug: 'confidence-interval-proportion', moduleId: 'statistics', title: 'Proportion Confidence Interval', shortTitle: 'Proportion CI', description: 'Wald confidence interval for a binomial sample proportion.', difficulty: 'Intermediate', kind: 'ci-prop', aliases: ['proportion ci'] },

  // Hypothesis Testing
  { slug: 'one-sample-z-test', moduleId: 'hypothesis-testing', title: 'One-Sample Z-Test', shortTitle: 'Z-Test', description: 'Full hypothesis test with H₀/H₁, p-value, critical value, rejection region, and interpretation.', difficulty: 'Intermediate', kind: 'hyp-z', aliases: ['z test', 'p value', 'hypothesis'] },
  { slug: 'one-sample-t-test', moduleId: 'hypothesis-testing', title: 'One-Sample t-Test', shortTitle: 'One-Sample t', description: 'Compare a sample mean against μ₀ with exact t-distribution p-values.', difficulty: 'Intermediate', kind: 'hyp-t', aliases: ['t test', 'p value'] },
  { slug: 'welch-t-test', moduleId: 'hypothesis-testing', title: "Welch's Two-Sample t-Test", shortTitle: "Welch's t-Test", description: 'Unequal-variance two-sample mean comparison with Satterthwaite df.', difficulty: 'Advanced', kind: 'hyp-welch', aliases: ['welch', 'two sample t test'] },
  { slug: 'paired-t-test', moduleId: 'hypothesis-testing', title: 'Paired Two-Sample t-Test', shortTitle: 'Paired t-Test', description: 'Test the mean difference between matched before/after observations.', difficulty: 'Intermediate', kind: 'hyp-paired-t', aliases: ['paired t', 'dependent t', 'before after'] },
  { slug: 'proportion-z-test', moduleId: 'hypothesis-testing', title: 'One-Proportion Z-Test', shortTitle: 'Proportion Z-Test', description: 'Test whether a sample proportion differs significantly from p₀.', difficulty: 'Intermediate', kind: 'hyp-prop', aliases: ['proportion test'] },
  { slug: 'chi-square-goodness-of-fit', moduleId: 'hypothesis-testing', title: 'Chi-Square Goodness-of-Fit', shortTitle: 'χ² Goodness-of-Fit', description: 'Compare observed categorical counts against expected counts.', difficulty: 'Advanced', kind: 'hyp-chi2-gof', aliases: ['chi square test', 'gof'] },
  { slug: 'chi-square-independence', moduleId: 'hypothesis-testing', title: 'Chi-Square Test of Independence', shortTitle: 'χ² Independence', description: 'Check association between two categorical variables from a contingency table.', difficulty: 'Advanced', kind: 'hyp-chi2-indep', aliases: ['chi square independence', 'contingency table'] },
  { slug: 'f-test-variances', moduleId: 'hypothesis-testing', title: 'F-Test for Two Variances', shortTitle: 'F-Test', description: 'Compare two sample variances with exact F critical values and p-value.', difficulty: 'Advanced', kind: 'hyp-f', aliases: ['f test', 'variance test'] },
  { slug: 'one-way-anova', moduleId: 'hypothesis-testing', title: 'One-Way ANOVA', shortTitle: 'One-Way ANOVA', description: 'Test equality of means across multiple groups simultaneously.', difficulty: 'Advanced', kind: 'hyp-anova', aliases: ['anova', 'analysis of variance'] },

  // Operations Research
  { slug: 'graphical-lpp', moduleId: 'operations-research', title: 'Graphical LPP Solver', shortTitle: 'Graphical LPP', description: 'Solve 2-variable linear programs with feasible corner points and region plot.', difficulty: 'Intermediate', kind: 'lpp-graphical', aliases: ['lpp', 'linear programming', 'feasible region'] },
  { slug: 'simplex-method', moduleId: 'operations-research', title: 'Simplex Method (Standard Max)', shortTitle: 'Simplex Method', description: 'Step-by-step simplex tableaus with Bland anti-cycling and unboundedness detection.', difficulty: 'Advanced', kind: 'simplex', aliases: ['simplex', 'optimization', 'tableau'] },
  { slug: 'transportation-nwc', moduleId: 'operations-research', title: 'Transportation: Northwest Corner', shortTitle: 'Northwest Corner', description: 'Find initial basic feasible transportation allocation.', difficulty: 'Intermediate', kind: 'transport-nwc', aliases: ['transportation', 'nwc', 'northwest corner'] },
  { slug: 'transportation-least-cost', moduleId: 'operations-research', title: 'Transportation: Least Cost', shortTitle: 'Least Cost Method', description: 'Compute lower-cost initial feasible transportation allocation.', difficulty: 'Intermediate', kind: 'transport-lc', aliases: ['least cost', 'transportation'] },

  // Discrete Math
  { slug: 'set-operations', moduleId: 'discrete', title: 'Set Operations Calculator', shortTitle: 'Set Operations', description: 'Compute union, intersection, difference, and symmetric difference with cardinalities.', difficulty: 'Beginner', kind: 'sets', aliases: ['set', 'union', 'intersection', 'venn'] },
  { slug: 'truth-table', moduleId: 'discrete', title: 'Propositional Logic Truth Table', shortTitle: 'Truth Tables', description: 'Generate truth tables for AND, OR, XOR, implies, iff, NAND, and NOR.', difficulty: 'Beginner', kind: 'truth-table', aliases: ['logic', 'truth table', 'boolean'] },
  { slug: 'graph-dijkstra', moduleId: 'discrete', title: 'Graph BFS & Dijkstra Shortest Path', shortTitle: 'Dijkstra & BFS', description: 'Visualize weighted graphs, BFS traversal order, and shortest paths.', difficulty: 'Intermediate', kind: 'graph-dijkstra', aliases: ['dijkstra', 'bfs', 'graph', 'shortest path'] },

  // Transforms
  { slug: 'dft-analyzer', moduleId: 'transforms', title: 'DFT Spectrum Analyzer', shortTitle: 'DFT Spectrum', description: 'Compute Discrete Fourier Transform magnitudes, phases, and frequency bar plot.', difficulty: 'Advanced', kind: 'dft', aliases: ['dft', 'fft', 'fourier', 'spectrum'] },

  // AI & ML Math
  { slug: 'information-theory', moduleId: 'ai-ml', title: 'Entropy, Cross-Entropy & KL Divergence', shortTitle: 'Entropy & KL', description: 'Base-2 Shannon entropy, cross-entropy, and Kullback–Leibler divergence.', difficulty: 'Intermediate', kind: 'info-theory', aliases: ['entropy', 'kl divergence', 'cross entropy'] },
  { slug: 'ml-activations', moduleId: 'ai-ml', title: 'Activation Functions & Softmax', shortTitle: 'Activations & Softmax', description: 'Compare Sigmoid, tanh, ReLU, and numerically stable Softmax outputs.', difficulty: 'Beginner', kind: 'activations', aliases: ['sigmoid', 'relu', 'softmax', 'tanh'] },
  { slug: 'gradient-descent', moduleId: 'ai-ml', title: '1D Gradient Descent Simulator', shortTitle: 'Gradient Descent', description: 'Experiment with learning rate η and watch convergence or divergence step by step.', difficulty: 'Intermediate', kind: 'gradient-descent', aliases: ['gradient descent', 'learning rate', 'optimizer'] },
  { slug: 'similarity-metrics', moduleId: 'ai-ml', title: 'Cosine, Euclidean & Manhattan Metrics', shortTitle: 'Vector Similarity', description: 'Compute vector similarity and distance metrics used in ML embeddings.', difficulty: 'Beginner', kind: 'similarity', aliases: ['cosine similarity', 'euclidean', 'manhattan'] },
  { slug: 'markov-chain', moduleId: 'ai-ml', title: 'Markov Chain Simulator', shortTitle: 'Markov Chains', description: 'Propagate state distributions π_n and estimate stationary distribution π*.', difficulty: 'Advanced', kind: 'markov', aliases: ['markov', 'transition matrix', 'stationary'] },
  { slug: 'pca-2d', moduleId: 'ai-ml', title: '2D Principal Component Analysis', shortTitle: 'PCA (2D)', description: 'Compute covariance matrix, eigenvalues, explained variance, and principal axis plot.', difficulty: 'Advanced', kind: 'pca', aliases: ['pca', 'principal component', 'dimensionality reduction'] },
  { slug: 'ml-loss-functions', moduleId: 'ai-ml', title: 'Regression Loss Functions', shortTitle: 'MSE / RMSE / MAE', description: 'Evaluate Mean Squared Error, RMSE, and Mean Absolute Error on predictions.', difficulty: 'Beginner', kind: 'loss', aliases: ['mse', 'mae', 'rmse', 'loss'] },

  // Graphing Lab
  { slug: 'graphing-calculator', moduleId: 'graphing', title: 'Interactive Graphing Laboratory', shortTitle: 'Graphing Lab', description: 'Plot multiple functions simultaneously with asymptote handling, zoom, and inspection.', difficulty: 'Beginner', kind: 'graph-lab', aliases: ['graph', 'plot', 'desmos', 'function graph'] },
];

export function getModuleById(id: string): ModuleDef | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getCalculatorsByModule(moduleId: string): CalculatorDef[] {
  return CALCULATORS.filter((c) => c.moduleId === moduleId);
}

export function getCalculatorBySlug(slug: string): CalculatorDef | undefined {
  return CALCULATORS.find((c) => c.slug === slug);
}

export function getModuleCount(moduleId: string): number {
  return CALCULATORS.filter((c) => c.moduleId === moduleId).length;
}
