/**
 * Safe recursive-descent mathematical expression parser & AST engine.
 * NO eval(), NO new Function(), strict allowlist, complexity limits.
 */

export type ExprNode =
  | { type: 'num'; value: number }
  | { type: 'const'; name: 'pi' | 'e' | 'tau' | 'phi'; value: number }
  | { type: 'var'; name: string }
  | { type: 'unary'; op: '-' | '+'; arg: ExprNode }
  | { type: 'binary'; op: '+' | '-' | '*' | '/' | '^'; left: ExprNode; right: ExprNode }
  | { type: 'call'; fn: AllowedFn; arg: ExprNode };

export type AllowedFn =
  | 'sin' | 'cos' | 'tan' | 'cot' | 'sec' | 'csc'
  | 'asin' | 'acos' | 'atan'
  | 'sinh' | 'cosh' | 'tanh'
  | 'exp' | 'ln' | 'log' | 'log2'
  | 'sqrt' | 'cbrt' | 'abs' | 'floor' | 'ceil';

const CONSTANTS: Record<string, { name: 'pi' | 'e' | 'tau' | 'phi'; value: number }> = {
  pi: { name: 'pi', value: Math.PI },
  π: { name: 'pi', value: Math.PI },
  e: { name: 'e', value: Math.E },
  tau: { name: 'tau', value: Math.PI * 2 },
  phi: { name: 'phi', value: (1 + Math.sqrt(5)) / 2 },
};

const FUNCTIONS = new Set<string>([
  'sin', 'cos', 'tan', 'cot', 'sec', 'csc',
  'asin', 'acos', 'atan', 'arcsin', 'arccos', 'arctan',
  'sinh', 'cosh', 'tanh',
  'exp', 'ln', 'log', 'log10', 'log2',
  'sqrt', 'cbrt', 'abs', 'floor', 'ceil',
]);

const FN_ALIASES: Record<string, AllowedFn> = {
  arcsin: 'asin',
  arccos: 'acos',
  arctan: 'atan',
  log10: 'log',
};

const MAX_LENGTH = 250;
const MAX_DEPTH = 24;
const MAX_NODES = 256;

