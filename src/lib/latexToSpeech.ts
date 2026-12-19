// Convert LaTeX math strings into natural spoken English for window.speechSynthesis

const DIGIT_WORDS: Record<string, string> = {
  '0': 'zero',
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
  '9': 'nine',
};

function readDigits(digits: string): string {
  return digits
    .split('')
    .map((d) => DIGIT_WORDS[d] ?? d)
    .join(' ');
}

function readBracedArg(s: string, startIndex: number): { content: string; endIndex: number } | null {
  let i = startIndex;
  while (i < s.length && /\s/.test(s[i])) i++;
  if (s[i] !== '{') {
    if (i < s.length) return { content: s[i], endIndex: i + 1 };
    return null;
  }
  let depth = 0;
  const start = i + 1;
  for (; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: s.slice(start, i), endIndex: i + 1 };
      }
    }
  }
  return null;
}

function replaceCommandWithArg(input: string, cmd: string, replacer: (arg: string) => string): string {
  let result = '';
  let i = 0;
  while (i < input.length) {
    const idx = input.indexOf(cmd, i);
    if (idx === -1) {
      result += input.slice(i);
      break;
    }
    // Check command boundary (avoid matching \sqrt matching \sqrtx)
    const after = input[idx + cmd.length];
    if (after && /[a-zA-Z]/.test(after)) {
      result += input.slice(i, idx + cmd.length);
      i = idx + cmd.length;
      continue;
    }
    result += input.slice(i, idx);
    const arg = readBracedArg(input, idx + cmd.length);
    if (!arg) {
      i = idx + cmd.length;
      continue;
    }
    result += replacer(arg.content);
    i = arg.endIndex;
  }
  return result;
}

function replaceTwoArgCommand(
  input: string,
  cmd: string,
  replacer: (a: string, b: string) => string
): string {
  let result = '';
  let i = 0;
  while (i < input.length) {
    const idx = input.indexOf(cmd, i);
    if (idx === -1) {
      result += input.slice(i);
      break;
    }
    const after = input[idx + cmd.length];
    if (after && /[a-zA-Z]/.test(after)) {
      result += input.slice(i, idx + cmd.length);
      i = idx + cmd.length;
      continue;
    }
    result += input.slice(i, idx);
    const a1 = readBracedArg(input, idx + cmd.length);
    if (!a1) {
      i = idx + cmd.length;
      continue;
    }
    const a2 = readBracedArg(input, a1.endIndex);
    if (!a2) {
      result += a1.content;
      i = a1.endIndex;
      continue;
    }
    result += replacer(a1.content, a2.content);
    i = a2.endIndex;
  }
  return result;
}

