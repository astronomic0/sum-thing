// The calculator's own tokenizer and parser. Nothing here runs text as code.

export interface Context {
  /** The last answer, used by `ans`. */
  ans: number;
  /** Whether angles are in degrees rather than radians. */
  degrees: boolean;
}

export type Result = { ok: true; value: number } | { ok: false; error: string };

const BAD = 'Check the expression';

class MathError extends Error {}
const fail = (message = BAD): never => {
  throw new MathError(message);
};

type Token =
  | { type: 'number'; value: number }
  | { type: 'op'; value: string }
  | { type: 'name'; value: string }
  | { type: 'ans' };

const ALIASES: Record<string, string> = { '*': '×', '/': '÷', '-': '−' };

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  // Thousands separators, as in a pasted "1,000".
  const source = text.replace(/(?<=\d),(?=\d{3}(?!\d))/g, '').replaceAll('nthroot', 'ˣ√').replaceAll('sqrt', '√').replaceAll('arc', 'a').replaceAll('pi', 'π');
  const pattern = /\s+|((?:\d+\.?\d*|\.\d+)(?:E[-−]?\d+)?)|(ˣ√|[-+*/−×÷^%()√!])|(ans)|(asin|acos|atan|sin|cos|tan|log|ln|π|e)/y;
  while (pattern.lastIndex < source.length) {
    const match = pattern.exec(source) ?? fail();
    if (match[1]) tokens.push({ type: 'number', value: Number(match[1].replace('−', '-')) });
    else if (match[2]) tokens.push({ type: 'op', value: ALIASES[match[2]] ?? match[2] });
    else if (match[3]) tokens.push({ type: 'ans' });
    else if (match[4]) tokens.push({ type: 'name', value: match[4] });
  }
  return tokens;
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) fail('Factorial needs a whole number');
  if (n > 170) fail('Number is too big');
  let product = 1;
  for (let i = 2; i <= n; i++) product *= i;
  return product;
}

function call(name: string, x: number, degrees: boolean): number {
  if (name === 'ln' || name === 'log') {
    if (x === 0) fail('Not defined');
    return finite(name === 'ln' ? Math.log(x) : Math.log10(x));
  }
  if (name === 'asin' || name === 'acos' || name === 'atan') {
    return finite(Math[name](x) * (degrees ? 180 / Math.PI : 1));
  }
  const angle = degrees ? ((x % 360) * Math.PI) / 180 : x;
  // sin 180° comes out as 1.2e-16; that is zero.
  const clean = (n: number) => (Math.abs(n) < 1e-15 && Math.abs(angle) > 1 ? 0 : n);
  if (name === 'sin') return clean(Math.sin(angle));
  if (name === 'cos') return clean(Math.cos(angle));
  if (clean(Math.cos(angle)) === 0) fail('Not defined');
  return clean(Math.tan(angle));
}

/** `percent` marks a bare "10%", which + and − treat as a share of the left side. */
interface Value {
  n: number;
  percent?: boolean;
}

function finite(n: number): number {
  if (Number.isNaN(n)) fail('Not a real number');
  if (!Number.isFinite(n)) fail('Number is too big');
  return n;
}

function add(a: number, b: number): number {
  const sum = a + b;
  // What is left after two numbers cancel out is floating-point dust, as in 1 − 0.9 − 0.1.
  return Math.abs(sum) < Math.max(Math.abs(a), Math.abs(b)) * 1e-14 ? 0 : sum;
}

function root(degree: number, of: number): number {
  if (degree === 0) fail('No zeroth root');
  if (of < 0 && Math.abs(degree % 2) !== 1) fail('No real root');
  if (of === 0 && degree < 0) fail("Can't divide by zero");
  return finite(Math.sign(of) * Math.abs(of) ** (1 / degree));
}

/**
 * Lowest first: + −, then × ÷ (and side by side, as in 2(3)), then a leading −,
 * then ^ (right to left), then % and !. A function or root takes the bracket
 * after it, so sin(30)^2 squares the sine.
 */