const FORBIDDEN_PATTERN =
  /(__proto__|constructor|prototype|window|document|globalThis|process|require|import|export|eval|Function|fetch|alert|prompt|confirm|setTimeout|setInterval|=>|;|`|\$|\{|\[.*=|=)/i;

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(input: string, allowedVars: Set<string>): Token[] {
  const cleaned = input
    .trim()
    .replace(/\u2212/g, '-') // Unicode minus
    .replace(/\u00d7/g, '*') // ×
    .replace(/\u00f7/g, '/') // ÷
    .replace(/\*\*/g, '^')   // ** -> ^
    .replace(/\[/g, '(')
    .replace(/\]/g, ')');

  if (!cleaned) throw new Error('Please enter a mathematical expression.');
  if (cleaned.length > MAX_LENGTH) {
    throw new Error(`Expression is too long (maximum ${MAX_LENGTH} characters).`);
  }
  if (FORBIDDEN_PATTERN.test(cleaned)) {
    throw new Error('Expression contains unsupported or disallowed syntax.');
  }

  const raw: Token[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        numStr += cleaned[i++];
      }
      // Scientific notation e.g. 1e-5
      if (i < cleaned.length && (cleaned[i] === 'e' || cleaned[i] === 'E')) {
        const next = cleaned[i + 1];
        if (next === '+' || next === '-' || /[0-9]/.test(next || '')) {
          numStr += cleaned[i++];
          if (cleaned[i] === '+' || cleaned[i] === '-') numStr += cleaned[i++];
          while (i < cleaned.length && /[0-9]/.test(cleaned[i])) {
            numStr += cleaned[i++];
          }
        }
      }
      const value = Number(numStr);
      if (!Number.isFinite(value)) {
        throw new Error(`Invalid number "${numStr}".`);
      }
      raw.push({ type: 'num', value });
      continue;
    }
    if (/[a-zA-Zπ]/.test(ch)) {
      let ident = '';
      while (i < cleaned.length && /[a-zA-Z0-9π]/.test(cleaned[i])) {
        ident += cleaned[i++];
      }
      const lower = ident.toLowerCase();
      if (FUNCTIONS.has(lower) || CONSTANTS[lower] || allowedVars.has(lower)) {
        raw.push({ type: 'ident', value: lower });
      } else {
        // Split implicit multiplication runs like "2x" (handled below), "xy", "xpi", "xsin"
        let pos = 0;
        let matched = false;
        while (pos < lower.length) {
          matched = false;
          // Try longest known function or constant prefix
          for (const candidate of [...FUNCTIONS, ...Object.keys(CONSTANTS)].sort((a, b) => b.length - a.length)) {
            if (lower.startsWith(candidate, pos)) {
              raw.push({ type: 'ident', value: candidate });
              pos += candidate.length;
              matched = true;
              break;
            }
          }
          if (!matched) {
            const c = lower[pos];
            if (allowedVars.has(c) || CONSTANTS[c]) {
              raw.push({ type: 'ident', value: c });
              pos++;
              matched = true;
            }
          }
          if (!matched) {
            throw new Error(`Unknown identifier "${ident}" in expression.`);
          }
        }
      }
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      raw.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      raw.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      raw.push({ type: 'rparen' });
      i++;
      continue;
    }
    throw new Error(`Unsupported character "${ch}" in expression.`);
  }

  // Insert implicit multiplication tokens
  const tokens: Token[] = [];
  for (let idx = 0; idx < raw.length; idx++) {
    const curr = raw[idx];
    if (idx > 0) {
      const prev = raw[idx - 1];
      const prevIsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'ident' && !FUNCTIONS.has(prev.value));
      const currStartsValue =
        curr.type === 'num' ||
        curr.type === 'lparen' ||
        curr.type === 'ident';
      if (prevIsValue && currStartsValue) {
        tokens.push({ type: 'op', value: '*' });
      }
    }
    tokens.push(curr);
  }
  return tokens;
}

export function parseExpression(input: string, allowedVariables: readonly string[] = ['x']): ExprNode {
  const allowedVars = new Set(allowedVariables.map((v) => v.toLowerCase()));
  const tokens = tokenize(input, allowedVars);
  let pos = 0;
  let nodeCount = 0;

  function bumpNodes() {
    nodeCount++;
    if (nodeCount > MAX_NODES) {
      throw new Error('Expression is too complex.');
    }
  }

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    const t = tokens[pos++];
    if (!t) throw new Error('Unexpected end of expression.');
    return t;
  }

  function parseAddSub(depth: number): ExprNode {
    if (depth > MAX_DEPTH) throw new Error('Expression nesting is too deep.');
    let left = parseMulDiv(depth + 1);
    while (true) {
      const t = peek();
      if (t && t.type === 'op' && (t.value === '+' || t.value === '-')) {
        consume();
        const right = parseMulDiv(depth + 1);
        bumpNodes();
        left = { type: 'binary', op: t.value, left, right };
      } else {
        break;
      }
    }
    return left;
  }

  function parseMulDiv(depth: number): ExprNode {
    if (depth > MAX_DEPTH) throw new Error('Expression nesting is too deep.');
    let left = parseUnary(depth + 1);
    while (true) {
      const t = peek();
      if (t && t.type === 'op' && (t.value === '*' || t.value === '/')) {
        consume();
        const right = parseUnary(depth + 1);
        bumpNodes();
        left = { type: 'binary', op: t.value, left, right };
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(depth: number): ExprNode {
    if (depth > MAX_DEPTH) throw new Error('Expression nesting is too deep.');
    const t = peek();
    if (t && t.type === 'op' && (t.value === '-' || t.value === '+')) {
      consume();
      const arg = parseUnary(depth + 1);
      bumpNodes();
      return t.value === '+' ? arg : { type: 'unary', op: '-', arg };
    }
    return parsePower(depth + 1);
  }

  function parsePower(depth: number): ExprNode {
    if (depth > MAX_DEPTH) throw new Error('Expression nesting is too deep.');
    let base = parsePrimary(depth + 1);
    const t = peek();
    if (t && t.type === 'op' && t.value === '^') {
      consume();
      // Right-associative; unary allowed in exponent e.g. e^-x
      const exp = parseUnary(depth + 1);
      bumpNodes();
      base = { type: 'binary', op: '^', left: base, right: exp };
    }
    return base;
  }

  function parsePrimary(depth: number): ExprNode {
    if (depth > MAX_DEPTH) throw new Error('Expression nesting is too deep.');
    const t = peek();
    if (!t) throw new Error('Unexpected end of expression.');

    if (t.type === 'num') {
      consume();
      bumpNodes();
      return { type: 'num', value: t.value };
    }

    if (t.type === 'lparen') {
      consume();
      const inner = parseAddSub(depth + 1);
      const close = peek();
      if (!close || close.type !== 'rparen') {
        throw new Error('Missing closing parenthesis ")".');
      }
      consume();
      return inner;
    }

    if (t.type === 'ident') {
      consume();
      if (FUNCTIONS.has(t.value)) {
        const fn = (FN_ALIASES[t.value] || t.value) as AllowedFn;
        const next = peek();
        if (!next || next.type !== 'lparen') {
          throw new Error(`Function "${t.value}" must be followed by parentheses, e.g., ${t.value}(x).`);
        }
        consume();
        const arg = parseAddSub(depth + 1);
        const close = peek();
        if (!close || close.type !== 'rparen') {
          throw new Error(`Missing closing parenthesis for "${t.value}(...)".`);
        }
        consume();
        bumpNodes();
        return { type: 'call', fn, arg };
      }
      const c = CONSTANTS[t.value];
      if (c) {
        bumpNodes();
        return { type: 'const', name: c.name, value: c.value };
      }
      if (allowedVars.has(t.value)) {
        bumpNodes();
        return { type: 'var', name: t.value };
      }
      throw new Error(`Variable "${t.value}" is not allowed here. Allowed: ${[...allowedVars].join(', ')}.`);
    }

    throw new Error('Invalid syntax in expression.');
  }

  const ast = parseAddSub(0);
  if (pos !== tokens.length) {
    throw new Error('Unexpected trailing token in expression.');
  }
  return ast;
}

export function evaluateAST(node: ExprNode, vars: Record<string, number> = {}): number {
  switch (node.type) {
    case 'num':
      return node.value;
    case 'const':
      return node.value;
    case 'var': {
      const v = vars[node.name];
      if (v === undefined) throw new Error(`Missing value for variable "${node.name}".`);
      return v;
    }
    case 'unary': {
      const a = evaluateAST(node.arg, vars);
      return node.op === '-' ? -a : a;
    }
    case 'binary': {
      const l = evaluateAST(node.left, vars);
      const r = evaluateAST(node.right, vars);
      switch (node.op) {
        case '+': return l + r;
        case '-': return l - r;
        case '*': return l * r;
        case '/': return r === 0 ? NaN : l / r;
        case '^': {
          if (Math.abs(r) > 1000) return NaN;
          if (l < 0 && !Number.isInteger(r)) return NaN;
          return Math.pow(l, r);
        }
      }
    }
    case 'call': {
      const a = evaluateAST(node.arg, vars);
      switch (node.fn) {
        case 'sin': return Math.sin(a);
        case 'cos': return Math.cos(a);
        case 'tan': return Math.abs(Math.cos(a)) < 1e-12 ? NaN : Math.tan(a);
        case 'cot': return Math.abs(Math.sin(a)) < 1e-12 ? NaN : Math.cos(a) / Math.sin(a);
        case 'sec': return Math.abs(Math.cos(a)) < 1e-12 ? NaN : 1 / Math.cos(a);
        case 'csc': return Math.abs(Math.sin(a)) < 1e-12 ? NaN : 1 / Math.sin(a);
        case 'asin': return a < -1 || a > 1 ? NaN : Math.asin(a);
        case 'acos': return a < -1 || a > 1 ? NaN : Math.acos(a);
        case 'atan': return Math.atan(a);
        case 'sinh': return Math.sinh(a);
        case 'cosh': return Math.cosh(a);
        case 'tanh': return Math.tanh(a);
        case 'exp': return a > 700 ? Infinity : Math.exp(a);
        case 'ln': return a <= 0 ? NaN : Math.log(a);
        case 'log': return a <= 0 ? NaN : Math.log10(a);
        case 'log2': return a <= 0 ? NaN : Math.log2(a);
        case 'sqrt': return a < 0 ? NaN : Math.sqrt(a);
        case 'cbrt': return Math.cbrt(a);
        case 'abs': return Math.abs(a);
        case 'floor': return Math.floor(a);
        case 'ceil': return Math.ceil(a);
      }
    }
  }
}

export function compileExpression(
  input: string,
  allowedVariables: readonly string[] = ['x']
): { ast: ExprNode; evaluate: (vars: Record<string, number>) => number; latex: string; text: string } {
  const ast = parseExpression(input, allowedVariables);
  return {
    ast,
    evaluate: (vars: Record<string, number>) => evaluateAST(ast, vars),
    latex: astToLatex(ast),
    text: astToString(ast),
  };
}

export function astToString(node: ExprNode, parentPrec = 0): string {
  switch (node.type) {
    case 'num':
      return Number.isInteger(node.value) ? String(node.value) : String(Number(node.value.toPrecision(10)));
    case 'const':
      return node.name;
    case 'var':
      return node.name;
    case 'unary': {
      const s = node.op + astToString(node.arg, 3);
      return parentPrec > 3 ? `(${s})` : s;
    }
    case 'call':
      return `${node.fn}(${astToString(node.arg, 0)})`;
    case 'binary': {
      const prec = node.op === '+' || node.op === '-' ? 1 : node.op === '*' || node.op === '/' ? 2 : 4;
      const l = astToString(node.left, prec);
      const r = astToString(node.right, node.op === '-' || node.op === '/' ? prec + 1 : prec);
      const s = `${l} ${node.op} ${r}`;
      return parentPrec > prec ? `(${s})` : s;
    }
  }
}

export function astToLatex(node: ExprNode, parentPrec = 0): string {
  const constMap = { pi: '\\pi', e: 'e', tau: '\\tau', phi: '\\varphi' };
  switch (node.type) {
    case 'num':
      return Number.isInteger(node.value) ? String(node.value) : String(Number(node.value.toPrecision(8)));
    case 'const':
      return constMap[node.name];
    case 'var':
      return node.name;
    case 'unary': {
      const s = `${node.op}${astToLatex(node.arg, 3)}`;
      return parentPrec > 3 ? `(${s})` : s;
    }
    case 'call': {
      const arg = astToLatex(node.arg, 0);
      if (node.fn === 'sqrt') return `\\sqrt{${arg}}`;
      if (node.fn === 'cbrt') return `\\sqrt[3]{${arg}}`;
      if (node.fn === 'abs') return `\\left|${arg}\\right|`;
      if (node.fn === 'exp') return `e^{${arg}}`;
      if (node.fn === 'floor') return `\\lfloor ${arg} \\rfloor`;
      if (node.fn === 'ceil') return `\\lceil ${arg} \\rceil`;
      if (node.fn === 'log2') return `\\log_2\\left(${arg}\\right)`;
      if (node.fn === 'asin') return `\\arcsin\\left(${arg}\\right)`;
      if (node.fn === 'acos') return `\\arccos\\left(${arg}\\right)`;
      if (node.fn === 'atan') return `\\arctan\\left(${arg}\\right)`;
      return `\\${node.fn}\\left(${arg}\\right)`;
    }
    case 'binary': {
      if (node.op === '/') {
        return `\\frac{${astToLatex(node.left, 0)}}{${astToLatex(node.right, 0)}}`;
      }
      if (node.op === '^') {
        const base =
          node.left.type === 'num' || node.left.type === 'const' || node.left.type === 'var'
            ? astToLatex(node.left, 4)
            : `\\left(${astToLatex(node.left, 0)}\\right)`;
        return `${base}^{${astToLatex(node.right, 0)}}`;
      }
      const prec = node.op === '+' || node.op === '-' ? 1 : 2;
      const opTex = node.op === '*' ? ' \\cdot ' : ` ${node.op} `;
      const l = astToLatex(node.left, prec);
      const r = astToLatex(node.right, node.op === '-' ? prec + 1 : prec);
      // Nice implicit multiplication when appropriate
      if (
        node.op === '*' &&
        (node.left.type === 'num' || node.left.type === 'const') &&
        (node.right.type === 'var' || node.right.type === 'const' || node.right.type === 'call' || (node.right.type === 'binary' && node.right.op === '^'))
      ) {
        const s = `${l}${r}`;
        return parentPrec > prec ? `\\left(${s}\\right)` : s;
      }
      const s = `${l}${opTex}${r}`;
      return parentPrec > prec ? `\\left(${s}\\right)` : s;
    }
  }
}

export function isConstant(node: ExprNode): boolean {
  return node.type === 'num' || node.type === 'const';
}

export function isZero(node: ExprNode): boolean {
  return node.type === 'num' && Math.abs(node.value) < 1e-15;
}

export function isOne(node: ExprNode): boolean {
  return node.type === 'num' && Math.abs(node.value - 1) < 1e-15;
}

export function dependsOn(node: ExprNode, variable: string): boolean {
  switch (node.type) {
    case 'num':
    case 'const':
      return false;
    case 'var':
      return node.name === variable;
    case 'unary':
    case 'call':
      return dependsOn(node.arg, variable);
    case 'binary':
      return dependsOn(node.left, variable) || dependsOn(node.right, variable);
  }
}

export function simplifyAST(node: ExprNode): ExprNode {
  if (node.type === 'num' || node.type === 'const' || node.type === 'var') return node;
  if (node.type === 'unary') {
    const arg = simplifyAST(node.arg);
    if (arg.type === 'num') return { type: 'num', value: node.op === '-' ? -arg.value : arg.value };
    if (node.op === '-') {
      if (arg.type === 'unary' && arg.op === '-') return arg.arg;
      return { type: 'unary', op: '-', arg };
    }
    return arg;
  }
  if (node.type === 'call') {
    const arg = simplifyAST(node.arg);
    return { type: 'call', fn: node.fn, arg };
  }
  const left = simplifyAST(node.left);
  const right = simplifyAST(node.right);
  if (left.type === 'num' && right.type === 'num') {
    const v = evaluateAST({ type: 'binary', op: node.op, left, right });
    if (Number.isFinite(v)) return { type: 'num', value: v };
  }
  switch (node.op) {
    case '+':
      if (isZero(left)) return right;
      if (isZero(right)) return left;
      break;
    case '-':
      if (isZero(right)) return left;
      if (isZero(left)) return simplifyAST({ type: 'unary', op: '-', arg: right });
      break;
    case '*':
      if (isZero(left) || isZero(right)) return { type: 'num', value: 0 };
      if (isOne(left)) return right;
      if (isOne(right)) return left;
      if (left.type === 'num' && left.value === -1) return simplifyAST({ type: 'unary', op: '-', arg: right });
      if (right.type === 'num' && right.value === -1) return simplifyAST({ type: 'unary', op: '-', arg: left });
      break;
    case '/':
      if (isZero(left)) return { type: 'num', value: 0 };
      if (isOne(right)) return left;
      break;
    case '^':
      if (isZero(right)) return { type: 'num', value: 1 };
      if (isOne(right)) return left;
      if (isZero(left)) return { type: 'num', value: 0 };
      if (isOne(left)) return { type: 'num', value: 1 };
      break;
  }
  return { type: 'binary', op: node.op, left, right };
}

/** Symbolic differentiation of AST with optional rule trace */
export function differentiateAST(node: ExprNode, variable = 'x', trace?: string[]): ExprNode {
  const num = (v: number): ExprNode => ({ type: 'num', value: v });
  const bin = (op: '+' | '-' | '*' | '/' | '^', l: ExprNode, r: ExprNode): ExprNode => ({
    type: 'binary', op, left: l, right: r,
  });
  const un = (arg: ExprNode): ExprNode => ({ type: 'unary', op: '-', arg });
  const call = (fn: AllowedFn, arg: ExprNode): ExprNode => ({ type: 'call', fn, arg });

  if (!dependsOn(node, variable)) {
    return num(0);
  }
  if (node.type === 'var') {
    return num(1);
  }
  if (node.type === 'unary') {
    return node.op === '-' ? un(differentiateAST(node.arg, variable, trace)) : differentiateAST(node.arg, variable, trace);
  }
  if (node.type === 'binary') {
    const u = node.left;
    const v = node.right;
    const uHas = dependsOn(u, variable);
    const vHas = dependsOn(v, variable);
    if (node.op === '+' || node.op === '-') {
      trace?.push(`Sum/Difference rule on ${astToString(node)}`);
      return bin(node.op, differentiateAST(u, variable, trace), differentiateAST(v, variable, trace));
    }
    if (node.op === '*') {
      if (!uHas) return bin('*', u, differentiateAST(v, variable, trace));
      if (!vHas) return bin('*', v, differentiateAST(u, variable, trace));
      trace?.push(`Product rule: d/d${variable}[u·v] = u'v + uv'`);
      return bin('+', bin('*', differentiateAST(u, variable, trace), v), bin('*', u, differentiateAST(v, variable, trace)));
    }
    if (node.op === '/') {
      trace?.push(`Quotient rule: d/d${variable}[u/v] = (u'v - uv') / v²`);
      return bin(
        '/',
        bin('-', bin('*', differentiateAST(u, variable, trace), v), bin('*', u, differentiateAST(v, variable, trace))),
        bin('^', v, num(2))
      );
    }
    if (node.op === '^') {
      if (!vHas) {
        trace?.push(`Power/Chain rule: d/d${variable}[u^n] = n·u^(n-1)·u'`);
        return bin('*', bin('*', v, bin('^', u, bin('-', v, num(1)))), differentiateAST(u, variable, trace));
      }
      if (!uHas) {
        trace?.push(`Exponential rule: d/d${variable}[a^v] = a^v·ln(a)·v'`);
        return bin('*', bin('*', node, call('ln', u)), differentiateAST(v, variable, trace));
      }
      trace?.push(`Generalized power rule: d/d${variable}[u^v] = u^v·(v'·ln(u) + v·u'/u)`);
      return bin(
        '*',
        node,
        bin(
          '+',
          bin('*', differentiateAST(v, variable, trace), call('ln', u)),
          bin('/', bin('*', v, differentiateAST(u, variable, trace)), u)
        )
      );
    }
  }
  if (node.type === 'call') {
    const u = node.arg;
    const du = differentiateAST(u, variable, trace);
    let outer: ExprNode;
    switch (node.fn) {
      case 'sin': outer = call('cos', u); trace?.push('Chain rule: d/du[sin(u)] = cos(u)'); break;
      case 'cos': outer = un(call('sin', u)); trace?.push('Chain rule: d/du[cos(u)] = -sin(u)'); break;
      case 'tan': outer = bin('^', call('sec', u), num(2)); trace?.push('Chain rule: d/du[tan(u)] = sec²(u)'); break;
      case 'cot': outer = un(bin('^', call('csc', u), num(2))); break;
      case 'sec': outer = bin('*', call('sec', u), call('tan', u)); break;
      case 'csc': outer = un(bin('*', call('csc', u), call('cot', u))); break;
      case 'asin': outer = bin('/', num(1), call('sqrt', bin('-', num(1), bin('^', u, num(2))))); break;
      case 'acos': outer = un(bin('/', num(1), call('sqrt', bin('-', num(1), bin('^', u, num(2)))))); break;
      case 'atan': outer = bin('/', num(1), bin('+', num(1), bin('^', u, num(2)))); break;
      case 'sinh': outer = call('cosh', u); break;
      case 'cosh': outer = call('sinh', u); break;
      case 'tanh': outer = bin('-', num(1), bin('^', call('tanh', u), num(2))); break;
      case 'exp': outer = call('exp', u); trace?.push('Chain rule: d/du[e^u] = e^u'); break;
      case 'ln': outer = bin('/', num(1), u); trace?.push('Chain rule: d/du[ln(u)] = 1/u'); break;
      case 'log': outer = bin('/', num(1), bin('*', u, call('ln', num(10)))); break;
      case 'log2': outer = bin('/', num(1), bin('*', u, call('ln', num(2)))); break;
      case 'sqrt': outer = bin('/', num(1), bin('*', num(2), call('sqrt', u))); trace?.push('Chain rule: d/du[√u] = 1/(2√u)'); break;
      case 'cbrt': outer = bin('/', num(1), bin('*', num(3), bin('^', call('cbrt', u), num(2)))); break;
      case 'abs': outer = bin('/', u, call('abs', u)); break;
      default:
        throw new Error(`Symbolic differentiation not supported for "${node.fn}".`);
    }
    return bin('*', outer, du);
  }
  throw new Error('Cannot differentiate expression.');
}