export function latexToSpeech(tex: string): string {
  let s = tex;

  // Normalize comma thousands & decimal braces
  s = s.replace(/\{,\}/g, '.');
  s = s.replace(/\\,|\\;|\\:|\\!/g, ' ');
  s = s.replace(/\\left\s*([()[\]{}|.])/g, '$1');
  s = s.replace(/\\right\s*([()[\]{}|.])/g, '$1');

  // Piecewise cases
  s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_m, body: string) => {
    const rows = body
      .split('\\\\')
      .map((r) => r.trim())
      .filter(Boolean)
      .map((row) => {
        const parts = row.split('&').map((p) => p.trim());
        if (parts.length >= 2) return `${latexToSpeech(parts[0])}, if ${latexToSpeech(parts[1])}`;
        return latexToSpeech(parts[0]);
      });
    return `defined piecewise: ${rows.join('; ')}`;
  });

  // Units before stripping \text
  s = s.replace(/\\mu\s*\\text\{g\/m\}\^3/g, ' micrograms per cubic meter ');
  s = s.replace(/\\text\{kWh\}/g, ' kilowatt hours ');
  s = s.replace(/\\text\{km\/h\}/g, ' kilometers per hour ');
  s = s.replace(/\\text\{m\/s\}/g, ' meters per second ');
  s = s.replace(/\\text\{km\}/g, ' kilometers ');
  s = s.replace(/\\text\{m\}\^2/g, ' square meters ');
  s = s.replace(/\\text\{m\}/g, ' meters ');
  s = s.replace(/\\text\{s\}/g, ' seconds ');
  s = replaceCommandWithArg(s, '\\text', (inner) => ` ${inner} `);

  // Vectors, hats, triangles
  s = replaceCommandWithArg(s, '\\overrightarrow', (inner) => `vector ${inner.split('').join(' ')} `);
  s = replaceCommandWithArg(s, '\\widehat', (inner) => `angle ${inner} `);
  s = s.replace(/\\triangle/g, ' triangle ');

  // Fractions (recursive)
  s = replaceTwoArgCommand(s, '\\dfrac', (a, b) => {
    if (a.trim() === '1' && b.trim() === '2') return ' one half ';
    return ` ${latexToSpeech(a)}, over ${latexToSpeech(b)} `;
  });
  s = replaceTwoArgCommand(s, '\\frac', (a, b) => {
    if (a.trim() === '1' && b.trim() === '2') return ' one half ';
    return ` ${latexToSpeech(a)}, over ${latexToSpeech(b)} `;
  });

  // Square roots (recursive)
  s = replaceCommandWithArg(s, '\\sqrt', (inner) => ` the square root of ${latexToSpeech(inner)} `);

  // Trig / min / max
  s = s.replace(/\\cos\^2\s*\\alpha/g, ' cosine squared alpha ');
  s = s.replace(/\\cos/g, ' cosine ');
  s = s.replace(/\\sin/g, ' sine ');
  s = s.replace(/\\tan/g, ' tangent ');
  s = s.replace(/y_\{\\min\}|y_\\min/g, ' y minimum ');
  s = s.replace(/y_\{\\max\}|y_\\max/g, ' y maximum ');

  // Greek & symbols
  s = s.replace(/\\Delta'/g, ' delta prime ');
  s = s.replace(/\\Delta/g, ' delta ');
  s = s.replace(/\\alpha/g, ' alpha ');
  s = s.replace(/\\mathbb\{R\}/g, ' the set of real numbers ');
  s = s.replace(/\\setminus/g, ' excluding ');
  s = s.replace(/\\varnothing|\\emptyset/g, ' the empty set ');
  s = s.replace(/\+\\infty/g, ' plus infinity ');
  s = s.replace(/-\\infty/g, ' minus infinity ');
  s = s.replace(/\\infty/g, ' infinity ');
  s = s.replace(/\\cup/g, ' union ');
  s = s.replace(/\\cap/g, ' intersection ');

  // Intervals: [a; b], (a; b), [a; b), (a; b]
  s = s.replace(/([A-Z])\s*\(\s*([^;()]+)\s*;\s*([^;()]+)\s*\)/g, '$1 with coordinates $2 and $3');
  s = s.replace(/\[\s*([^;[\]()]+)\s*;\s*([^;[\]()]+)\s*\]/g, ' the closed interval from $1 to $2 ');
  s = s.replace(/\(\s*([^;[\]()]+)\s*;\s*([^;[\]()]+)\s*\)/g, ' the open interval from $1 to $2 ');
  s = s.replace(/\[\s*([^;[\]()]+)\s*;\s*([^;[\]()]+)\s*\)/g, ' the interval from $1, included, to $2, excluded ');
  s = s.replace(/\(\s*([^;[\]()]+)\s*;\s*([^;[\]()]+)\s*\]/g, ' the interval from $1, excluded, to $2, included ');

  // Sets \{ ... \}
  s = s.replace(/\\\{([^}]*)\\\}/g, (_m, inner: string) => {
    const cleaned = inner.replace(/;/g, ' and ');
    return ` the set containing ${cleaned} `;
  });

  // Relations & logic
  s = s.replace(/\\iff/g, ' if and only if ');
  s = s.replace(/\\Rightarrow|⇒/g, ' implies ');
  s = s.replace(/\\to/g, ' goes to ');
  s = s.replace(/\\notin/g, ' does not belong to ');
  s = s.replace(/\\in/g, ' belongs to ');
  s = s.replace(/\\forall/g, ' for all ');
  s = s.replace(/\\exists/g, ' there exists ');
  s = s.replace(/\\perp/g, ' is perpendicular to ');
  s = s.replace(/\\approx/g, ' is approximately ');
  s = s.replace(/\\gtrless/g, ' compared with ');
  s = s.replace(/\\ne|\\neq/g, ' is not equal to ');
  s = s.replace(/\\le|\\leq/g, ' is less than or equal to ');
  s = s.replace(/\\ge|\\geq/g, ' is greater than or equal to ');
  s = s.replace(/\\pm/g, ' plus or minus ');
  s = s.replace(/\\cdot|\\times/g, ' times ');
  s = s.replace(/\\div/g, ' divided by ');

  // Function notation: f(x), S(x), T(x), g(x)
  s = s.replace(/\b([fghST])\(([a-zA-Z0-9]+)\)/g, '$1 of $2');

  // Exponents & subscripts
  s = s.replace(/b'/g, ' b prime ');
  s = s.replace(/x_0/g, ' x zero ');
  s = s.replace(/x_\{([^}]+)\}/g, (_m, sub: string) => ` x sub ${sub} `);
  s = s.replace(/x_(\d+)/g, (_m, sub: string) => ` x sub ${readDigits(sub)} `);
  s = s.replace(/S_\{([A-Z]+)\}/g, (_m, lbl: string) => ` area of ${lbl.split('').join(' ')} `);
  s = s.replace(/\^\{2\}|\^2/g, ' squared ');
  s = s.replace(/\^\{3\}|\^3/g, ' cubed ');
  s = s.replace(/\^\{([^}]+)\}/g, ' to the power $1 ');
  s = s.replace(/\^([a-zA-Z0-9]+)/g, ' to the power $1 ');

  // Multi-letter uppercase geometry segments: AB, BC, CD, DA, AH, BH, HD, HC, AC, HB
  s = s.replace(/\b([A-Z]{2,4})\b/g, (match) => match.split('').join(' '));

  // Decimal numbers like 57.9 -> 57 point 9
  s = s.replace(/(\d+)\.(\d+)/g, (_m, intPart: string, fracPart: string) => {
    return `${intPart} point ${readDigits(fracPart)}`;
  });

  // Operators
  s = s.replace(/=/g, ' equals ');
  s = s.replace(/</g, ' is less than ');
  s = s.replace(/>/g, ' is greater than ');
  s = s.replace(/\+/g, ' plus ');
  s = s.replace(/(^|[\s(])-(?=\s*[\da-zA-Z])/g, '$1 negative ');
  s = s.replace(/−|-/g, ' minus ');
  s = s.replace(/✓/g, ' correct ');
  s = s.replace(/✗/g, ' incorrect ');
  s = s.replace(/•/g, '. ');
  s = s.replace(/\|/g, ' ');

  // Speak single-digit denominators naturally ("over four")
  s = s.replace(/\bover\s+(\d)\b/g, (_m, d: string) => `over ${DIGIT_WORDS[d] ?? d}`);

  // Strip remaining unknown latex commands silently (never say "backslash")
  s = s.replace(/\\[a-zA-Z]+/g, ' ');
  s = s.replace(/[{}]/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

// Convert mixed RichText string (text + $...$ + $$...$$) to spoken English
export function richTextToSpeech(text: string): string {
  // Replace tables rows cleanly
  const lines = text.split('\n').map((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      return trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim())
        .filter((c) => !/^-+$/.test(c))
        .join(', ');
    }
    return line;
  });
  const joined = lines.join('. ');
  return joined
    .replace(/\$\$([\s\S]*?)\$\$/g, (_m, tex: string) => ` ${latexToSpeech(tex)} `)
    .replace(/(?<!\\)\$([^$]+?)\$/g, (_m, tex: string) => ` ${latexToSpeech(tex)} `)
    .replace(/\\\$/g, 'dollars')
    .replace(/⇒/g, ', implies ')
    .replace(/–|—/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 12 concise unit checks executed once in console during development
export function runLatexToSpeechTests(): void {
  const cases: Array<[string, string]> = [
    [String.raw`\Delta = b^2 - 4ac`, 'delta'],
    [String.raw`\Delta' = b'^2 - ac`, 'delta prime'],
    [String.raw`(-\infty; x_1) \cup (x_2; +\infty)`, 'union'],
    [String.raw`\sqrt{x^2 + 16}`, 'the square root of'],
    [String.raw`\dfrac{\sqrt{x^2 + 16}}{4}`, 'over four'],
    [String.raw`\frac{1}{2}`, 'one half'],
    [String.raw`x^2 - 3x = 0`, 'x squared'],
    [String.raw`AB \perp CD`, 'is perpendicular to'],
    [String.raw`HD^2 = DA^2 - AH^2`, 'H D squared'],
    [String.raw`x = 57.9`, '57 point nine'],
    [String.raw`f(x) \ge 0`, 'f of x'],
    [String.raw`x \in \mathbb{R} \setminus \{0\}`, 'the set of real numbers'],
  ];
  let passed = 0;
  for (const [input, expectedSub] of cases) {
    const out = latexToSpeech(input);
    const ok = out.toLowerCase().includes(expectedSub.toLowerCase());
    if (ok) passed++;
    else console.warn('[latexToSpeech test fail]', { input, expectedSub, out });
  }
  console.info(`[latexToSpeech] ${passed}/${cases.length} self-tests passed`);
}
