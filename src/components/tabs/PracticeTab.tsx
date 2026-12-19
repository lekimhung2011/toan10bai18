import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Shuffle } from 'lucide-react';
import { QUIZ, UI_STRINGS, type Lv } from '../../data/lessonData';
import { RichText } from '../RichText';
import { ListenButton } from '../SpeechButtons';
import { checkShortAnswer } from '../../lib/textUtils';
import { fmtNumPlain } from '../../lib/mathExpr';

interface PracticeTabProps {
  lang: 'vi' | 'en';
  speechRate: number;
}

const LETTERS = ['A', 'B', 'C', 'D'];

function scoreTrueFalse(correctCount: number): number {
  if (correctCount === 4) return 1;
  if (correctCount === 3) return 0.5;
  if (correctCount === 2) return 0.25;
  if (correctCount === 1) return 0.1;
  return 0;
}

function lvLabel(lv: Lv, lang: 'vi' | 'en'): string {
  return UI_STRINGS[`lv_${lv}`]?.[lang] ?? lv;
}

function shuffleOrder(len: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function PracticeTab({ lang, speechRate }: PracticeTabProps) {
  // Part I: MCQ
  const [instantMode, setInstantMode] = useState(false);
  const [mcqOrderMap, setMcqOrderMap] = useState<Record<string, number[]>>(() =>
    Object.fromEntries(QUIZ.multipleChoice.map((q) => [q.id, [0, 1, 2, 3]]))
  );
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [mcqSubmitted, setMcqSubmitted] = useState(false);

  // Part II: True/False
  const [tfAnswers, setTfAnswers] = useState<Record<string, Record<number, boolean>>>({});
  const [tfSubmitted, setTfSubmitted] = useState(false);

  // Part III: Short answer
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  // Compute scores
  const part1Score = useMemo(() => {
    let pts = 0;
    for (const q of QUIZ.multipleChoice) {
      if (mcqAnswers[q.id] === q.correctIndex) pts += 0.25;
    }
    return pts;
  }, [mcqAnswers]);
  const part1Max = QUIZ.multipleChoice.length * 0.25; // 1.5

  const part2Scores = useMemo(() => {
    return QUIZ.trueFalse.map((block) => {
      let correctCount = 0;
      block.statements.forEach((st, idx) => {
        if (tfAnswers[block.id]?.[idx] === st.isTrue) correctCount++;
      });
      return { id: block.id, correctCount, score: scoreTrueFalse(correctCount) };
    });
  }, [tfAnswers]);
  const part2Score = part2Scores.reduce((sum, x) => sum + x.score, 0);
  const part2Max = QUIZ.trueFalse.length * 1; // 2.0

  const part3Results = useMemo(() => {
    return QUIZ.shortAnswer.map((q) => {
      const val = saInputs[q.id] ?? '';
      const ok = checkShortAnswer(val, q.answer, q.acceptedAnswers);
      return { id: q.id, ok, score: ok ? 0.5 : 0 };
    });
  }, [saInputs]);
  const part3Score = part3Results.reduce((sum, x) => sum + x.score, 0);
  const part3Max = QUIZ.shortAnswer.length * 0.5; // 2.0

  const rawTotal = part1Score + part2Score + part3Score;
  const maxTotal = part1Max + part2Max + part3Max; // 5.5
  const score10 = maxTotal > 0 ? (rawTotal / maxTotal) * 10 : 0;

  const handleShuffleMcq = () => {
    const next: Record<string, number[]> = {};
    for (const q of QUIZ.multipleChoice) {
      next[q.id] = shuffleOrder(q.options.length);
    }
    setMcqOrderMap(next);
    setMcqAnswers({});
    setMcqSubmitted(false);
  };

  const resetAll = () => {
    setMcqAnswers({});
    setMcqSubmitted(false);
    setTfAnswers({});
    setTfSubmitted(false);
    setSaInputs({});
    setSaChecked({});
  };

  return (
    <div className="space-y-8">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
          {lang === 'vi' ? 'Tổng điểm tạm tính:' : 'Current score:'}{' '}
          <strong className="text-sky-800 dark:text-sky-300 text-base">
            {fmtNumPlain(score10, lang, 2)} / 10
          </strong>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Làm lại toàn bộ' : 'Reset all'}
        </button>
      </div>

      {/* PART I: Multiple Choice */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {UI_STRINGS.part1[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? '6 câu · 0,25 điểm mỗi câu'
                : '6 questions · 0.25 points each'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={instantMode}
                onChange={(e) => setInstantMode(e.target.checked)}
                className="accent-sky-700 w-4 h-4"
              />
              {lang === 'vi' ? 'Báo ngay khi chọn' : 'Instant feedback'}
            </label>
            <button
              type="button"
              onClick={handleShuffleMcq}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Xáo phương án' : 'Shuffle options'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {QUIZ.multipleChoice.map((q, qi) => {
            const order = mcqOrderMap[q.id] ?? [0, 1, 2, 3];
            const picked = mcqAnswers[q.id];
            const revealed = mcqSubmitted || (instantMode && picked !== undefined);
            return (
              <article
                key={q.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${qi + 1}` : `Question ${qi + 1}`} · {lvLabel(q.lv, lang)}
                  </div>
                  {lang === 'en' && (
                    <ListenButton
                      text={q.question.en}
                      label={UI_STRINGS.listenProblem.en}
                      stopLabel={UI_STRINGS.stop.en}
                      rate={speechRate}
                    />
                  )}
                </div>

                <RichText text={q.question[lang]} className="font-medium text-slate-900 dark:text-slate-50" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {order.map((origIdx, dispIdx) => {
                    const isSelected = picked === origIdx;
                    const isCorrectOpt = origIdx === q.correctIndex;
                    let cls =
                      'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100';
                    if (revealed) {
                      if (isCorrectOpt) {
                        cls =
                          'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600 text-emerald-950 dark:text-emerald-100';
                      } else if (isSelected && !isCorrectOpt) {
                        cls =
                          'bg-red-50 dark:bg-red-950/40 border-red-400 dark:border-red-600 text-red-950 dark:text-red-100';
                      }
                    } else if (isSelected) {
                      cls =
                        'bg-sky-50 dark:bg-sky-950/45 border-sky-500 text-sky-950 dark:text-sky-100';
                    }

                    return (
                      <button
                        key={origIdx}
                        type="button"
                        disabled={mcqSubmitted}
                        onClick={() => setMcqAnswers((p) => ({ ...p, [q.id]: origIdx }))}
                        className={`flex items-start gap-2.5 text-left p-3 rounded-lg border transition-colors cursor-pointer min-h-[46px] ${cls}`}
                      >
                        <span className="font-bold text-sm shrink-0 mt-0.5">{LETTERS[dispIdx]}.</span>
                        <span className="flex-1 text-sm">
                          <RichText text={q.options[origIdx][lang]} />
                        </span>
                        {revealed && isCorrectOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        {revealed && isSelected && !isCorrectOpt && (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {revealed && (
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-semibold text-xs ${
                          picked === q.correctIndex
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {picked === q.correctIndex
                          ? `✓ ${UI_STRINGS.correct[lang]}`
                          : `✗ ${UI_STRINGS.wrong[lang]}`}
                      </span>
                      {lang === 'en' && (
                        <ListenButton
                          text={q.explanation.en}
                          label="Listen explanation"
                          stopLabel="Stop"
                          rate={speechRate}
                        />
                      )}
                    </div>
                    <RichText text={q.explanation[lang]} className="text-slate-700 dark:text-slate-200" />
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!mcqSubmitted ? (
            <button
              type="button"
              onClick={() => setMcqSubmitted(true)}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-700 text-white hover:bg-sky-800 cursor-pointer"
            >
              {UI_STRINGS.submit[lang]} ({lang === 'vi' ? 'Phần I' : 'Part I'})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMcqAnswers({});
                setMcqSubmitted(false);
              }}
              className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
            >
              {UI_STRINGS.retry[lang]}
            </button>
          )}
          {mcqSubmitted && (
            <span className="text-sm font-semibold tabular-nums text-sky-800 dark:text-sky-300">
              {fmtNumPlain(part1Score, lang, 2)} / {fmtNumPlain(part1Max, lang, 2)} {lang === 'vi' ? 'điểm' : 'pts'}
            </span>
          )}
        </div>
      </section>

      {/* PART II: True / False */}
      <section className="space-y-4">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {UI_STRINGS.part2[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Mỗi câu lớn: 1 ý đúng = 0,1 · 2 ý = 0,25 · 3 ý = 0,5 · 4 ý = 1,0 điểm'
              : 'Each block: 1 correct = 0.1 · 2 = 0.25 · 3 = 0.5 · 4 = 1.0 pt'}
          </p>
        </div>

        <div className="space-y-4">
          {QUIZ.trueFalse.map((block, bi) => {
            const bRes = part2Scores[bi];
            return (
              <article
                key={block.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${bi + 1}` : `Block ${bi + 1}`} · {lvLabel(block.lv, lang)}
                  </div>
                  {lang === 'en' && (
                    <ListenButton
                      text={block.stem.en}
                      label={UI_STRINGS.listenProblem.en}
                      stopLabel={UI_STRINGS.stop.en}
                      rate={speechRate}
                    />
                  )}
                </div>

                <RichText text={block.stem[lang]} className="font-medium text-slate-900 dark:text-slate-50" />

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {block.statements.map((st, si) => {
                    const pick = tfAnswers[block.id]?.[si];
                    const isRight = tfSubmitted && pick === st.isTrue;
                    const isWrong = tfSubmitted && pick !== st.isTrue;
                    return (
                      <div key={si} className="py-3 space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-sm text-slate-800 dark:text-slate-100 flex-1">
                            <span className="font-semibold mr-1.5">{String.fromCharCode(97 + si)})</span>
                            <RichText text={st.text[lang]} className="inline" />
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={tfSubmitted}
                              onClick={() =>
                                setTfAnswers((p) => ({
                                  ...p,
                                  [block.id]: { ...(p[block.id] ?? {}), [si]: true },
                                }))
                              }
                              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border min-h-[40px] cursor-pointer ${
                                pick === true
                                  ? 'bg-sky-700 text-white border-sky-700'
                                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {UI_STRINGS.true_[lang]}
                            </button>
                            <button
                              type="button"
                              disabled={tfSubmitted}
                              onClick={() =>
                                setTfAnswers((p) => ({
                                  ...p,
                                  [block.id]: { ...(p[block.id] ?? {}), [si]: false },
                                }))
                              }
                              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border min-h-[40px] cursor-pointer ${
                                pick === false
                                  ? 'bg-sky-700 text-white border-sky-700'
                                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {UI_STRINGS.false_[lang]}
                            </button>
                          </div>
                        </div>

                        {tfSubmitted && (
                          <div
                            className={`text-xs p-2.5 rounded-lg border ${
                              isRight
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                                : 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
                            }`}
                          >
                            <div className="font-semibold mb-0.5 inline-flex items-center gap-1">
                              {isRight ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                              <span>
                                {isWrong ? (lang === 'vi' ? 'Chưa đúng' : 'Incorrect') : lang === 'vi' ? 'Đúng' : 'Correct'} ·{' '}
                                {lang === 'vi' ? 'Đáp án:' : 'Answer:'}{' '}
                                {st.isTrue ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]}
                              </span>
                            </div>
                            <RichText text={st.explanation[lang]} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {tfSubmitted && (
                  <div className="text-sm font-semibold tabular-nums text-sky-800 dark:text-sky-300 pt-1">
                    {lang === 'vi'
                      ? `Bạn đúng ${bRes.correctCount}/4 ý → ${fmtNumPlain(bRes.score, lang, 2)} điểm`
                      : `You got ${bRes.correctCount}/4 correct → ${fmtNumPlain(bRes.score, lang, 2)} pts`}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!tfSubmitted ? (
            <button
              type="button"
              onClick={() => setTfSubmitted(true)}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-700 text-white hover:bg-sky-800 cursor-pointer"
            >
              {UI_STRINGS.submit[lang]} ({lang === 'vi' ? 'Phần II' : 'Part II'})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTfAnswers({});
                setTfSubmitted(false);
              }}
              className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
            >
              {UI_STRINGS.retry[lang]}
            </button>
          )}
        </div>
      </section>

      {/* PART III: Short Answer */}
      <section className="space-y-4">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            {UI_STRINGS.part3[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? '4 câu · 0,5 điểm mỗi câu · Chấp nhận số nguyên, thập phân (dấu , hoặc .) và phân số a/b'
              : '4 questions · 0.5 pts each · Accepts integers, decimals, and fractions a/b'}
          </p>
        </div>

        <div className="space-y-4">
          {QUIZ.shortAnswer.map((q, qi) => {
            const checked = !!saChecked[q.id];
            const res = part3Results[qi];
            return (
              <article
                key={q.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'vi' ? `Câu ${qi + 1}` : `Question ${qi + 1}`} · {lvLabel(q.lv, lang)}
                  </div>
                  {lang === 'en' && (
                    <ListenButton
                      text={q.question.en}
                      label={UI_STRINGS.listenProblem.en}
                      stopLabel={UI_STRINGS.stop.en}
                      rate={speechRate}
                    />
                  )}
                </div>

                <RichText text={q.question[lang]} className="font-medium text-slate-900 dark:text-slate-50" />

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    value={saInputs[q.id] ?? ''}
                    onChange={(e) => {
                      setSaInputs((p) => ({ ...p, [q.id]: e.target.value }));
                      if (saChecked[q.id]) setSaChecked((p) => ({ ...p, [q.id]: false }));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setSaChecked((p) => ({ ...p, [q.id]: true }));
                    }}
                    placeholder={UI_STRINGS.yourAnswer[lang]}
                    className="w-44 px-3 py-2.5 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setSaChecked((p) => ({ ...p, [q.id]: true }))}
                    className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-700 text-white hover:bg-sky-800 cursor-pointer min-h-[42px]"
                  >
                    {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                  </button>
                  {checked && (
                    <button
                      type="button"
                      onClick={() => {
                        setSaInputs((p) => ({ ...p, [q.id]: '' }));
                        setSaChecked((p) => ({ ...p, [q.id]: false }));
                      }}
                      className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-600 cursor-pointer"
                    >
                      {UI_STRINGS.retry[lang]}
                    </button>
                  )}
                </div>

                {checked && (
                  <div
                    className={`p-4 rounded-lg border text-sm space-y-2 ${
                      res.ok
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          res.ok ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'
                        }`}
                      >
                        {res.ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {res.ok ? UI_STRINGS.correct[lang] : `${UI_STRINGS.wrong[lang]} (${lang === 'vi' ? 'Đáp án' : 'Answer'}: ${q.answer})`}
                      </span>
                      {lang === 'en' && (
                        <ListenButton
                          text={q.explanation.en}
                          label="Listen explanation"
                          stopLabel="Stop"
                          rate={speechRate}
                        />
                      )}
                    </div>
                    <RichText text={q.explanation[lang]} className="text-slate-800 dark:text-slate-200" />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Final Score Summary */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          {lang === 'vi' ? 'Tổng kết điểm' : 'Score summary'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm tabular-nums">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Phần I' : 'Part I'}</div>
            <div className="text-lg font-bold">{fmtNumPlain(part1Score, lang, 2)} / {fmtNumPlain(part1Max, lang, 2)}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Phần II' : 'Part II'}</div>
            <div className="text-lg font-bold">{fmtNumPlain(part2Score, lang, 2)} / {fmtNumPlain(part2Max, lang, 2)}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
            <div className="text-xs text-slate-500 dark:text-slate-400">{lang === 'vi' ? 'Phần III' : 'Part III'}</div>
            <div className="text-lg font-bold">{fmtNumPlain(part3Score, lang, 2)} / {fmtNumPlain(part3Max, lang, 2)}</div>
          </div>
          <div className="p-3 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800">
            <div className="text-xs text-sky-800 dark:text-sky-300">{lang === 'vi' ? 'Quy về thang 10' : 'Out of 10'}</div>
            <div className="text-xl font-bold text-sky-900 dark:text-sky-100">{fmtNumPlain(score10, lang, 2)}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {lang === 'vi' ? 'Làm lại toàn bộ' : 'Try all again'}
        </button>
      </section>
    </div>
  );
}