function parse(tokens: Token[], context: Context): number {
  let at = 0;
  let depth = 0;
  const isOp = (...ops: string[]) => {
    const t = tokens[at];
    return t?.type === 'op' && ops.includes(t.value) ? t.value : null;
  };
  const take = (...ops: string[]) => {
    const op = isOp(...ops);
    if (op) at++;
    return op;
  };
  // Keeps a pasted wall of brackets from overflowing the stack.
  const deeper = <T>(read: () => T): T => {
    if (++depth > 100) fail('Too many brackets or signs');
    const value = read();
    depth--;
    return value;
  };

  function sum(): Value {
    let left = product();
    for (let op = take('+', '−'); op; op = take('+', '−')) {
      const right = product();
      const amount = right.percent ? finite(left.n * right.n) : right.n;
      left = { n: finite(add(left.n, op === '+' ? amount : -amount)) };
    }
    return left;
  }

  function product(): Value {
    let left = signed();
    for (;;) {
      let op = take('×', '÷');
      // A bracket, root, name or ans right after a value multiplies it.
      if (!op && (isOp('(', '√') || tokens[at]?.type === 'ans' || tokens[at]?.type === 'name')) op = '×';
      if (!op) return left;
      const right = signed();
      if (op === '÷' && right.n === 0) fail("Can't divide by zero");
      left = { n: finite(op === '×' ? left.n * right.n : left.n / right.n) };
    }
  }

  function signed(): Value {
    const sign = take('−', '+');
    if (!sign) return power();
    const value = deeper(signed);
    return sign === '−' ? { ...value, n: -value.n } : value;
  }

  function power(): Value {
    let base = postfix();
    if (take('ˣ√')) base = { n: root(base.n, deeper(signed).n) };
    if (!take('^')) return base;
    const exponent = deeper(signed).n;
    if (base.n === 0 && exponent < 0) fail("Can't divide by zero");
    return { n: finite(base.n ** exponent) };
  }

  function postfix(): Value {
    let value: Value = { n: primary() };
    for (let op = take('%', '!'); op; op = take('%', '!')) {
      value = op === '%' ? { n: value.n / 100, percent: true } : { n: factorial(value.n) };
    }
    return value;
  }

  // What a function or root applies to: the bracket after it, or else the next value.
  const operand = () => (isOp('(') ? primary() : deeper(signed).n);

  function primary(): number {
    const token = tokens[at++];
    if (token?.type === 'number') return finite(token.value);
    if (token?.type === 'ans') return context.ans;
    if (token?.type === 'name') {
      if (token.value === 'π') return Math.PI;
      if (token.value === 'e') return Math.E;
      return call(token.value, deeper(operand), context.degrees);
    }
    if (token?.type === 'op' && token.value === '√') return root(2, deeper(operand));
    if (token?.type === 'op' && token.value === '(') {
      const inner = deeper(sum);
      // A bracket still open at the end is closed for you.
      if (!take(')') && at < tokens.length) fail();
      return inner.n;
    }
    return fail();
  }

  const result = sum();
  if (at < tokens.length) fail();
  return result.n;
}

/** Results are kept to 12 significant digits, so 0.1 + 0.2 is 0.3. */
export const round = (n: number) => (n === 0 ? 0 : Number(n.toPrecision(12)));

export function evaluate(text: string, context: Context): Result {
  try {
    if (text.length > 500) fail('Expression is too long');
    return { ok: true, value: round(parse(tokenize(text), context)) };
  } catch (error) {
    if (error instanceof MathError) return { ok: false, error: error.message };
    throw error;
  }
}

/** The result so far while typing: an unfinished ending such as "2 + sin(" is left off. */
export function preview(text: string, context: Context): Result | null {
  const whole = evaluate(text, context);
  if (whole.ok || whole.error !== BAD) return whole;
  let rest = text;
  for (;;) {
    // One operator or word at a time, never a digit.
    const shorter = rest.replace(/(ˣ√|[a-z]+|[-+*/−×÷^(√.\s])$/, '');
    if (shorter === rest) return whole;
    if (!shorter) return null;
    rest = shorter;
    const result = evaluate(rest, context);
    if (result.ok || result.error !== BAD) return result;
  }
}