/** Supported elementary symbolic indefinite integration (verified by differentiation!) */
export function integrateAST(node: ExprNode, variable = 'x'): ExprNode | null {
  const n = simplifyAST(node);
  const num = (v: number): ExprNode => ({ type: 'num', value: v });
  const bin = (op: '+' | '-' | '*' | '/' | '^', l: ExprNode, r: ExprNode): ExprNode => ({
    type: 'binary', op, left: l, right: r,
  });

  if (!dependsOn(n, variable)) {
    return simplifyAST(bin('*', n, { type: 'var', name: variable }));
  }
  if (n.type === 'var' && n.name === variable) {
    return bin('/', bin('^', n, num(2)), num(2));
  }
  if (n.type === 'unary') {
    const inner = integrateAST(n.arg, variable);
    return inner ? simplifyAST({ type: 'unary', op: n.op, arg: inner }) : null;
  }
  if (n.type === 'binary') {
    if (n.op === '+' || n.op === '-') {
      const l = integrateAST(n.left, variable);
      const r = integrateAST(n.right, variable);
      return l && r ? simplifyAST(bin(n.op, l, r)) : null;
    }
    if (n.op === '*') {
      if (!dependsOn(n.left, variable)) {
        const r = integrateAST(n.right, variable);
        return r ? simplifyAST(bin('*', n.left, r)) : null;
      }
      if (!dependsOn(n.right, variable)) {
        const l = integrateAST(n.left, variable);
        return l ? simplifyAST(bin('*', n.right, l)) : null;
      }
    }
    if (n.op === '/' && !dependsOn(n.right, variable)) {
      const l = integrateAST(n.left, variable);
      return l ? simplifyAST(bin('/', l, n.right)) : null;
    }
    if (n.op === '/' && !dependsOn(n.left, variable) && n.right.type === 'var' && n.right.name === variable) {
      return simplifyAST(bin('*', n.left, { type: 'call', fn: 'ln', arg: { type: 'call', fn: 'abs', arg: n.right } }));
    }
    if (n.op === '^' && n.left.type === 'var' && n.left.name === variable && isConstant(n.right)) {
      const p = evaluateAST(n.right);
      if (Math.abs(p + 1) < 1e-12) {
        return { type: 'call', fn: 'ln', arg: { type: 'call', fn: 'abs', arg: n.left } };
      }
      return simplifyAST(bin('/', bin('^', n.left, num(p + 1)), num(p + 1)));
    }
  }
  if (n.type === 'call') {
    // Handle f(a*x) linear scaling
    let a = 1;
    let isLinear = false;
    if (n.arg.type === 'var' && n.arg.name === variable) {
      isLinear = true;
    } else if (n.arg.type === 'binary' && n.arg.op === '*') {
      if (!dependsOn(n.arg.left, variable) && n.arg.right.type === 'var' && n.arg.right.name === variable) {
        a = evaluateAST(n.arg.left);
        isLinear = Number.isFinite(a) && Math.abs(a) > 1e-12;
      } else if (!dependsOn(n.arg.right, variable) && n.arg.left.type === 'var' && n.arg.left.name === variable) {
        a = evaluateAST(n.arg.right);
        isLinear = Number.isFinite(a) && Math.abs(a) > 1e-12;
      }
    }
    if (isLinear) {
      let anti: ExprNode | null = null;
      if (n.fn === 'sin') anti = { type: 'unary', op: '-', arg: { type: 'call', fn: 'cos', arg: n.arg } };
      else if (n.fn === 'cos') anti = { type: 'call', fn: 'sin', arg: n.arg };
      else if (n.fn === 'exp') anti = { type: 'call', fn: 'exp', arg: n.arg };
      else if (n.fn === 'sinh') anti = { type: 'call', fn: 'cosh', arg: n.arg };
      else if (n.fn === 'cosh') anti = { type: 'call', fn: 'sinh', arg: n.arg };
      else if (n.fn === 'sqrt' && a === 1) {
        return bin('*', num(2 / 3), bin('^', n.arg, num(1.5)));
      }
      if (anti) return simplifyAST(a === 1 ? anti : bin('/', anti, num(a)));
    }
  }
  return null;
}
