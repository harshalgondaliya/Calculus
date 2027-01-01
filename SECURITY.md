# Security Policy

## Reporting a Vulnerability

If you discover a security issue (e.g., expression parser bypass, XSS, or denial-of-service input), please open a private security advisory on GitHub at:
`https://github.com/harshalgondaliya/Calculus/security/advisories/new`

## Security Architecture

- All user mathematical expressions are parsed by a strict recursive-descent AST engine (`src/math/expression-parser/index.ts`) with explicit function/constant/variable allowlists and complexity limits (`MAX_LENGTH = 250`, `MAX_DEPTH = 24`, `MAX_NODES = 256`).
- Zero `eval()`, zero `new Function()`, zero arbitrary JavaScript execution.
- KaTeX renders with `trust: false` and `throwOnError: false`.
- All computations run client-side; no user data is transmitted to external servers.
- Note: GitHub Pages serves static files without custom HTTP security headers (such as arbitrary CSP response headers).
