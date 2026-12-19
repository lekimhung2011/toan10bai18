// Safe recursive-descent math expression parser & evaluator (NO eval / new Function)
// Supports: +, -, *, /, ^, unary +/-, parentheses, sqrt(...), abs(...), variable x, decimal numbers.

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.replace(/−/g, '-').replace(/×/g, '*').replace(/·/g, '*').replace(/÷/g, '/');

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < s.length && /[0-9.]/.test(s[i])) {
        numStr += s[i++];
      }
      const val = parseFloat(numStr);
      if (Number.isNaN(val)) return [];
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        id += s[i++];
      }
      tokens.push({ type: 'id', value: id.toLowerCase() });
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    i++;
  }

  // Insert implicit multiplication (e.g., 2x -> 2*x, 2sqrt(x) -> 2*sqrt(x), x(x+1) -> x*(x+1))
  const out: Token[] = [];
  for (let j = 0; j < tokens.length; j++) {
    const cur = tokens[j];
    const prev = out[out.length - 1];
    if (prev) {
      const prevIsValue = prev.type === 'num' || prev.type === 'rparen' || (prev.type === 'id' && prev.value === 'x');
      const curStartsValue = cur.type === 'id' || cur.type === 'lparen' || cur.type === 'num';
      if (prevIsValue && curStartsValue) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

export function compileExpr(expr: string): (x: number) => number {
  const tokens = tokenize(expr);
  if (tokens.length === 0) return () => NaN;

  return (xVal: number): number => {
    let pos = 0;

    function peek(): Token | undefined {
      return tokens[pos];
    }

    function consume(): Token | undefined {
      return tokens[pos++];
    }

    function parseExpression(): number {
      let left = parseTerm();
      while (peek()?.type === 'op' && ((peek() as { value: string }).value === '+' || (peek() as { value: string }).value === '-')) {
        const op = (consume() as { value: string }).value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parsePower();
      while (peek()?.type === 'op' && ((peek() as { value: string }).value === '*' || (peek() as { value: string }).value === '/')) {
        const op = (consume() as { value: string }).value;
        const right = parsePower();
        if (op === '*') left = left * right;
        else left = right === 0 ? NaN : left / right;
      }
      return left;
    }

    function parsePower(): number {
      let base = parseUnary();
      if (peek()?.type === 'op' && (peek() as { value: string }).value === '^') {
        consume();
        const exp = parsePower(); // right-associative
        if (base < 0 && !Number.isInteger(exp)) return NaN;
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary(): number {
      if (peek()?.type === 'op') {
        const op = (peek() as { value: string }).value;
        if (op === '+') {
          consume();
          return parseUnary();
        }
        if (op === '-') {
          consume();
          return -parseUnary();
        }
      }
      return parsePrimary();
    }

    function parsePrimary(): number {
      const t = peek();
      if (!t) return NaN;
      if (t.type === 'num') {
        consume();
        return t.value;
      }
      if (t.type === 'id') {
        consume();
        if (t.value === 'x') return xVal;
        if (t.value === 'pi') return Math.PI;
        if (t.value === 'e') return Math.E;
        if ((t.value === 'sqrt' || t.value === 'abs') && peek()?.type === 'lparen') {
          consume();
          const arg = parseExpression();
          if (peek()?.type === 'rparen') consume();
          if (t.value === 'sqrt') {
            if (arg < -1e-12) return NaN;
            return Math.sqrt(Math.max(0, arg));
          }
          return Math.abs(arg);
        }
        return NaN;
      }
      if (t.type === 'lparen') {
        consume();
        const val = parseExpression();
        if (peek()?.type === 'rparen') consume();
        return val;
      }
      return NaN;
    }

    const result = parseExpression();
    return Number.isFinite(result) ? result : NaN;
  };
}

export function evalExpr(expr: string, x: number): number {
  return compileExpr(expr)(x);
}

// Find approximate intersections between two functions on [xMin, xMax]
export function findIntersections(
  expr1: string,
  expr2: string,
  xMin: number,
  xMax: number,
  samples = 800
): Array<{ x: number; y: number }> {
  const f1 = compileExpr(expr1);
  const f2 = compileExpr(expr2);
  const step = (xMax - xMin) / samples;
  const pts: Array<{ x: number; y: number }> = [];

  const diff = (x: number) => {
    const y1 = f1(x);
    const y2 = f2(x);
    if (!Number.isFinite(y1) || !Number.isFinite(y2)) return NaN;
    return y1 - y2;
  };

  let prevX = xMin;
  let prevD = diff(prevX);

  for (let i = 1; i <= samples; i++) {
    const curX = xMin + i * step;
    const curD = diff(curX);

    if (Number.isFinite(curD) && Math.abs(curD) < 1e-6) {
      const y = (f1(curX) + f2(curX)) / 2;
      if (!pts.some((p) => Math.abs(p.x - curX) < (xMax - xMin) * 0.02)) {
        pts.push({ x: curX, y });
      }
    } else if (Number.isFinite(prevD) && Number.isFinite(curD) && prevD * curD < 0) {
      // Bisection refinement
      let lo = prevX;
      let hi = curX;
      let dLo = prevD;
      for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2;
        const dMid = diff(mid);
        if (!Number.isFinite(dMid)) break;
        if (Math.abs(dMid) < 1e-9) {
          lo = hi = mid;
          break;
        }
        if (dLo * dMid <= 0) {
          hi = mid;
        } else {
          lo = mid;
          dLo = dMid;
        }
      }
      const rx = (lo + hi) / 2;
      const y1 = f1(rx);
      const y2 = f2(rx);
      if (Number.isFinite(y1) && Number.isFinite(y2) && Math.abs(y1 - y2) < 0.05) {
        if (!pts.some((p) => Math.abs(p.x - rx) < (xMax - xMin) * 0.02)) {
          pts.push({ x: rx, y: (y1 + y2) / 2 });
        }
      }
    }
    prevX = curX;
    prevD = curD;
  }

  return pts;
}

// =====================================================================
// NUMBER / FRACTION / RADICAL FORMATTING & EXACT SOLVERS
// =====================================================================

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function fmtNum(n: number, lang: 'vi' | 'en' = 'vi', decimals = 2): string {
  if (!Number.isFinite(n)) return 'NaN';
  const cleaned = Math.abs(n) < 1e-10 ? 0 : n;
  const rounded =
    Math.abs(cleaned - Math.round(cleaned)) < 1e-9
      ? String(Math.round(cleaned))
      : Number(cleaned.toFixed(decimals)).toString();
  return lang === 'vi' ? rounded.replace('.', '{,}') : rounded;
}

export function fmtNumPlain(n: number, lang: 'vi' | 'en' = 'vi', decimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  const cleaned = Math.abs(n) < 1e-10 ? 0 : n;
  const rounded =
    Math.abs(cleaned - Math.round(cleaned)) < 1e-9
      ? String(Math.round(cleaned))
      : Number(cleaned.toFixed(decimals)).toString();
  return lang === 'vi' ? rounded.replace('.', ',') : rounded;
}

export function isCloseInt(n: number): boolean {
  return Math.abs(n - Math.round(n)) < 1e-9;
}

// Format a rational p/q as LaTeX
export function formatFractionTex(num: number, den: number, lang: 'vi' | 'en' = 'vi'): string {
  if (den === 0) return '\\text{NaN}';
  if (isCloseInt(num) && isCloseInt(den)) {
    let n = Math.round(num);
    let d = Math.round(den);
    if (d < 0) {
      n = -n;
      d = -d;
    }
    if (n === 0) return '0';
    const g = gcd(n, d);
    n /= g;
    d /= g;
    if (d === 1) return `${n}`;
    return n < 0 ? `-\\dfrac{${Math.abs(n)}}{${d}}` : `\\dfrac{${n}}{${d}}`;
  }
  return fmtNum(num / den, lang, 3);
}

// Factor out square factor from positive integer n: n = k^2 * r
function simplifySqrtInt(n: number): { k: number; r: number } {
  const N = Math.round(n);
  if (N <= 0) return { k: 0, r: 0 };
  let k = 1;
  let r = N;
  for (let i = 2; i * i <= r; i++) {
    while (r % (i * i) === 0) {
      k *= i;
      r /= i * i;
    }
  }
  return { k, r };
}

// Format (-B ± √D) / (2A) nicely in LaTeX when A, B, D are integers
export function formatQuadRootTex(
  A: number,
  B: number,
  D: number,
  sign: 1 | -1,
  lang: 'vi' | 'en' = 'vi'
): { tex: string; value: number; isIrrational: boolean } {
  const value = (-B + sign * Math.sqrt(D)) / (2 * A);
  if (isCloseInt(A) && isCloseInt(B) && isCloseInt(D)) {
    let a = Math.round(A);
    let b = -Math.round(B);
    let d = Math.round(D);
    if (a < 0) {
      a = -a;
      b = -b;
    }
    const den = 2 * a;
    if (d === 0) {
      return { tex: formatFractionTex(b, den, lang), value, isIrrational: false };
    }
    const { k, r } = simplifySqrtInt(d);
    if (r === 1) {
      const num = b + sign * k;
      return { tex: formatFractionTex(num, den, lang), value, isIrrational: false };
    }
    const g = gcd(gcd(Math.abs(b), k), den);
    const sb = b / g;
    const sk = k / g;
    const sden = den / g;
    const radTerm = sk === 1 ? `\\sqrt{${r}}` : `${sk}\\sqrt{${r}}`;
    const signStr = sign === 1 ? (sb === 0 ? '' : ' + ') : sb === 0 ? '-' : ' - ';
    const numStr = sb === 0 ? `${signStr}${radTerm}` : `${sb}${signStr}${radTerm}`;
    if (sden === 1) {
      return { tex: numStr, value, isIrrational: true };
    }
    return { tex: `\\dfrac{${numStr}}{${sden}}`, value, isIrrational: true };
  }
  return { tex: fmtNum(value, lang, 4), value, isIrrational: false };
}

// Build polynomial LaTeX string: A*x^2 + B*x + C
export function formatPolyTex(coeffs: { a?: number; b?: number; c?: number }, lang: 'vi' | 'en' = 'vi'): string {
  const parts: Array<{ val: number; unit: string }> = [
    { val: coeffs.a ?? 0, unit: 'x^2' },
    { val: coeffs.b ?? 0, unit: 'x' },
    { val: coeffs.c ?? 0, unit: '' },
  ];
  let out = '';
  for (const p of parts) {
    if (Math.abs(p.val) < 1e-10) continue;
    const neg = p.val < 0;
    const absVal = Math.abs(p.val);
    const numStr = p.unit && Math.abs(absVal - 1) < 1e-10 ? '' : fmtNum(absVal, lang, 3);
    if (out === '') {
      out = `${neg ? '-' : ''}${numStr}${p.unit}`;
    } else {
      out += ` ${neg ? '-' : '+'} ${numStr}${p.unit}`;
    }
  }
  return out || '0';
}

export interface CheckedRoot {
  value: number;
  tex: string;
  isIrrational: boolean;
  valid: boolean;
  lhsVal: number; // radicand1 for type1, sqrt(rad) for type2
  rhsVal: number; // radicand2 for type1, dx+e for type2
  rad1Val: number;
  rad2Val?: number;
  reasonVi: string;
  reasonEn: string;
}

export interface RadicalSolveResult {
  type: 'type1' | 'type2';
  // Quadratic after squaring: A x^2 + B x + C = 0
  A: number;
  B: number;
  C: number;
  quadTex: string;
  eqTex: string;
  expandedRightTex?: string;
  degreeCase: 'quadratic' | 'linear' | 'identity' | 'contradiction';
  delta?: number;
  domainTex?: { vi: string; en: string };
  roots: CheckedRoot[];
  validRoots: CheckedRoot[];
  extraneousRoots: CheckedRoot[];
  conclusionTex: { vi: string; en: string };
}

// Format domain of quadratic P(x) = a*x^2 + b*x + c >= 0
export function solveQuadraticNonNegDomain(a: number, b: number, c: number, lang: 'vi' | 'en'): string {
  const eps = 1e-10;
  if (Math.abs(a) < eps) {
    if (Math.abs(b) < eps) {
      return c >= -eps ? '\\mathbb{R}' : '\\varnothing';
    }
    const r = fmtNum(-c / b, lang, 2);
    return b > 0 ? `[${r}; +\\infty)` : `(-\\infty; ${r}]`;
  }
  const D = b * b - 4 * a * c;
  if (D < -eps) {
    return a > 0 ? '\\mathbb{R}' : '\\varnothing';
  }
  if (Math.abs(D) <= eps) {
    const r = fmtNum(-b / (2 * a), lang, 2);
    return a > 0 ? '\\mathbb{R}' : `\\{${r}\\}`;
  }
  const r1 = (-b - Math.sqrt(D)) / (2 * a);
  const r2 = (-b + Math.sqrt(D)) / (2 * a);
  const lo = Math.min(r1, r2);
  const hi = Math.max(r1, r2);
  const loStr = fmtNum(lo, lang, 2);
  const hiStr = fmtNum(hi, lang, 2);
  if (a > 0) {
    return `(-\\infty; ${loStr}] \\cup [${hiStr}; +\\infty)`;
  }
  return `[${loStr}; ${hiStr}]`;
}

// Solve Type 1: sqrt(a x^2 + b x + c) = sqrt(d x^2 + e x + f)
export function solveType1(
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
  lang: 'vi' | 'en' = 'vi'
): RadicalSolveResult {
  const A = a - d;
  const B = b - e;
  const C = c - f;
  const eps = 1e-9;

  const eqTex = `\\sqrt{${formatPolyTex({ a, b, c }, lang)}} = \\sqrt{${formatPolyTex({ a: d, b: e, c: f }, lang)}}`;
  const quadTex = `${formatPolyTex({ a: A, b: B, c: C }, lang)} = 0`;

  const candidates: Array<{ value: number; tex: string; isIrrational: boolean }> = [];
  let degreeCase: RadicalSolveResult['degreeCase'] = 'quadratic';
  let delta: number | undefined;
  let domainTex: { vi: string; en: string } | undefined;

  if (Math.abs(A) < eps) {
    if (Math.abs(B) < eps) {
      if (Math.abs(C) < eps) {
        degreeCase = 'identity';
        domainTex = {
          vi: solveQuadraticNonNegDomain(a, b, c, 'vi'),
          en: solveQuadraticNonNegDomain(a, b, c, 'en'),
        };
      } else {
        degreeCase = 'contradiction';
      }
    } else {
      degreeCase = 'linear';
      const val = -C / B;
      candidates.push({ value: val, tex: formatFractionTex(-C, B, lang), isIrrational: false });
    }
  } else {
    delta = B * B - 4 * A * C;
    if (delta < -eps) {
      // No real roots
    } else if (Math.abs(delta) <= eps) {
      const r = formatQuadRootTex(A, B, 0, 1, lang);
      candidates.push(r);
    } else {
      const r1 = formatQuadRootTex(A, B, delta, -1, lang);
      const r2 = formatQuadRootTex(A, B, delta, 1, lang);
      // Order smaller to larger
      const sorted = [r1, r2].sort((u, v) => u.value - v.value);
      candidates.push(...sorted);
    }
  }

  const roots: CheckedRoot[] = candidates.map((cand) => {
    const x = cand.value;
    const rad1 = a * x * x + b * x + c;
    const rad2 = d * x * x + e * x + f;
    const valid = rad1 >= -eps && rad2 >= -eps && Math.abs(rad1 - rad2) < 1e-6;
    return {
      value: x,
      tex: cand.tex,
      isIrrational: cand.isIrrational,
      valid,
      lhsVal: rad1,
      rhsVal: rad2,
      rad1Val: rad1,
      rad2Val: rad2,
      reasonVi: valid ? 'thoả mãn (hai biểu thức dưới căn ≥ 0)' : 'loại: biểu thức dưới căn âm',
      reasonEn: valid ? 'valid (both radicands ≥ 0)' : 'rejected: negative radicand',
    };
  });

  const validRoots = roots.filter((r) => r.valid);
  const extraneousRoots = roots.filter((r) => !r.valid);

  let conclusionTex: { vi: string; en: string };
  if (degreeCase === 'identity') {
    conclusionTex = {
      vi: `Đúng với mọi $x \\in ${domainTex?.vi ?? '\\mathbb{R}'}$`,
      en: `True for all $x \\in ${domainTex?.en ?? '\\mathbb{R}'}$`,
    };
  } else if (degreeCase === 'contradiction' || validRoots.length === 0) {
    conclusionTex = {
      vi: `Phương trình vô nghiệm ($S = \\varnothing$)`,
      en: `No solution ($S = \\varnothing$)`,
    };
  } else {
    const listTex = validRoots.map((r) => r.tex).join('; ');
    conclusionTex = {
      vi: `Tập nghiệm $S = \\{${listTex}\\}$`,
      en: `Solution set $S = \\{${listTex}\\}$`,
    };
  }

  return {
    type: 'type1',
    A,
    B,
    C,
    quadTex,
    eqTex,
    degreeCase,
    delta,
    domainTex,
    roots,
    validRoots,
    extraneousRoots,
    conclusionTex,
  };
}

// Solve Type 2: sqrt(a x^2 + b x + c) = d x + e
export function solveType2(
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  lang: 'vi' | 'en' = 'vi'
): RadicalSolveResult {
  const A = a - d * d;
  const B = b - 2 * d * e;
  const C = c - e * e;
  const eps = 1e-9;

  const rhsLinear = formatPolyTex({ b: d, c: e }, lang);
  const eqTex = `\\sqrt{${formatPolyTex({ a, b, c }, lang)}} = ${rhsLinear}`;
  const expandedRightTex = formatPolyTex({ a: d * d, b: 2 * d * e, c: e * e }, lang);
  const quadTex = `${formatPolyTex({ a: A, b: B, c: C }, lang)} = 0`;

  const candidates: Array<{ value: number; tex: string; isIrrational: boolean }> = [];
  let degreeCase: RadicalSolveResult['degreeCase'] = 'quadratic';
  let delta: number | undefined;
  let domainTex: { vi: string; en: string } | undefined;

  if (Math.abs(A) < eps) {
    if (Math.abs(B) < eps) {
      if (Math.abs(C) < eps) {
        degreeCase = 'identity';
        // Both radicand >= 0 (automatically true since equals (dx+e)^2) AND dx+e >= 0
        domainTex = {
          vi: solveQuadraticNonNegDomain(0, d, e, 'vi'),
          en: solveQuadraticNonNegDomain(0, d, e, 'en'),
        };
      } else {
        degreeCase = 'contradiction';
      }
    } else {
      degreeCase = 'linear';
      candidates.push({ value: -C / B, tex: formatFractionTex(-C, B, lang), isIrrational: false });
    }
  } else {
    delta = B * B - 4 * A * C;
    if (delta < -eps) {
      // no real roots
    } else if (Math.abs(delta) <= eps) {
      candidates.push(formatQuadRootTex(A, B, 0, 1, lang));
    } else {
      const r1 = formatQuadRootTex(A, B, delta, -1, lang);
      const r2 = formatQuadRootTex(A, B, delta, 1, lang);
      candidates.push(...[r1, r2].sort((u, v) => u.value - v.value));
    }
  }

  const roots: CheckedRoot[] = candidates.map((cand) => {
    const x = cand.value;
    const rad = a * x * x + b * x + c;
    const rhs = d * x + e;
    const lhs = rad >= -eps ? Math.sqrt(Math.max(0, rad)) : NaN;
    const valid = rad >= -eps && rhs >= -eps && Math.abs(lhs - rhs) < 1e-6;
    let reasonVi = 'thoả mãn';
    let reasonEn = 'valid';
    if (rad < -eps) {
      reasonVi = 'loại: biểu thức dưới căn âm';
      reasonEn = 'rejected: negative radicand';
    } else if (rhs < -eps) {
      reasonVi = 'loại ngay vì vế phải âm, vế trái không âm';
      reasonEn = 'rejected immediately: right side is negative';
    }
    return {
      value: x,
      tex: cand.tex,
      isIrrational: cand.isIrrational,
      valid,
      lhsVal: lhs,
      rhsVal: rhs,
      rad1Val: rad,
      reasonVi,
      reasonEn,
    };
  });

  const validRoots = roots.filter((r) => r.valid);
  const extraneousRoots = roots.filter((r) => !r.valid);

  let conclusionTex: { vi: string; en: string };
  if (degreeCase === 'identity') {
    conclusionTex = {
      vi: `Đúng với mọi $x \\in ${domainTex?.vi ?? '\\mathbb{R}'}$`,
      en: `True for all $x \\in ${domainTex?.en ?? '\\mathbb{R}'}$`,
    };
  } else if (degreeCase === 'contradiction' || validRoots.length === 0) {
    conclusionTex = {
      vi: `Phương trình vô nghiệm ($S = \\varnothing$)`,
      en: `No solution ($S = \\varnothing$)`,
    };
  } else {
    const listTex = validRoots.map((r) => r.tex).join('; ');
    conclusionTex = {
      vi: `Tập nghiệm $S = \\{${listTex}\\}$`,
      en: `Solution set $S = \\{${listTex}\\}$`,
    };
  }

  return {
    type: 'type2',
    A,
    B,
    C,
    quadTex,
    eqTex,
    expandedRightTex,
    degreeCase,
    delta,
    domainTex,
    roots,
    validRoots,
    extraneousRoots,
    conclusionTex,
  };
}

// Parse user numeric input supporting commas, Unicode minus, and fractions a/b
export function parseNumberInput(raw: string): number {
  const s = raw.trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-');
  if (!s) return NaN;
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return NaN;
    const n = parseFloat(parts[0]);
    const d = parseFloat(parts[1]);
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return NaN;
    return n / d;
  }
  const v = parseFloat(s);
  return Number.isFinite(v) ? v : NaN;
}
