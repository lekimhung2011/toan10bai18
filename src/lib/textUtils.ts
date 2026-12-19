// Accent-insensitive Vietnamese search, answer normalization, and plain-math-to-LaTeX helper

export function stripVietnameseTones(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .trim();
}

export function checkShortAnswer(userInput: string, expected: string, acceptedAnswers: string[]): boolean {
  const norm = (s: string) =>
    s
      .trim()
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/−/g, '-');

  const cleaned = norm(userInput);
  if (!cleaned) return false;

  if (acceptedAnswers.some((a) => norm(a) === cleaned)) return true;

  const parseVal = (s: string): number => {
    if (s.includes('/')) {
      const [n, d] = s.split('/');
      const nv = parseFloat(n);
      const dv = parseFloat(d);
      if (!Number.isFinite(nv) || !Number.isFinite(dv) || dv === 0) return NaN;
      return nv / dv;
    }
    return parseFloat(s);
  };

  const uv = parseVal(cleaned);
  const ev = parseVal(norm(expected));
  if (Number.isFinite(uv) && Number.isFinite(ev) && Math.abs(uv - ev) <= 0.01) {
    return true;
  }
  return false;
}

// Automatically wrap plain math snippets typed by students (x^2, sqrt(x), x>=2) into LaTeX when sending to AI tutor
export function autoConvertPlainMath(text: string): string {
  // Do not alter already-delimited $...$ blocks
  const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^$]*?\$)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // keep existing LaTeX intact
      return part
        .replace(/sqrt\(([^()]+)\)/g, (_, inner) => `$\\sqrt{${inner}}$`)
        .replace(/\b([a-zA-Z])\s*(>=|<=|!=)\s*(-?\d+)/g, (_, v, op, num) => {
          const texOp = op === '>=' ? '\\ge' : op === '<=' ? '\\le' : '\\ne';
          return `$${v} ${texOp} ${num}$`;
        })
        .replace(/\b([a-zA-Z])\^(\d+)\b/g, (_, v, exp) => `$${v}^${exp}$`);
    })
    .join('');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
