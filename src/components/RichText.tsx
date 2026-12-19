import React from 'react';
import katex from 'katex';

export function normalizeTex(tex: string): string {
  // Automatically convert \lim_{...} to \lim\limits_{...}
  return tex.replace(/\\lim(?!\\limits)\s*_/g, '\\lim\\limits_');
}

interface MathProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({ tex, display = false, className = '' }: MathProps) {
  const normalized = normalizeTex(tex);
  let html = '';
  let hasError = false;
  try {
    html = katex.renderToString(normalized, {
      displayMode: display,
      throwOnError: true,
      strict: false,
      trust: false,
    });
  } catch {
    try {
      html = katex.renderToString(normalized, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      hasError = true;
    }
  }

  if (hasError) {
    return (
      <span className={`text-red-500 dark:text-red-400 font-mono text-sm ${className}`}>
        {display ? `$$${tex}$$` : `$${tex}$`}
      </span>
    );
  }

  if (display) {
    return (
      <div
        className={`overflow-x-auto py-1.5 my-1 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // IMPORTANT: plain inline span — NO overflow, NO inline-block, NO align-middle
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// Parse inline text with $...$ (ignoring escaped \$) and **bold** safely
function renderInline(line: string, keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const placeholder = '\u0000DOLLAR\u0000';
  const safe = line.replace(/\\\$/g, placeholder);

  let i = 0;
  let seg = 0;
  while (i < safe.length) {
    if (safe[i] === '$' && safe[i + 1] === '$') {
      const end = safe.indexOf('$$', i + 2);
      if (end !== -1) {
        const tex = safe.slice(i + 2, end).replaceAll(placeholder, '$');
        out.push(<MathFormula key={`${keyPrefix}-d-${seg++}`} tex={tex} display />);
        i = end + 2;
        continue;
      }
    }
    if (safe[i] === '$') {
      const end = safe.indexOf('$', i + 1);
      if (end !== -1) {
        const tex = safe.slice(i + 1, end).replaceAll(placeholder, '$');
        out.push(<MathFormula key={`${keyPrefix}-m-${seg++}`} tex={tex} display={false} />);
        i = end + 1;
        continue;
      }
    }
    // Plain text until next $
    let next = safe.indexOf('$', i);
    if (next === -1) next = safe.length;
    const raw = safe.slice(i, next).replaceAll(placeholder, '$');
    // Support simple **bold** from AI tutor responses
    const boldParts = raw.split(/\*\*([^*]+)\*\*/g);
    boldParts.forEach((bp, bi) => {
      if (!bp) return;
      if (bi % 2 === 1) {
        out.push(
          <strong key={`${keyPrefix}-b-${seg++}`} className="font-semibold">
            {bp}
          </strong>
        );
      } else {
        out.push(<React.Fragment key={`${keyPrefix}-t-${seg++}`}>{bp}</React.Fragment>);
      }
    });
    i = next;
  }
  return out;
}

function isTableLine(line: string): boolean {
  const t = line.trim();
  return t.startsWith('|') && t.includes('|', 1);
}

function isTableSeparator(line: string): boolean {
  const t = line.trim().replace(/^\||\|$/g, '');
  const cells = t.split('|').map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function parseTableCells(line: string): string[] {
  let t = line.trim();
  if (t.startsWith('|')) t = t.slice(1);
  if (t.endsWith('|')) t = t.slice(0, -1);
  return t.split('|').map((c) => c.trim());
}

interface RichTextProps {
  text: string;
  className?: string;
  activeParagraph?: number;
}

export function RichText({ text, className = '', activeParagraph }: RichTextProps) {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockIdx = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Check markdown pipe table
    if (isTableLine(line)) {
      const tableLines: string[] = [];
      while (i < lines.length && isTableLine(lines[i])) {
        tableLines.push(lines[i]);
        i++;
      }
      const headerCells = parseTableCells(tableLines[0]);
      const dataStart = tableLines[1] && isTableSeparator(tableLines[1]) ? 2 : 1;
      const bodyRows = tableLines.slice(dataStart).map(parseTableCells);

      blocks.push(
        <div
          key={`tbl-${blockIdx++}`}
          className="overflow-x-auto my-3 rounded-lg border border-slate-200 dark:border-slate-700"
        >
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100">
                {headerCells.map((cell, ci) => (
                  <th
                    key={ci}
                    className="px-3 py-2 text-left font-semibold border-b border-slate-200 dark:border-slate-700 whitespace-nowrap"
                  >
                    {renderInline(cell, `th-${blockIdx}-${ci}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr
                  key={ri}
                  className="border-b last:border-b-0 border-slate-200/70 dark:border-slate-800"
                >
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 align-top tabular-nums">
                      {renderInline(cell, `td-${blockIdx}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Check standalone display math block $$...$$
    const trimmed = line.trim();
    if (trimmed === '$$') {
      const mathLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '$$') {
        mathLines.push(lines[i]);
        i++;
      }
      i++; // skip closing $$
      blocks.push(
        <MathFormula key={`blk-${blockIdx++}`} tex={mathLines.join('\n')} display />
      );
      continue;
    }

    if (trimmed === '') {
      i++;
      continue;
    }

    const thisIdx = blockIdx++;
    const isHighlighted = activeParagraph !== undefined && activeParagraph === thisIdx;
    blocks.push(
      <p
        key={`p-${thisIdx}`}
        className={`math-prose my-1.5 rounded transition-colors ${
          isHighlighted ? 'bg-sky-100/80 dark:bg-sky-900/40 px-2 py-1 -mx-2' : ''
        }`}
      >
        {renderInline(line, `p-${thisIdx}`)}
      </p>
    );
    i++;
  }

  return <div className={`math-prose ${className}`}>{blocks}</div>;
}
