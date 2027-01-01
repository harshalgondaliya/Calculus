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

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
  {
    id: 'q-deriv-1',
    moduleId: 'calculus',
    difficulty: 'Beginner',
    type: 'numeric',
    prompt: "Find the value of f'(2) for f(x) = x³ + 2x.",
    latex: 'f(x) = x^3 + 2x',
    answer: 14,
    tolerance: 0.01,
    hints: [
      'Identify the concept: differentiation using the power and sum rules.',
      'Formula: d/dx(xⁿ) = n·xⁿ⁻¹.',
      "First compute f'(x) = 3x² + 2.",
      'Substitute x = 2: 3(4) + 2.',
    ],
    solution: "f'(x) = 3x² + 2, so f'(2) = 3(2²) + 2 = 14.",
  },
  {
    id: 'q-int-1',
    moduleId: 'calculus',
    difficulty: 'Beginner',
    type: 'numeric',
    prompt: 'Evaluate the definite integral of x² from 0 to 1 (round to 3 decimals).',
    latex: '\\int_0^1 x^2\\,dx',
    answer: 0.333,
    tolerance: 0.005,
    hints: [
      'Use the Fundamental Theorem of Calculus.',
      'Antiderivative of x² is x³/3.',
      'Evaluate F(1) − F(0).',
      '1³/3 − 0³/3 = 1/3 ≈ 0.333.',
    ],
    solution: '∫₀¹ x² dx = [x³/3]₀¹ = 1/3 ≈ 0.3333.',
  },
  {
    id: 'q-rank-1',
    moduleId: 'linear-algebra',
    difficulty: 'Intermediate',
    type: 'numeric',
    prompt: 'What is the rank of the matrix [[0, 1, 0], [0, 0, 1]]?',
    latex: '\\begin{bmatrix}0 & 1 & 0\\\\0 & 0 & 1\\end{bmatrix}',
    answer: 2,
    tolerance: 0,
    hints: [
      'Count linearly independent rows (pivot rows) in Row-Echelon Form.',
      'Column 1 is all zeros — skip to column 2 while keeping pivotRow = 0.',
      'Row 1 has pivot at col 2; Row 2 has pivot at col 3.',
      'Total pivot rows = 2.',
    ],
    solution: 'Both rows have distinct leading 1s (in columns 2 and 3), so rank = 2.',
  },
  {
    id: 'q-det-1',
    moduleId: 'linear-algebra',
    difficulty: 'Beginner',
    type: 'numeric',
    prompt: 'Compute the determinant of [[1, 2], [3, 4]].',
    latex: '\\det\\begin{bmatrix}1 & 2\\\\3 & 4\\end{bmatrix}',
    answer: -2,
    tolerance: 0,
    hints: [
      'Use the 2×2 determinant formula.',
      'det([[a,b],[c,d]]) = ad − bc.',
      'Compute 1×4 − 2×3.',
      '4 − 6 = −2.',
    ],
    solution: 'det(A) = (1)(4) − (2)(3) = 4 − 6 = −2.',
  },
  {
    id: 'q-simp-1',
    moduleId: 'numerical-methods',
    difficulty: 'Intermediate',
    type: 'mcq',
    prompt: "Which condition on the number of subintervals n is required for Simpson's 1/3 Rule?",
    options: ['n must be odd', 'n must be even', 'n must be a multiple of 3', 'Any positive integer n'],
    answer: 'n must be even',
    hints: [
      "Simpson's 1/3 fits a quadratic parabola over pairs of subintervals.",
      'Each parabola spans 2 intervals (3 nodes).',
      'Therefore n must be divisible by 2.',
      'Select the option stating n must be even.',
    ],
    solution: "Because Simpson's 1/3 integrates quadratic arcs over pairs of subintervals, n must be even.",
  },
  {
    id: 'q-spearman-1',
    moduleId: 'statistics',
    difficulty: 'Intermediate',
    type: 'mcq',
    prompt: 'For the dataset [10, 10, 20], what are the correct average ranks?',
    options: ['[1, 2, 3]', '[1, 2.5, 4]', '[1.5, 1.5, 3]', '[2, 2, 3]'],
    answer: '[1.5, 1.5, 3]',
    hints: [
      'Tied observations share the average of the rank positions they occupy.',
      'The two 10s occupy positions 1 and 2.',
      'Average of 1 and 2 is 1.5.',
      'The next value 20 takes position 3.',
    ],
    solution: 'Positions 1 and 2 are tied at 10 → average rank (1+2)/2 = 1.5 each; 20 takes rank 3.',
  },
  {
    id: 'q-norm-1',
    moduleId: 'probability',
    difficulty: 'Beginner',
    type: 'numeric',
    prompt: 'What is the cumulative probability P(Z ≤ 0) for the standard normal distribution?',
    latex: '\\Phi(0) = P(Z \\le 0)',
    answer: 0.5,
    tolerance: 0.001,
    hints: [
      'The standard normal distribution is symmetric around μ = 0.',
      'Total area under the PDF equals 1.',
      'Half the area lies to the left of 0.',
      'Therefore Φ(0) = 0.5.',
    ],
    solution: 'By symmetry around μ = 0, exactly 50% of probability mass lies below 0: Φ(0) = 0.5.',
  },
  {
    id: 'q-hyp-1',
    moduleId: 'hypothesis-testing',
    difficulty: 'Intermediate',
    type: 'mcq',
    prompt: 'When p-value ≥ α in a hypothesis test, what is the statistically accurate conclusion?',
    options: ['Accept H₀ as proven true', 'Fail to reject H₀', 'Reject H₁ and accept H₀ permanently', 'Increase α until significant'],
    answer: 'Fail to reject H₀',
    hints: [
      'Hypothesis tests cannot prove a null hypothesis is strictly true.',
      'They only evaluate whether evidence is strong enough to reject H₀.',
      'When p ≥ α, evidence is insufficient to reject H₀.',
      'Correct phrasing is "fail to reject H₀".',
    ],
    solution: 'Proper statistical wording is "fail to reject H₀" — lack of evidence against H₀ does not prove it true.',
  },
  {
    id: 'q-nr-1',
    moduleId: 'numerical-methods',
    difficulty: 'Intermediate',
    type: 'numeric',
    prompt: 'One Newton-Raphson step on f(x) = x² − 2 starting at x₀ = 1.5 gives what value (3 decimals)?',
    latex: 'x_1 = x_0 - \\frac{x_0^2 - 2}{2x_0}',
    answer: 1.417,
    tolerance: 0.003,
    hints: [
      "Compute f'(x) = 2x.",
      'Evaluate f(1.5) = 2.25 − 2 = 0.25.',
      "Evaluate f'(1.5) = 3.",
      'x₁ = 1.5 − 0.25/3 ≈ 1.4167.',
    ],
    solution: 'x₁ = 1.5 − (1.5² − 2)/(2·1.5) = 1.5 − 0.25/3 = 17/12 ≈ 1.4167.',
  },
  {
    id: 'q-ml-1',
    moduleId: 'ai-ml',
    difficulty: 'Beginner',
    type: 'numeric',
    prompt: 'What is the Shannon entropy (in bits) of a fair coin flip P = [0.5, 0.5]?',
    latex: 'H(P) = -\\sum p_i \\log_2 p_i',
    answer: 1,
    tolerance: 0.001,
    hints: [
      'Substitute p₁ = p₂ = 0.5 into the entropy formula.',
      'log₂(0.5) = −1.',
      'Compute −(0.5·(−1) + 0.5·(−1)).',
      'Result = 1 bit.',
    ],
    solution: 'H([0.5, 0.5]) = −(0.5·(−1) + 0.5·(−1)) = 1 bit.',
  },
];
