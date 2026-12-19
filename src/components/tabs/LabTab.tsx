import React, { useMemo, useState } from 'react';
import { Copy, Check, RefreshCw, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import {
  solveType1,
  solveType2,
  parseNumberInput,
  evalExpr,
  fmtNumPlain,
  fmtNum,
} from '../../lib/mathExpr';
import { copyToClipboard } from '../../lib/textUtils';
import { MathFormula, RichText } from '../RichText';
import { FunctionPlot } from '../FunctionPlot';

interface LabTabProps {
  lang: 'vi' | 'en';
}

interface TrainerProblem {
  type: 'type1' | 'type2';
  coeffs: number[];
  eqTex: string;
  candidates: Array<{ value: number; tex: string; valid: boolean; reasonVi: string; reasonEn: string }>;
}

function makeTrainerProblem(lang: 'vi' | 'en'): TrainerProblem {
  // Hand-crafted pool of clean integer-root radical equations with a mix of real and extraneous roots
  const pool: Array<{ type: 'type1' | 'type2'; coeffs: number[] }> = [
    { type: 'type1', coeffs: [2, -4, -2, 1, -1, -2] }, // x=0 extr, x=3 real
    { type: 'type1', coeffs: [1, -3, 2, -1, -2, 2] }, // x=0 real, x=1/2 real
    { type: 'type1', coeffs: [2, -3, -5, 1, 0, -7] }, // x=1 extr, x=2 extr
    { type: 'type1', coeffs: [1, 2, -3, -2, 0, 5] }, // x=-2 extr, x=4/3 real
    { type: 'type1', coeffs: [-1, 5, -4, -2, 4, 2] }, // x=-3 extr, x=2 real
    { type: 'type2', coeffs: [2, -5, -9, 1, -1] }, // x=-2 extr, x=5 real
    { type: 'type2', coeffs: [26, -63, 38, 5, -6] }, // x=1 extr, x=2 real
    { type: 'type2', coeffs: [2, 1, 3, -1, 1] }, // x=-2 real, x=-1 real
    { type: 'type2', coeffs: [3, -13, 14, 1, -3] }, // x=1 extr, x=5/2 extr
    { type: 'type2', coeffs: [-1, 2, 4, 1, -2] }, // x=0 extr, x=3 real
    { type: 'type2', coeffs: [1, 0, 3, 1, -3] }, // x=1 extr, wait let's check: x^2+3 = x^2-6x+9 => x=1 (RS -2)
    { type: 'type2', coeffs: [2, -6, 1, 1, -1] }, // x=0 extr, x=4 real
  ];
  const pick = pool[Math.floor(Math.random() * pool.length)];
  const res =
    pick.type === 'type1'
      ? solveType1(pick.coeffs[0], pick.coeffs[1], pick.coeffs[2], pick.coeffs[3], pick.coeffs[4], pick.coeffs[5], lang)
      : solveType2(pick.coeffs[0], pick.coeffs[1], pick.coeffs[2], pick.coeffs[3], pick.coeffs[4], lang);

  return {
    type: pick.type,
    coeffs: pick.coeffs,
    eqTex: res.eqTex,
    candidates: res.roots.map((r) => ({
      value: r.value,
      tex: r.tex,
      valid: r.valid,
      reasonVi: r.reasonVi,
      reasonEn: r.reasonEn,
    })),
  };
}

export function LabTab({ lang }: LabTabProps) {
  const [eqType, setEqType] = useState<'type1' | 'type2'>('type2');
  const [c1, setC1] = useState<string[]>(['2', '-4', '-2', '1', '-1', '-2']);
  const [c2, setC2] = useState<string[]>(['2', '-5', '-9', '1', '-1']);
  const [testXInput, setTestXInput] = useState('5');
  const [copied, setCopied] = useState(false);

  // Trainer state
  const [trainer, setTrainer] = useState<TrainerProblem>(() => makeTrainerProblem('vi'));
  const [guesses, setGuesses] = useState<Record<number, boolean | null>>({});
  const [trainerChecked, setTrainerChecked] = useState(false);
  const [streak, setStreak] = useState(0);

  // Time equation builder
  const [th, setTh] = useState('4');
  const [td, setTd] = useState('9.25');
  const [tv1, setTv1] = useState('4');
  const [tv2, setTv2] = useState('5');

  const n1 = c1.map((s) => (Number.isFinite(parseNumberInput(s)) ? parseNumberInput(s) : 0));
  const n2 = c2.map((s) => (Number.isFinite(parseNumberInput(s)) ? parseNumberInput(s) : 0));

  const solved = useMemo(() => {
    if (eqType === 'type1') {
      return solveType1(n1[0], n1[1], n1[2], n1[3], n1[4], n1[5], lang);
    }
    return solveType2(n2[0], n2[1], n2[2], n2[3], n2[4], lang);
  }, [eqType, n1, n2, lang]);

  // Test a single value x
  const testX = parseNumberInput(testXInput);
  const testReport = useMemo(() => {
    if (!Number.isFinite(testX)) return null;
    if (eqType === 'type1') {
      const r1 = n1[0] * testX * testX + n1[1] * testX + n1[2];
      const r2 = n1[3] * testX * testX + n1[4] * testX + n1[5];
      const lhs = r1 >= 0 ? Math.sqrt(r1) : NaN;
      const rhs = r2 >= 0 ? Math.sqrt(r2) : NaN;
      const ok = Number.isFinite(lhs) && Number.isFinite(rhs) && Math.abs(lhs - rhs) < 1e-6;
      return { lhs, rhs, ok, r1, r2 };
    } else {
      const r1 = n2[0] * testX * testX + n2[1] * testX + n2[2];
      const rhs = n2[3] * testX + n2[4];
      const lhs = r1 >= 0 ? Math.sqrt(r1) : NaN;
      const ok = Number.isFinite(lhs) && rhs >= 0 && Math.abs(lhs - rhs) < 1e-6;
      return { lhs, rhs, ok, r1, r2: undefined };
    }
  }, [eqType, n1, n2, testX]);

  // Time equation solver: sqrt(x^2 + h^2)/v1 = (d - x)/v2
  const timeResult = useMemo(() => {
    const h = Math.max(0.01, parseNumberInput(th) || 4);
    const d = Math.max(0.01, parseNumberInput(td) || 9.25);
    const v1 = Math.max(0.01, parseNumberInput(tv1) || 4);
    const v2 = Math.max(0.01, parseNumberInput(tv2) || 5);
    // Multiply by v1*v2: v2 * sqrt(x^2 + h^2) = v1*(d - x)
    // Equivalent to sqrt(v2^2 x^2 + v2^2 h^2) = -v1 x + v1 d
    const res = solveType2(v2 * v2, 0, v2 * v2 * h * h, -v1, v1 * d, lang);
    const realWorld = res.validRoots.filter((r) => r.value > 0 && r.value < d);
    return { h, d, v1, v2, res, realWorld };
  }, [th, td, tv1, tv2, lang]);

  const xRange: [number, number] = useMemo(() => {
    const xs = solved.roots.map((r) => r.value);
    const min = xs.length ? Math.min(-3, ...xs) - 2 : -4;
    const max = xs.length ? Math.max(5, ...xs) + 2 : 6;
    return [Math.floor(min), Math.ceil(max)];
  }, [solved.roots]);

  const yRange: [number, number] = useMemo(() => {
    const ys = solved.roots.map((r) => (eqType === 'type1' ? (r.valid ? Math.sqrt(Math.max(0, r.rad1Val)) : 0) : r.rhsVal));
    const min = eqType === 'type1' ? -1 : Math.floor(Math.min(-3, ...ys) - 2);
    const max = Math.ceil(Math.max(5, ...ys) + 2);
    return [min, max];
  }, [solved.roots, eqType]);

  const handleCopyTex = async () => {
    const ok = await copyToClipboard(solved.eqTex);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleCheckTrainer = () => {
    setTrainerChecked(true);
    const allRight = trainer.candidates.every((c, idx) => guesses[idx] === c.valid);
    if (allRight) setStreak((s) => s + 1);
    else setStreak(0);
  };

  const nextTrainer = () => {
    setTrainer(makeTrainerProblem(lang));
    setGuesses({});
    setTrainerChecked(false);
  };

  return (
    <div className="space-y-8">
      {/* 1. Radical Equation Solver */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {lang === 'vi'
                ? 'Bộ giải phương trình chứa căn'
                : 'Radical equation solver'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? 'Hỗ trợ số nguyên, thập phân và phân số (ví dụ 3/2)'
                : 'Supports integers, decimals, and fractions (e.g. 3/2)'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setEqType('type1')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                eqType === 'type1'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lang === 'vi' ? 'Dạng √ = √' : 'Form √ = √'}
            </button>
            <button
              type="button"
              onClick={() => setEqType('type2')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                eqType === 'type2'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lang === 'vi' ? 'Dạng √ = dx+e' : 'Form √ = dx+e'}
            </button>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {(eqType === 'type1' ? ['a', 'b', 'c', 'd', 'e', 'f'] : ['a', 'b', 'c', 'd', 'e']).map(
            (lbl, idx) => (
              <label key={lbl} className="block">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 block">
                  {lbl}
                </span>
                <input
                  type="text"
                  value={eqType === 'type1' ? c1[idx] : c2[idx]}
                  onChange={(ev) => {
                    if (eqType === 'type1') {
                      const next = [...c1];
                      next[idx] = ev.target.value;
                      setC1(next);
                    } else {
                      const next = [...c2];
                      next[idx] = ev.target.value;
                      setC2(next);
                    }
                  }}
                  className="w-full px-2.5 py-2 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                />
              </label>
            )
          )}
        </div>

        {/* Equation & Copy */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div className="overflow-x-auto flex-1">
            <MathFormula tex={solved.eqTex} display />
          </div>
          <button
            type="button"
            onClick={handleCopyTex}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? (lang === 'vi' ? 'Đã chép' : 'Copied') : lang === 'vi' ? 'Chép công thức' : 'Copy LaTeX'}</span>
          </button>
        </div>

        {/* Two-column layout: Steps + Graph */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-3 text-sm">
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Sau khi bình phương hai vế' : 'After squaring both sides'}
              </div>
              <div className="overflow-x-auto">
                <MathFormula tex={solved.quadTex} />
              </div>
              {solved.degreeCase === 'quadratic' && solved.delta !== undefined && (
                <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  <MathFormula tex={`\\Delta = ${fmtNum(solved.delta, lang, 3)}`} />
                </div>
              )}
              {solved.degreeCase === 'identity' && solved.domainTex && (
                <div className="text-xs text-sky-800 dark:text-sky-300">
                  {lang === 'vi' ? 'Miền xác định: ' : 'Domain: '}
                  <MathFormula tex={solved.domainTex[lang]} />
                </div>
              )}
            </div>

            <div className="space-y-2">
              {solved.roots.map((r, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border text-sm tabular-nums ${
                    r.valid
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                      : 'bg-red-50/70 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      <MathFormula tex={`x_${idx + 1} = ${r.tex}`} />
                      {r.isIrrational && (
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                          (≈ {fmtNumPlain(r.value, lang, 3)})
                        </span>
                      )}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        r.valid ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {r.valid ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      {r.valid ? (lang === 'vi' ? 'Nghiệm thật' : 'Valid') : lang === 'vi' ? 'Ngoại lai' : 'Extraneous'}
                    </span>
                  </div>
                  <p className="text-xs mt-1 text-slate-700 dark:text-slate-300">
                    {lang === 'vi' ? r.reasonVi : r.reasonEn}
                  </p>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 font-semibold text-sky-950 dark:text-sky-100">
              <RichText text={solved.conclusionTex[lang]} />
            </div>

            {/* Test single value x */}
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                  {lang === 'vi' ? 'Thử giá trị x =' : 'Test value x ='}
                </label>
                <input
                  type="text"
                  value={testXInput}
                  onChange={(e) => setTestXInput(e.target.value)}
                  className="w-24 px-2.5 py-1 text-sm tabular-nums rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                />
              </div>
              {testReport && (
                <div className="text-xs space-y-1 tabular-nums text-slate-700 dark:text-slate-300">
                  <div>
                    {lang === 'vi' ? 'Vế trái:' : 'Left side:'}{' '}
                    <strong>{Number.isFinite(testReport.lhs) ? fmtNumPlain(testReport.lhs, lang, 3) : lang === 'vi' ? 'không xác định' : 'undefined'}</strong>
                    {' · '}
                    {lang === 'vi' ? 'Vế phải:' : 'Right side:'}{' '}
                    <strong>{Number.isFinite(testReport.rhs) ? fmtNumPlain(testReport.rhs, lang, 3) : lang === 'vi' ? 'không xác định' : 'undefined'}</strong>
                  </div>
                  <div className={testReport.ok ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-red-700 dark:text-red-400 font-semibold'}>
                    {testReport.ok
                      ? lang === 'vi' ? '✓ Thoả mãn phương trình' : '✓ Satisfies the equation'
                      : lang === 'vi' ? '✗ Không thoả mãn phương trình' : '✗ Does not satisfy'}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <FunctionPlot
              xRange={xRange}
              yRange={yRange}
              lang={lang}
              height={320}
              curves={
                eqType === 'type1'
                  ? [
                      { expr: `sqrt(${n1[0]}*x^2+(${n1[1]})*x+(${n1[2]}))`, from: xRange[0], to: xRange[1], color: '#0284c7', label: lang === 'vi' ? 'Vế trái' : 'LHS' },
                      { expr: `sqrt(${n1[3]}*x^2+(${n1[4]})*x+(${n1[5]}))`, from: xRange[0], to: xRange[1], color: '#ea580c', label: lang === 'vi' ? 'Vế phải' : 'RHS' },
                    ]
                  : [
                      { expr: `sqrt(${n2[0]}*x^2+(${n2[1]})*x+(${n2[2]}))`, from: xRange[0], to: xRange[1], color: '#0284c7', label: '+√...' },
                      { expr: `-sqrt(${n2[0]}*x^2+(${n2[1]})*x+(${n2[2]}))`, from: xRange[0], to: xRange[1], color: '#64748b', dashed: true, strokeWidth: 1.6, label: '−√...' },
                      { expr: `${n2[3]}*x+(${n2[4]})`, from: xRange[0], to: xRange[1], color: '#ea580c', label: 'dx+e' },
                    ]
              }
              markers={solved.roots.map((r) => ({
                x: r.value,
                y: eqType === 'type1' ? (r.valid ? Math.sqrt(Math.max(0, r.rad1Val)) : 0) : r.rhsVal,
                color: r.valid ? '#047857' : '#b91c1c',
                label: `${fmtNumPlain(r.value, lang, 2)}`,
                labelPosition: r.valid ? 'top' : 'bottom',
              }))}
            />
          </div>
        </div>
      </section>

      {/* 2. "Real or Extraneous?" Trainer */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {lang === 'vi' ? 'Thật hay ngoại lai?' : 'Real or extraneous?'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? 'Chọn xem mỗi giá trị sau khi bình phương là nghiệm thật hay ngoại lai.'
                : 'Classify each value found after squaring as valid or extraneous.'}
            </p>
          </div>
          <div className="text-sm font-semibold tabular-nums text-sky-800 dark:text-sky-300">
            {lang === 'vi' ? 'Chuỗi đúng:' : 'Streak:'} {streak}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center overflow-x-auto">
          <MathFormula tex={trainer.eqTex} display />
        </div>

        <div className="space-y-2.5">
          {trainer.candidates.map((cand, idx) => {
            const pick = guesses[idx];
            const isCorrect = trainerChecked && pick === cand.valid;
            const isWrong = trainerChecked && pick !== cand.valid;
            return (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <div className="space-y-1">
                  <div className="text-base font-semibold">
                    <MathFormula tex={`x = ${cand.tex}`} />
                  </div>
                  {trainerChecked && (
                    <div
                      className={`text-xs inline-flex items-center gap-1 font-medium ${
                        isCorrect
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      <span>
                        {lang === 'vi' ? cand.reasonVi : cand.reasonEn}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={trainerChecked}
                    onClick={() => setGuesses((p) => ({ ...p, [idx]: true }))}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer min-h-[40px] ${
                      pick === true
                        ? 'bg-sky-700 text-white border-sky-700'
                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                    } ${trainerChecked && cand.valid ? 'ring-2 ring-emerald-500' : ''} ${isWrong && pick === true ? 'ring-2 ring-red-500' : ''}`}
                  >
                    {lang === 'vi' ? 'Nghiệm thật' : 'Valid'}
                  </button>
                  <button
                    type="button"
                    disabled={trainerChecked}
                    onClick={() => setGuesses((p) => ({ ...p, [idx]: false }))}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer min-h-[40px] ${
                      pick === false
                        ? 'bg-sky-700 text-white border-sky-700'
                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                    } ${trainerChecked && !cand.valid ? 'ring-2 ring-emerald-500' : ''} ${isWrong && pick === false ? 'ring-2 ring-red-500' : ''}`}
                  >
                    {lang === 'vi' ? 'Ngoại lai' : 'Extraneous'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!trainerChecked ? (
            <button
              type="button"
              disabled={trainer.candidates.some((_, i) => guesses[i] === undefined || guesses[i] === null)}
              onClick={handleCheckTrainer}
              className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-700 text-white hover:bg-sky-800 disabled:opacity-40 cursor-pointer"
            >
              {lang === 'vi' ? 'Kiểm tra' : 'Check'}
            </button>
          ) : (
            <button
              type="button"
              onClick={nextTrainer}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-700 text-white hover:bg-sky-800 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              {lang === 'vi' ? 'Bài khác' : 'Next problem'}
            </button>
          )}
        </div>
      </section>

      {/* 3. Time Equation Builder */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              {lang === 'vi' ? 'Lập phương trình thời gian' : 'Time equation builder'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? 'Mô hình “không phải chờ nhau” (mặc định là bài Vận dụng SGK)'
                : '“No waiting” model (defaults match textbook Application)'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setTh('4');
              setTd('9.25');
              setTv1('4');
              setTv2('5');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {lang === 'vi' ? 'Đặt lại' : 'Reset'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'h (km)', val: th, set: setTh },
            { label: 'd (km)', val: td, set: setTd },
            { label: 'v₁ (km/h)', val: tv1, set: setTv1 },
            { label: 'v₂ (km/h)', val: tv2, set: setTv2 },
          ].map((f) => (
            <label key={f.label} className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{f.label}</span>
              <input
                type="text"
                value={f.val}
                onChange={(e) => f.set(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </label>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center overflow-x-auto">
          <MathFormula
            tex={`\\dfrac{\\sqrt{x^2 + ${fmtNum(timeResult.h * timeResult.h, lang, 2)}}}{${fmtNum(timeResult.v1, lang, 2)}} = \\dfrac{${fmtNum(timeResult.d, lang, 2)} - x}{${fmtNum(timeResult.v2, lang, 2)}}`}
            display
          />
        </div>

        <div className="text-sm space-y-1.5 tabular-nums">
          <p>
            <span className="text-slate-600 dark:text-slate-400">
              {lang === 'vi' ? 'Phương trình bậc hai:' : 'Quadratic equation:'}{' '}
            </span>
            <MathFormula tex={timeResult.res.quadTex} />
          </p>
          {timeResult.realWorld.length > 0 ? (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-medium">
              {timeResult.realWorld.map((r, i) => {
                const meetT = evalExpr(`sqrt(x^2+${timeResult.h * timeResult.h})/${timeResult.v1}`, r.value);
                return (
                  <div key={i}>
                    ✓ x ≈ <strong>{fmtNumPlain(r.value, lang, 2)} km</strong> ·{' '}
                    {lang === 'vi' ? 'Thời gian gặp nhau' : 'Meeting time'} ≈{' '}
                    <strong>{fmtNumPlain(meetT, lang, 2)} h</strong>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200">
              {lang === 'vi'
                ? 'Không có nghiệm thực tế thoả 0 < x < d.'
                : 'No realistic solution satisfies 0 < x < d.'}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
