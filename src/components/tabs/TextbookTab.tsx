import React, { useMemo, useState } from 'react';
import { Lightbulb, BookOpen, MessageSquare, Check, LineChart } from 'lucide-react';
import { SGK_ITEMS, UI_STRINGS, type SgkItem, type Level } from '../../data/lessonData';
import { RichText } from '../RichText';
import { FunctionPlot } from '../FunctionPlot';
import { ListenButton } from '../SpeechButtons';
import { findIntersections, fmtNumPlain } from '../../lib/mathExpr';

interface TextbookTabProps {
  lang: 'vi' | 'en';
  speechRate: number;
  understoodIds: string[];
  onToggleUnderstood: (id: string) => void;
  onAskTutor: (item: SgkItem) => void;
}

const KIND_LABELS: Record<SgkItem['kind'], { vi: string; en: string }> = {
  hd: { vi: 'Hoạt động', en: 'Activity' },
  vd: { vi: 'Ví dụ', en: 'Example' },
  lt: { vi: 'Luyện tập', en: 'Practice' },
  vdung: { vi: 'Vận dụng', en: 'Application' },
  bt: { vi: 'Bài tập', en: 'Exercise' },
};

const PAGES = [25, 26, 27];

export function TextbookTab({
  lang,
  speechRate,
  understoodIds,
  onToggleUnderstood,
  onAskTutor,
}: TextbookTabProps) {
  const [pageFilter, setPageFilter] = useState<number | 'all'>('all');
  const [kindFilter, setKindFilter] = useState<SgkItem['kind'] | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<Level | 'all'>('all');

  const [hintSteps, setHintSteps] = useState<Record<string, number>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [openPlots, setOpenPlots] = useState<Record<string, boolean>>({});
  const [activePara, setActivePara] = useState<Record<string, number>>({});

  const showTeacherNote = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('teacher') === '1';
  }, []);

  const filtered = useMemo(() => {
    return SGK_ITEMS.filter((item) => {
      if (pageFilter !== 'all' && item.page !== pageFilter) return false;
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      return true;
    }).sort((a, b) => a.page - b.page);
  }, [pageFilter, kindFilter, levelFilter]);

  const groupedByPage = useMemo(() => {
    const map = new Map<number, SgkItem[]>();
    for (const item of filtered) {
      const list = map.get(item.page) ?? [];
      list.push(item);
      map.set(item.page, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  const progressPct = Math.round((understoodIds.length / SGK_ITEMS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Progress & Filters */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            {lang === 'vi' ? 'Tiến độ hiểu bài' : 'Lesson progress'}
          </div>
          <div className="text-sm font-semibold tabular-nums text-sky-700 dark:text-sky-300">
            {understoodIds.length}/{SGK_ITEMS.length} ({progressPct}%)
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-sky-600 dark:bg-sky-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Filter Bars */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1 shrink-0">
              {UI_STRINGS.page[lang]}:
            </span>
            <button
              type="button"
              onClick={() => setPageFilter('all')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                pageFilter === 'all'
                  ? 'bg-sky-700 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {lang === 'vi' ? 'Tất cả' : 'All'}
            </button>
            {PAGES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPageFilter(p)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer tabular-nums ${
                  pageFilter === p
                    ? 'bg-sky-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setKindFilter('all')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                kindFilter === 'all'
                  ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {lang === 'vi' ? 'Mọi loại' : 'All types'}
            </button>
            {(['hd', 'vd', 'lt', 'vdung', 'bt'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                  kindFilter === k
                    ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {KIND_LABELS[k][lang]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(['all', 'basic', 'standard', 'advanced'] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevelFilter(lv)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                  levelFilter === lv
                    ? 'bg-sky-100 dark:bg-sky-900/60 text-sky-900 dark:text-sky-200 border border-sky-300 dark:border-sky-700'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-transparent'
                }`}
              >
                {lv === 'all'
                  ? lang === 'vi'
                    ? 'Mọi mức'
                    : 'All levels'
                  : UI_STRINGS[`level_${lv}`][lang]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grouped Items by Page 25 -> 27 */}
      {groupedByPage.map(([page, items]) => (
        <section key={page} className="space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {UI_STRINGS.page[lang]} {page}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {items.length} {lang === 'vi' ? 'mục' : 'items'}
            </span>
          </div>

          <div className="space-y-4">
            {items.map((item) => {
              const hintLines = item.hint[lang].split('\n').filter((l) => l.trim().length > 0);
              const revealedHints = hintSteps[item.id] ?? 0;
              const solOpen = !!openSolutions[item.id];
              const solLines = item.solution[lang].split('\n').filter((l) => l.trim().length > 0);
              const plotOpen = !!openPlots[item.id];
              const understood = understoodIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
                >
                  {/* Unboxed metadata line */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>{UI_STRINGS.page[lang]} {item.page}</span>
                        <span aria-hidden="true">·</span>
                        <span>{KIND_LABELS[item.kind][lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {UI_STRINGS[`level_${item.level}`][lang]}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                        {item.name[lang]}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleUnderstood(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer transition-colors min-h-[38px] ${
                        understood
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-300'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <Check className={`w-3.5 h-3.5 ${understood ? 'opacity-100' : 'opacity-40'}`} />
                      <span>
                        {lang === 'vi' ? 'Tôi đã hiểu bài này' : 'I understood this'}
                      </span>
                    </button>
                  </div>

                  {/* Problem text */}
                  <div className="text-slate-800 dark:text-slate-100">
                    <RichText text={item.problem[lang]} />
                  </div>

                  {lang === 'en' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <ListenButton
                        text={item.problem.en}
                        label={UI_STRINGS.listenProblem.en}
                        stopLabel={UI_STRINGS.stop.en}
                        rate={speechRate}
                      />
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={revealedHints >= hintLines.length}
                      onClick={() =>
                        setHintSteps((p) => ({
                          ...p,
                          [item.id]: Math.min(hintLines.length, (p[item.id] ?? 0) + 1),
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200 hover:bg-amber-100 disabled:opacity-45 cursor-pointer min-h-[40px]"
                    >
                      <Lightbulb className="w-4 h-4" />
                      <span>
                        {revealedHints === 0
                          ? UI_STRINGS.hint[lang]
                          : revealedHints < hintLines.length
                            ? UI_STRINGS.nextHint[lang]
                            : lang === 'vi'
                              ? 'Đã hết gợi ý'
                              : 'All hints shown'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOpenSolutions((p) => ({ ...p, [item.id]: !p[item.id] }))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 cursor-pointer min-h-[40px]"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>
                        {solOpen
                          ? lang === 'vi'
                            ? 'Ẩn lời giải'
                            : 'Hide solution'
                          : UI_STRINGS.solution[lang]}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAskTutor(item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer min-h-[40px]"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>
                        {lang === 'vi' ? 'Hỏi gia sư về bài này' : 'Ask AI tutor'}
                      </span>
                    </button>
                  </div>

                  {/* Progressive Hints */}
                  {revealedHints > 0 && (
                    <div className="p-4 rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/70 space-y-2 text-sm">
                      <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                        {UI_STRINGS.hint[lang]} ({revealedHints}/{hintLines.length})
                      </div>
                      {hintLines.slice(0, revealedHints).map((hl, idx) => (
                        <div key={idx} className="text-amber-950 dark:text-amber-100">
                          <RichText text={hl} />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Full Solution */}
                  {solOpen && (
                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {UI_STRINGS.solution[lang]}
                        </div>
                        {lang === 'en' && (
                          <ListenButton
                            text={item.solution.en}
                            label={UI_STRINGS.listenSolution.en}
                            stopLabel={UI_STRINGS.stop.en}
                            rate={speechRate}
                            segmented
                            onSegmentChange={(idx) =>
                              setActivePara((p) => ({ ...p, [item.id]: idx }))
                            }
                          />
                        )}
                      </div>

                      <ol className="space-y-2 list-decimal list-inside text-sm text-slate-800 dark:text-slate-100">
                        {solLines.map((line, li) => (
                          <li
                            key={li}
                            className={`rounded transition-colors ${
                              activePara[item.id] === li
                                ? 'bg-sky-100/80 dark:bg-sky-900/40 px-2 py-1 -mx-2'
                                : ''
                            }`}
                          >
                            <RichText text={line} className="inline" />
                          </li>
                        ))}
                      </ol>

                      {item.plots && item.plots.length > 0 && (
                        <div className="pt-2 space-y-3">
                          <button
                            type="button"
                            onClick={() => setOpenPlots((p) => ({ ...p, [item.id]: !p[item.id] }))}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-sky-300 dark:border-sky-700 text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 cursor-pointer"
                          >
                            <LineChart className="w-4 h-4" />
                            <span>
                              {plotOpen
                                ? lang === 'vi'
                                  ? 'Ẩn đồ thị'
                                  : 'Hide graph'
                                : lang === 'vi'
                                  ? 'Xem đồ thị'
                                  : 'View graph'}
                            </span>
                          </button>

                          {plotOpen &&
                            item.plots.map((pl, pi) => {
                              const pts =
                                pl.curves.length >= 2
                                  ? findIntersections(
                                      pl.curves[0].expr,
                                      pl.curves[1].expr,
                                      pl.xRange[0],
                                      pl.xRange[1]
                                    )
                                  : [];
                              return (
                                <div key={pi} className="space-y-2">
                                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    <RichText text={pl.title[lang]} />
                                  </div>
                                  <FunctionPlot
                                    xRange={pl.xRange}
                                    yRange={pl.yRange}
                                    lang={lang}
                                    curves={pl.curves.map((c, ci) => ({
                                      ...c,
                                      color: ci === 0 ? '#0284c7' : '#ea580c',
                                      label: ci === 0 ? (lang === 'vi' ? 'Vế trái' : 'LHS') : lang === 'vi' ? 'Vế phải' : 'RHS',
                                    }))}
                                    markers={pts.map((pt) => ({
                                      x: pt.x,
                                      y: pt.y,
                                      color: '#047857',
                                      label: `(${fmtNumPlain(pt.x, lang, 2)}; ${fmtNumPlain(pt.y, lang, 2)})`,
                                      labelPosition: 'top',
                                    }))}
                                  />
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Teacher-only note (?teacher=1) */}
                  {showTeacherNote && item.teacherNote && (
                    <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 border border-dashed border-slate-400 dark:border-slate-600">
                      <strong>[Teacher note]</strong> {item.teacherNote}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
