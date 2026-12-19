import React, { useState } from 'react';
import { X, Copy, Check, Printer, Volume2 } from 'lucide-react';
import { FORMULA_SHEET, LESSON_META, UI_STRINGS } from '../data/lessonData';
import { MathFormula, RichText } from './RichText';
import { copyToClipboard } from '../lib/textUtils';
import { speakText } from '../lib/speech';

interface FormulaDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: 'vi' | 'en';
}

export function FormulaDrawer({ open, onClose, lang }: FormulaDrawerProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const handleCopy = async (key: string, tex: string) => {
    const ok = await copyToClipboard(tex);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] no-print"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={UI_STRINGS.formulaSheet[lang]}
        className="print-area relative z-10 w-full max-w-lg bg-white dark:bg-slate-900 h-full overflow-y-auto shadow-xl border-l border-slate-200 dark:border-slate-700 flex flex-col"
      >
        <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.formulaSheet[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {LESSON_META.title[lang]}
            </p>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              title={lang === 'vi' ? 'In / Lưu PDF' : 'Print / Save PDF'}
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === 'vi' ? 'In / PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'vi' ? 'Đóng' : 'Close'}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5 flex-1">
          {FORMULA_SHEET.map((group, gi) => (
            <section
              key={gi}
              className="print-break-inside-avoid border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden"
            >
              <h3 className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 text-sm font-semibold text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700/80">
                {group.group[lang]}
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {group.rows.map((row, ri) => {
                  const key = `${gi}-${ri}`;
                  const tex = row.tex[lang];
                  const isLong = tex.length > 44 || tex.includes('\\begin{cases}');
                  return (
                    <div key={ri} className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {row.name[lang]}
                        </span>
                        <div className="flex items-center gap-1 no-print">
                          {lang === 'en' && (
                            <button
                              type="button"
                              onClick={() => speakText(row.name.en)}
                              aria-label={`Read ${row.name.en}`}
                              className="p-1.5 rounded text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/60 cursor-pointer"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(key, tex)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                          >
                            {copiedKey === key ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  {lang === 'vi' ? 'Đã chép' : 'Copied'}
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>{lang === 'vi' ? 'Chép LaTeX' : 'Copy LaTeX'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="text-slate-900 dark:text-slate-50">
                        <MathFormula tex={tex} display={isLong} />
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        <RichText text={row.note[lang]} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
}
