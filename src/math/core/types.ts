export type ResultStatus = 'ok' | 'warning' | 'error' | 'undefined' | 'approximate';

export interface SolverStep {
  title: string;
  description?: string;
  latex?: string;
  table?: {
    headers: string[];
    rows: (string | number)[][];
  };
  matrix?: number[][];
  augCol?: number;
}

export interface SolverPlotData {
  type: 'function' | 'scatter' | 'histogram' | 'boxplot' | 'bar' | 'convergence' | 'distribution' | 'feasible' | 'graph' | 'field' | 'contour' | 'parametric' | 'polar';
  title?: string;
  payload: Record<string, unknown>;
}

export interface SolverResult<T = Record<string, unknown>> {
  status: ResultStatus;
  summary: string;
  resultLatex?: string;
  primaryValue?: string | number;
  data?: T;
  assumptions?: string[];
  formulaLatex?: string;
  steps: SolverStep[];
  warnings: string[];
  errors: string[];
  verification?: {
    label: string;
    passed: boolean;
    detail: string;
  };
  errorEstimate?: {
    absolute?: number;
    relative?: number;
    residual?: number;
  };
  convergence?: {
    converged: boolean;
    iterations: number;
    tolerance?: number;
    reason?: string;
  };
  plot?: SolverPlotData;
}

export function errorResult(message: string): SolverResult<never> {
  return {
    status: 'error',
    summary: message,
    steps: [],
    warnings: [],
    errors: [message],
  };
}
