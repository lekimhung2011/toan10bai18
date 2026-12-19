import React, { useMemo, useState, useEffect } from 'react';
import { X, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { GLOSSARY, FORMULA_READING, UI_STRINGS, type GlossaryEntry } from '../data/lessonData';
import { stripVietnameseTones } from '../lib/textUtils';
import { MathFormula } from './RichText';
import { ListenButton, ReadCheckButton } from './SpeechButtons';

const QUICK_PHRASES = [
  { en: 'Square both sides.', vi: 'Bình phương hai vế.' },
  { en: 'Solve the quadratic equation.', vi: 'Giải phương trình bậc hai.' },
  { en: 'Check the solutions in the original equation.', vi: 'Thử lại các nghiệm trong phương trình gốc.' },
  { en: 'Reject the extraneous solution.', vi: 'Loại nghiệm ngoại lai.' },
  { en: 'The equation has no solution.', vi: 'Phương trình vô nghiệm.' },
  { en: 'Hence, the unique solution is x equals three.', vi: 'Vậy nghiệm duy nhất là x = 3.' },
];

const CATEGORIES: Array<{ id: 'all' | GlossaryEntry['cat']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'core', label: 'Core' },
  { id: 'solve', label: 'Solving' },
  { id: 'check', label: 'Checking' },
  { id: 'model', label: 'Modeling' },
  { id: 'geo', label: 'Geometry' },
];

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
  speechRate: number;
}

export function GlossaryDrawer({ open, onClose, speechRate }: GlossaryDrawerProps) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'all' | GlossaryEntry['cat']>('all');
  const [openExamples, setOpenExamples] = useState<Record<string, boolean>>({});
  const [ipaLoaded, setIpaLoaded] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts
        .load('16px "Noto Sans"', 'ˈfʌŋkʃən')
        .then(() => {
          const ok = document.fonts.check('16px "Noto Sans"', 'ˈfʌŋkʃən');
          setIpaLoaded(ok);
        })
        .catch(() => {
          setIpaLoaded(false);
        });
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = stripVietnameseTones(query);
    return GLOSSARY.filter((item) => {
      if (cat !== 'all' && item.cat !== cat) return false;
      if (!q) return true;
      return (
        stripVietnameseTones(item.term).includes(q) ||
        stripVietnameseTones(item.vi).includes(q) ||
        stripVietnameseTones(item.viRead).includes(q)
      );
    });
  }, [query, cat]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Glossary"
        className="relative z-10 w-full max-w-2xl bg-slate-50 dark:bg-slate-950 h-full overflow-y-auto shadow-xl border-l border-slate-200 dark:border-slate-700 flex flex-col"
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {UI_STRINGS.glossary.en}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {filtered.length} terms · Vertical card list
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close glossary"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English or Vietnamese..."
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  cat === c.id
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {!ipaLoaded && (
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Không tải được font phiên âm — showing Vietnamese pronunciation guide.
            </p>
          )}
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          {/* Vocabulary Cards (Strictly vertical stacked, NO table, NO horizontal scroll) */}
          <div className="space-y-3">
            {filtered.map((entry) => {
              const exOpen = !!openExamples[entry.term];
              return (
                <article
                  key={entry.term}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
                >
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_term.en}
                    </div>
                    <div className="text-xl font-bold text-slate-900 dark:text-slate-50" lang="en">
                      {entry.term}
                    </div>
                  </div>

                  {ipaLoaded && (
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {UI_STRINGS.g_ipa.en}
                      </div>
                      <div className="ipa text-sky-800 dark:text-sky-300" lang="en">
                        {entry.ipa}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_read.en}
                    </div>
                    <div className="italic text-sm text-slate-600 dark:text-slate-300" lang="vi">
                      {entry.viRead}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_vi.en}
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100" lang="vi">
                      {entry.vi}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                        {UI_STRINGS.g_listen.en}
                      </div>
                      <ListenButton
                        text={entry.term}
                        label={UI_STRINGS.listen.en}
                        stopLabel={UI_STRINGS.stop.en}
                        rate={speechRate}
                        size="lg"
                        className="w-full"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                        {UI_STRINGS.g_check.en}
                      </div>
                      <ReadCheckButton
                        expected={entry.term}
                        label={UI_STRINGS.readToCheck.en}
                        unsupportedMessage={UI_STRINGS.speechUnsupported.en}
                        size="lg"
                      />
                    </div>
                  </div>

                  <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenExamples((p) => ({ ...p, [entry.term]: !p[entry.term] }))
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-300 hover:underline py-1 cursor-pointer"
                    >
                      {exOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      {UI_STRINGS.g_example.en}
                    </button>
                    {exOpen && (
                      <div className="mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 space-y-2">
                        <p className="text-sm text-slate-900 dark:text-slate-100" lang="en">
                          {entry.example}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400" lang="vi">
                          {entry.exampleVi}
                        </p>
                        <ListenButton
                          text={entry.example}
                          label="Listen example"
                          stopLabel="Stop"
                          rate={speechRate}
                        />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}

            {filtered.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
                No matching terms found.
              </p>
            )}
          </div>

          {/* Reading formulas aloud (vertical cards) */}
          <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Reading formulas aloud
            </h3>
            {FORMULA_READING.map((fr, idx) => (
              <div
                key={idx}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5"
              >
                <div className="overflow-x-auto py-1">
                  <MathFormula tex={fr.tex} display={false} />
                </div>
                <p className="text-sm font-medium text-sky-900 dark:text-sky-200" lang="en">
                  “{fr.say}”
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400" lang="vi">
                  {fr.vi}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <ListenButton
                    text={fr.say}
                    label={UI_STRINGS.listen.en}
                    stopLabel={UI_STRINGS.stop.en}
                    rate={speechRate}
                    size="lg"
                    className="w-full"
                  />
                  <ReadCheckButton
                    expected={fr.say}
                    label={UI_STRINGS.readToCheck.en}
                    unsupportedMessage={UI_STRINGS.speechUnsupported.en}
                    size="lg"
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Quick phrases (vertical cards) */}
          <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Quick phrases
            </h3>
            {QUICK_PHRASES.map((qp, idx) => (
              <div
                key={idx}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
              >
                <p className="text-base font-semibold text-slate-900 dark:text-slate-100" lang="en">
                  {qp.en}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400" lang="vi">
                  {qp.vi}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <ListenButton
                    text={qp.en}
                    label={UI_STRINGS.listen.en}
                    stopLabel={UI_STRINGS.stop.en}
                    rate={speechRate}
                    size="lg"
                    className="w-full"
                  />
                  <ReadCheckButton
                    expected={qp.en}
                    label={UI_STRINGS.readToCheck.en}
                    unsupportedMessage={UI_STRINGS.speechUnsupported.en}
                    size="lg"
                  />
                </div>
              </div>
            ))}
          </section>
        </div>
      </aside>
    </div>
  );
}
