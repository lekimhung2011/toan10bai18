import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, CheckCircle2, XCircle, AlertTriangle, Lightbulb } from 'lucide-react';
import { LESSON_META, THEORY_SECTIONS, FORMULA_SHEET, UI_STRINGS } from '../../data/lessonData';
import { MathFormula, RichText } from '../RichText';
import { FunctionPlot, type PlotMarker } from '../FunctionPlot';
import { ListenButton } from '../SpeechButtons';
import { solveType1, solveType2, fmtNumPlain, fmtNum, parseNumberInput } from '../../lib/mathExpr';

interface TheoryTabProps {
  lang: 'vi' | 'en';
  speechRate: number;
}

const RAD1_PRESETS = [
  { label: 'HĐ1', coeffs: [1, -3, 2, -1, -2, 2] },
  { label: 'Ví dụ 1', coeffs: [2, -4, -2, 1, -1, -2] },
  { label: 'LT 1a', coeffs: [3, -6, 1, -2, -9, 1] },
  { label: 'LT 1b', coeffs: [2, -3, -5, 1, 0, -7] },
  { label: '6.20a', coeffs: [3, -4, -1, 2, -4, 3] },
  { label: '6.20b', coeffs: [1, 2, -3, -2, 0, 5] },
  { label: '6.20c', coeffs: [2, 3, -3, -1, -1, 1] },
  { label: '6.20d', coeffs: [-1, 5, -4, -2, 4, 2] },
];

const RAD2_PRESETS = [
  { label: 'HĐ2', coeffs: [26, -63, 38, 5, -6] },
  { label: 'Ví dụ 2', coeffs: [2, -5, -9, 1, -1] },
  { label: 'LT 2a', coeffs: [2, 1, 3, -1, 1] },
  { label: 'LT 2b', coeffs: [3, -13, 14, 1, -3] },
  { label: '6.21a', coeffs: [6, 13, 13, 2, 4] },
  { label: '6.21b', coeffs: [2, 5, 3, -1, -3] },
  { label: '6.21c', coeffs: [3, -17, 23, 1, -3] },
  { label: '6.21d', coeffs: [-1, 2, 4, 1, -2] },
];

function Rad1Canvas({ lang }: { lang: 'vi' | 'en' }) {
  const defaultC = ['2', '-4', '-2', '1', '-1', '-2'];
  const [inputs, setInputs] = useState<string[]>(defaultC);
  const [showSteps, setShowSteps] = useState(false);

  const vals = inputs.map((s) => {
    const v = parseNumberInput(s);
    return Number.isFinite(v) ? v : 0;
  });
  const [a, b, c, d, e, f] = vals;
  const result = useMemo(() => solveType1(a, b, c, d, e, f, lang), [a, b, c, d, e, f, lang]);

  const xRange: [number, number] = useMemo(() => {
    const xs = result.roots.map((r) => r.value);
    if (xs.length === 0) return [-4, 5];
    const min = Math.min(-3, ...xs) - 2;
    const max = Math.max(4, ...xs) + 2;
    return [Math.floor(min), Math.ceil(max)];
  }, [result.roots]);

  const yRange: [number, number] = useMemo(() => {
    const ys = result.validRoots.map((r) => Math.sqrt(Math.max(0, r.rad1Val)));
    const top = Math.max(5, ...ys, 0) + 2;
    return [-0.8, Math.ceil(top)];
  }, [result.validRoots]);

  const markers: PlotMarker[] = result.roots.map((r) => ({
    x: r.value,
    y: r.valid ? Math.sqrt(Math.max(0, r.rad1Val)) : 0,
    color: r.valid ? '#047857' : '#b91c1c',
    label: r.valid
      ? `x = ${fmtNumPlain(r.value, lang, 2)}`
      : `${lang === 'vi' ? 'ngoại lai' : 'extraneous'} (${fmtNumPlain(r.value, lang, 2)})`,
    labelPosition: r.valid ? 'top' : 'bottom',
  }));

  const labels = ['a', 'b', 'c', 'd', 'e', 'f'];

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        {RAD1_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setInputs(p.coeffs.map(String));
              setShowSteps(false);
            }}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 hover:border-sky-300 dark:hover:bg-sky-950/50 cursor-pointer transition-colors"
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setInputs(defaultC);
            setShowSteps(false);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {labels.map((lbl, idx) => (
          <label key={lbl} className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 block">
              {lbl}
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={inputs[idx]}
              onChange={(ev) => {
                const next = [...inputs];
                next[idx] = ev.target.value;
                setInputs(next);
              }}
              className="w-full px-2.5 py-2 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />
          </label>
        ))}
      </div>

      {/* Equation preview */}
      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center overflow-x-auto">
        <MathFormula tex={result.eqTex} display />
      </div>

      {/* Graph */}
      <FunctionPlot
        xRange={xRange}
        yRange={yRange}
        lang={lang}
        ariaLabel="Graph of two square root functions"
        curves={[
          {
            expr: `sqrt(${a}*x^2+(${b})*x+(${c}))`,
            from: xRange[0],
            to: xRange[1],
            color: '#0284c7',
            label: lang === 'vi' ? 'Vế trái' : 'Left side',
          },
          {
            expr: `sqrt(${d}*x^2+(${e})*x+(${f}))`,
            from: xRange[0],
            to: xRange[1],
            color: '#ea580c',
            label: lang === 'vi' ? 'Vế phải' : 'Right side',
          },
        ]}
        markers={markers}
      />

      <p className="text-xs text-slate-600 dark:text-slate-400">
        {lang === 'vi'
          ? 'Đồ thị bỏ trống tại vùng biểu thức dưới căn âm. Chấm xanh lá là nghiệm thật; chấm đỏ trên trục hoành là nghiệm ngoại lai bị loại.'
          : 'Gaps mark where the radicand is negative. Green dots are valid solutions; red dots on the x-axis are rejected extraneous roots.'}
      </p>

      {/* Solve step-by-step button */}
      <div>
        <button
          type="button"
          onClick={() => setShowSteps((s) => !s)}
          className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors cursor-pointer"
        >
          {showSteps
            ? lang === 'vi'
              ? 'Ẩn các bước giải'
              : 'Hide steps'
            : lang === 'vi'
              ? 'Giải từng bước'
              : 'Solve step by step'}
        </button>
      </div>

      {showSteps && (
        <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-sm">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'vi' ? 'Bước 1. Bình phương hai vế' : 'Step 1. Square both sides'}
            </div>
            <MathFormula tex={result.quadTex} />
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'vi' ? 'Bước 2. Giải phương trình nhận được' : 'Step 2. Solve resulting equation'}
            </div>
            {result.degreeCase === 'quadratic' && result.delta !== undefined && (
              <p className="mb-1 tabular-nums">
                <MathFormula tex={`\\Delta = ${fmtNum(result.delta, lang, 2)}`} />
              </p>
            )}
            {result.roots.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {result.roots.map((r, i) => (
                  <span key={i} className="tabular-nums">
                    <MathFormula tex={`x_${i + 1} = ${r.tex}`} />
                    {r.isIrrational && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                        (≈ {fmtNumPlain(r.value, lang, 3)})
                      </span>
                    )}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-slate-600 dark:text-slate-400">
                {lang === 'vi'
                  ? 'Không tìm được nghiệm thực từ phương trình bậc hai.'
                  : 'No real roots from the quadratic equation.'}
              </p>
            )}
          </div>

          {result.roots.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                {lang === 'vi' ? 'Bước 3. Bảng thử lại' : 'Step 3. Check table'}
              </div>
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                <table className="w-full text-xs sm:text-sm border-collapse tabular-nums">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-left">
                      <th className="px-3 py-2 font-semibold">x</th>
                      <th className="px-3 py-2 font-semibold">
                        <MathFormula tex="ax^2+bx+c" />
                      </th>
                      <th className="px-3 py-2 font-semibold">
                        <MathFormula tex="dx^2+ex+f" />
                      </th>
                      <th className="px-3 py-2 font-semibold">
                        {lang === 'vi' ? 'Kết luận' : 'Result'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.roots.map((r, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">
                          <MathFormula tex={r.tex} />
                        </td>
                        <td className="px-3 py-2">{fmtNumPlain(r.rad1Val, lang, 2)}</td>
                        <td className="px-3 py-2">{fmtNumPlain(r.rad2Val ?? NaN, lang, 2)}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              r.valid
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-red-700 dark:text-red-400'
                            }`}
                          >
                            {r.valid ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0" />
                            )}
                            <span>{lang === 'vi' ? r.reasonVi : r.reasonEn}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="pt-1 font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'vi' ? 'Bước 4. Kết luận: ' : 'Step 4. Conclusion: '}
            <RichText text={result.conclusionTex[lang]} className="inline" />
          </div>
        </div>
      )}
    </div>
  );
}

function Rad2Canvas({ lang }: { lang: 'vi' | 'en' }) {
  const defaultC = ['2', '-5', '-9', '1', '-1'];
  const [inputs, setInputs] = useState<string[]>(defaultC);
  const [showSteps, setShowSteps] = useState(false);

  const vals = inputs.map((s) => {
    const v = parseNumberInput(s);
    return Number.isFinite(v) ? v : 0;
  });
  const [a, b, c, d, e] = vals;
  const result = useMemo(() => solveType2(a, b, c, d, e, lang), [a, b, c, d, e, lang]);

  const xRange: [number, number] = useMemo(() => {
    const xs = result.roots.map((r) => r.value);
    if (xs.length === 0) return [-4, 6];
    const min = Math.min(-3, ...xs) - 2;
    const max = Math.max(5, ...xs) + 2;
    return [Math.floor(min), Math.ceil(max)];
  }, [result.roots]);

  const yRange: [number, number] = useMemo(() => {
    const ys = result.roots.map((r) => r.rhsVal);
    const min = Math.min(-4, ...ys) - 2;
    const max = Math.max(6, ...ys) + 2;
    return [Math.floor(min), Math.ceil(max)];
  }, [result.roots]);

  const markers: PlotMarker[] = result.roots.map((r) => ({
    x: r.value,
    y: r.rhsVal,
    color: r.valid ? '#047857' : '#b91c1c',
    label: r.valid
      ? `x = ${fmtNumPlain(r.value, lang, 2)}`
      : `${lang === 'vi' ? 'ngoại lai: VP âm' : 'extraneous: RS < 0'}`,
    labelPosition: r.valid ? 'top' : 'bottom',
  }));

  const labels = ['a', 'b', 'c', 'd', 'e'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {RAD2_PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setInputs(p.coeffs.map(String));
              setShowSteps(false);
            }}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 hover:border-sky-300 dark:hover:bg-sky-950/50 cursor-pointer transition-colors"
          >
            {p.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setInputs(defaultC);
            setShowSteps(false);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {lang === 'vi' ? 'Đặt lại' : 'Reset'}
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
        {labels.map((lbl, idx) => (
          <label key={lbl} className="block">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 block">
              {lbl}
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={inputs[idx]}
              onChange={(ev) => {
                const next = [...inputs];
                next[idx] = ev.target.value;
                setInputs(next);
              }}
              className="w-full px-2.5 py-2 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />
          </label>
        ))}
      </div>

      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center overflow-x-auto">
        <MathFormula tex={result.eqTex} display />
      </div>

      <FunctionPlot
        xRange={xRange}
        yRange={yRange}
        lang={lang}
        ariaLabel="Graph of square root equation with linear right side and negative branch"
        curves={[
          {
            expr: `sqrt(${a}*x^2+(${b})*x+(${c}))`,
            from: xRange[0],
            to: xRange[1],
            color: '#0284c7',
            label: lang === 'vi' ? 'Nhánh dương y = +√...' : 'Positive branch y = +√...',
          },
          {
            expr: `-sqrt(${a}*x^2+(${b})*x+(${c}))`,
            from: xRange[0],
            to: xRange[1],
            color: '#64748b',
            dashed: true,
            strokeWidth: 1.7,
            label: lang === 'vi' ? 'Nhánh âm y = −√... (ngoại lai)' : 'Negative branch y = −√...',
          },
          {
            expr: `${d}*x+(${e})`,
            from: xRange[0],
            to: xRange[1],
            color: '#ea580c',
            label: lang === 'vi' ? 'Đường thẳng y = dx + e' : 'Line y = dx + e',
          },
        ]}
        markers={markers}
      />

      <p className="text-xs text-slate-600 dark:text-slate-400">
        {lang === 'vi'
          ? 'Nghiệm thật nằm trên nhánh dương (xanh). Giao điểm với nhánh âm nét đứt (đỏ) là nghiệm ngoại lai vì vế phải âm.'
          : 'Real solutions lie on the positive branch (blue). Intersections with the dashed negative branch (red) are extraneous because the right side is negative.'}
      </p>

      <div>
        <button
          type="button"
          onClick={() => setShowSteps((s) => !s)}
          className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors cursor-pointer"
        >
          {showSteps
            ? lang === 'vi'
              ? 'Ẩn các bước giải'
              : 'Hide steps'
            : lang === 'vi'
              ? 'Giải từng bước'
              : 'Solve step by step'}
        </button>
      </div>

      {showSteps && (
        <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-sm">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'vi' ? 'Bước 1. Bình phương hai vế' : 'Step 1. Square both sides'}
            </div>
            <MathFormula tex={result.quadTex} />
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {lang === 'vi' ? 'Bước 2. Giải phương trình bậc hai' : 'Step 2. Solve quadratic equation'}
            </div>
            {result.degreeCase === 'quadratic' && result.delta !== undefined && (
              <p className="mb-1">
                <MathFormula tex={`\\Delta = ${fmtNum(result.delta, lang, 2)}`} />
              </p>
            )}
            {result.roots.length > 0 ? (
              <div className="flex flex-wrap gap-3">
                {result.roots.map((r, i) => (
                  <span key={i} className="tabular-nums">
                    <MathFormula tex={`x_${i + 1} = ${r.tex}`} />
                    {r.isIrrational && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                        (≈ {fmtNumPlain(r.value, lang, 3)})
                      </span>
                    )}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-slate-600 dark:text-slate-400">
                {lang === 'vi' ? 'Phương trình bậc hai vô nghiệm.' : 'No real roots from the quadratic.'}
              </p>
            )}
          </div>

          {result.roots.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                {lang === 'vi' ? 'Bước 3. Bảng thử lại' : 'Step 3. Check table'}
              </div>
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                <table className="w-full text-xs sm:text-sm border-collapse tabular-nums">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-left">
                      <th className="px-3 py-2 font-semibold">x</th>
                      <th className="px-3 py-2 font-semibold">{lang === 'vi' ? 'Vế trái' : 'Left side'}</th>
                      <th className="px-3 py-2 font-semibold">{lang === 'vi' ? 'Vế phải' : 'Right side'}</th>
                      <th className="px-3 py-2 font-semibold">{lang === 'vi' ? 'Kết luận' : 'Result'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {result.roots.map((r, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">
                          <MathFormula tex={r.tex} />
                        </td>
                        <td className="px-3 py-2">
                          {Number.isFinite(r.lhsVal) ? fmtNumPlain(r.lhsVal, lang, 2) : 'NaN'}
                        </td>
                        <td className="px-3 py-2">{fmtNumPlain(r.rhsVal, lang, 2)}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              r.valid
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-red-700 dark:text-red-400'
                            }`}
                          >
                            {r.valid ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0" />
                            )}
                            <span>{lang === 'vi' ? r.reasonVi : r.reasonEn}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="pt-1 font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'vi' ? 'Bước 4. Kết luận: ' : 'Step 4. Conclusion: '}
            <RichText text={result.conclusionTex[lang]} className="inline" />
          </div>
        </div>
      )}
    </div>
  );
}

function RadApplyCanvas({ lang }: { lang: 'vi' | 'en' }) {
  const [sub, setSub] = useState<'boat' | 'hung' | 'quad'>('boat');

  // (a) Boat problem state
  const [h, setH] = useState(4);
  const [bc, setBc] = useState(9.25);
  const [vRow, setVRow] = useState(4);
  const [vCart, setVCart] = useState(5);
  const [bm, setBm] = useState(3);

  const tRow = Math.sqrt(bm * bm + h * h) / Math.max(0.1, vRow);
  const tCart = Math.max(0, bc - bm) / Math.max(0.1, vCart);
  const boatMatched = Math.abs(tRow - tCart) <= 0.01;

  // (b) Hung & Minh (Exercise 6.23)
  const bh = Math.sqrt(200 * 200 - 50 * 50); // 50*sqrt(15) ≈ 193.649 m
  const [hc, setHc] = useState(25.4);
  const acDist = Math.sqrt(hc * hc + 50 * 50);
  const bcDist = bh - hc;
  const vWalkMs = (5 * 1000) / 3600;
  const vBikeMs = (15 * 1000) / 3600;
  const tMinhSec = acDist / vWalkMs;
  const tHungSec = bcDist / vBikeMs;
  const hungMatched = Math.abs(3 * acDist - bcDist) <= 1.2;

  // (c) Quadrilateral ABCD (Exercise 6.22)
  const [ah, setAh] = useState(3);
  const hd = Math.sqrt(Math.max(0, 25 - ah * ah));
  const hb = ah + 2;
  const hc1 = Math.sqrt(Math.max(0, 169 - hb * hb));
  const hc2 = hd + 8;
  const quadMatched = Math.abs(hc1 - hc2) <= 0.05;
  const area = 0.5 * hb * hc1 - 0.5 * ah * hd;

  const bmRatio = Math.min(1, Math.max(0, bm / Math.max(0.1, bc)));
  const hcRatio = Math.min(1, Math.max(0, hc / bh));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
        {[
          { id: 'boat' as const, vi: 'Bác Việt chèo thuyền', en: 'Mr. Viet (Boat)' },
          { id: 'hung' as const, vi: 'Hùng và Minh (6.23)', en: 'Hung & Minh (6.23)' },
          { id: 'quad' as const, vi: 'Tứ giác ABCD (6.22)', en: 'Quadrilateral (6.22)' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSub(item.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer transition-colors ${
              sub === item.id
                ? 'bg-white dark:bg-slate-900 text-sky-800 dark:text-sky-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {item[lang]}
          </button>
        ))}
      </div>

      {sub === 'boat' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <label className="block">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'vi' ? 'AB (km)' : 'AB (km)'}
              </span>
              <input
                type="number"
                step="0.5"
                min="1"
                max="15"
                value={h}
                onChange={(e) => setH(Math.max(0.5, Number(e.target.value) || 4))}
                className="mt-1 w-full px-2.5 py-1.5 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'vi' ? 'BC (km)' : 'BC (km)'}
              </span>
              <input
                type="number"
                step="0.25"
                min="1"
                max="30"
                value={bc}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 9.25);
                  setBc(val);
                  if (bm > val) setBm(val / 2);
                }}
                className="mt-1 w-full px-2.5 py-1.5 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'vi' ? 'v thuyền (km/h)' : 'Rowing (km/h)'}
              </span>
              <input
                type="number"
                step="0.5"
                min="1"
                max="20"
                value={vRow}
                onChange={(e) => setVRow(Math.max(0.5, Number(e.target.value) || 4))}
                className="mt-1 w-full px-2.5 py-1.5 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'vi' ? 'v xe kéo (km/h)' : 'Cart (km/h)'}
              </span>
              <input
                type="number"
                step="0.5"
                min="1"
                max="20"
                value={vCart}
                onChange={(e) => setVCart(Math.max(0.5, Number(e.target.value) || 5))}
                className="mt-1 w-full px-2.5 py-1.5 text-sm tabular-nums rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </label>
          </div>

          {/* Diagram */}
          <svg
            viewBox="0 0 460 160"
            className="w-full h-auto rounded-lg bg-sky-50/60 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            role="img"
            aria-label="Boat and cart meeting diagram"
          >
            {/* Sea area */}
            <rect x="0" y="0" width="460" height="118" className="fill-sky-100/70 dark:fill-sky-950/30" />
            {/* Shore line */}
            <line x1="20" y1="118" x2="440" y2="118" stroke="#475569" strokeWidth="3" />
            {/* Right angle marker at B */}
            <path d="M 60 108 L 70 108 L 70 118" fill="none" stroke="#64748b" strokeWidth="1.2" />
            {/* AB */}
            <line x1="60" y1="30" x2="60" y2="118" stroke="#64748b" strokeDasharray="4 4" strokeWidth="1.5" />
            {/* AM */}
            <line x1="60" y1="30" x2={60 + bmRatio * 340} y2="118" stroke="#0284c7" strokeWidth="2.8" />
            {/* CM */}
            <line x1={60 + bmRatio * 340} y1="118" x2="400" y2="118" stroke="#ea580c" strokeWidth="3.2" />
            {/* Points */}
            <circle cx="60" cy="30" r="5" fill="#0284c7" />
            <circle cx="60" cy="118" r="4" fill="#334155" />
            <circle cx={60 + bmRatio * 340} cy="118" r="6" fill={boatMatched ? '#047857' : '#0f172a'} stroke="#fff" strokeWidth="2" />
            <circle cx="400" cy="118" r="5" fill="#ea580c" />
            {/* Labels */}
            <text x="60" y="18" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">A ({lang === 'vi' ? 'Hải đăng' : 'Lighthouse'})</text>
            <text x="32" y="76" className="fill-slate-600 dark:fill-slate-300 text-[11px] tabular-nums">{fmtNumPlain(h, lang, 1)} km</text>
            <text x="60" y="140" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">B</text>
            <text x={60 + bmRatio * 340} y="142" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[12px] font-bold tabular-nums">M (x={fmtNumPlain(bm, lang, 2)})</text>
            <text x="400" y="140" textAnchor="middle" className="fill-orange-700 dark:fill-orange-400 text-[12px] font-bold">C</text>
          </svg>

          {/* Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">
                {lang === 'vi' ? 'Vị trí M (BM = x):' : 'Landing point M (BM = x):'}
              </span>
              <span className="font-bold tabular-nums text-sky-700 dark:text-sky-300">
                {fmtNumPlain(bm, lang, 2)} km
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={bc}
              step="0.05"
              value={bm}
              onChange={(e) => setBm(parseFloat(e.target.value))}
              className="w-full accent-sky-700 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm tabular-nums">
            <div className="p-3 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
              <div className="text-xs text-sky-800 dark:text-sky-300">
                {lang === 'vi' ? 'Thời gian chèo thuyền' : 'Rowing time'}
              </div>
              <div className="text-lg font-bold text-sky-900 dark:text-sky-100">
                {fmtNumPlain(tRow, lang, 2)} {lang === 'vi' ? 'giờ' : 'h'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800">
              <div className="text-xs text-orange-800 dark:text-orange-300">
                {lang === 'vi' ? 'Thời gian kéo xe' : 'Towing time'}
              </div>
              <div className="text-lg font-bold text-orange-900 dark:text-orange-100">
                {fmtNumPlain(tCart, lang, 2)} {lang === 'vi' ? 'giờ' : 'h'}
              </div>
            </div>
          </div>

          {boatMatched && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'vi'
                  ? `Không phải chờ nhau! Hai người gặp nhau sau ≈ ${fmtNumPlain(tRow, lang, 2)} giờ.`
                  : `No waiting! Both arrive together in ≈ ${fmtNumPlain(tRow, lang, 2)} hours.`}
              </span>
            </div>
          )}

          <FunctionPlot
            xRange={[0, Math.ceil(bc + 0.5)]}
            yRange={[0, Math.ceil(Math.max(Math.sqrt(bc * bc + h * h) / vRow, bc / vCart, 2.5))]}
            lang={lang}
            height={230}
            xLabel="x (km)"
            yLabel="t (h)"
            curves={[
              { expr: `sqrt(x^2+${h * h})/${vRow}`, from: 0, to: bc, color: '#0284c7', label: lang === 'vi' ? 'Chèo thuyền' : 'Rowing' },
              { expr: `(${bc}-x)/${vCart}`, from: 0, to: bc, color: '#ea580c', label: lang === 'vi' ? 'Kéo xe' : 'Towing' },
            ]}
            markers={[
              { x: bm, y: tRow, color: '#0284c7' },
              { x: bm, y: tCart, color: '#ea580c' },
            ]}
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setH(4);
                setBc(9.25);
                setVRow(4);
                setVCart(5);
                setBm(3);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Đặt lại bài SGK' : 'Reset textbook values'}
            </button>
          </div>
        </div>
      )}

      {sub === 'hung' && (
        <div className="space-y-4">
          <svg
            viewBox="0 0 460 155"
            className="w-full h-auto rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            role="img"
            aria-label="Hung and Minh meeting diagram"
          >
            <line x1="25" y1="115" x2="435" y2="115" stroke="#475569" strokeWidth="3" />
            <line x1="65" y1="35" x2="65" y2="115" stroke="#64748b" strokeDasharray="4 4" strokeWidth="1.5" />
            <path d="M 65 105 L 75 105 L 75 115" fill="none" stroke="#64748b" strokeWidth="1.2" />
            <line x1="65" y1="35" x2={65 + hcRatio * 330} y2="115" stroke="#0284c7" strokeWidth="2.8" />
            <line x1={65 + hcRatio * 330} y1="115" x2="395" y2="115" stroke="#ea580c" strokeWidth="3.2" />
            <circle cx="65" cy="35" r="5" fill="#0284c7" />
            <circle cx="65" cy="115" r="4" fill="#334155" />
            <circle cx={65 + hcRatio * 330} cy="115" r="6" fill={hungMatched ? '#047857' : '#0f172a'} stroke="#fff" strokeWidth="2" />
            <circle cx="395" cy="115" r="5" fill="#ea580c" />
            <text x="65" y="22" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">A (Minh)</text>
            <text x="30" y="78" className="fill-slate-600 dark:fill-slate-300 text-[11px] tabular-nums">50 m</text>
            <text x="65" y="138" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold">H</text>
            <text x={65 + hcRatio * 330} y="140" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[12px] font-bold tabular-nums">C ({fmtNumPlain(hc, lang, 1)} m)</text>
            <text x="395" y="138" textAnchor="middle" className="fill-orange-700 dark:fill-orange-400 text-[12px] font-bold">B (Hùng)</text>
          </svg>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">HC = x ({lang === 'vi' ? 'mét' : 'meters'}):</span>
              <span className="font-bold tabular-nums text-sky-700 dark:text-sky-300">{fmtNumPlain(hc, lang, 1)} m</span>
            </div>
            <input
              type="range"
              min="0"
              max={bh}
              step="0.2"
              value={hc}
              onChange={(e) => setHc(parseFloat(e.target.value))}
              className="w-full accent-sky-700 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm tabular-nums">
            <div className="p-3 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
              <div className="text-xs text-sky-800 dark:text-sky-300">3 · AC ({lang === 'vi' ? 'tương ứng Minh' : 'Minh'})</div>
              <div className="text-lg font-bold text-sky-900 dark:text-sky-100">{fmtNumPlain(3 * acDist, lang, 1)} m</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{lang === 'vi' ? 'Thời gian:' : 'Time:'} {fmtNumPlain(tMinhSec, lang, 1)} s</div>
            </div>
            <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800">
              <div className="text-xs text-orange-800 dark:text-orange-300">BC ({lang === 'vi' ? 'tương ứng Hùng' : 'Hung'})</div>
              <div className="text-lg font-bold text-orange-900 dark:text-orange-100">{fmtNumPlain(bcDist, lang, 1)} m</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{lang === 'vi' ? 'Thời gian:' : 'Time:'} {fmtNumPlain(tHungSec, lang, 1)} s</div>
            </div>
          </div>

          {hungMatched && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'vi'
                  ? 'Gặp nhau không phải chờ! x = HC ≈ 25,4 m (BC ≈ 168,2 m).'
                  : 'They meet without waiting! x = HC ≈ 25.4 m (BC ≈ 168.2 m).'}
              </span>
            </div>
          )}

          <FunctionPlot
            xRange={[0, 200]}
            yRange={[0, 620]}
            lang={lang}
            height={230}
            xLabel="x (m)"
            yLabel="m"
            curves={[
              { expr: '3*sqrt(x^2+2500)', from: 0, to: bh, color: '#0284c7', label: '3·AC' },
              { expr: `${bh}-x`, from: 0, to: bh, color: '#ea580c', label: 'BC' },
            ]}
            markers={[
              { x: hc, y: 3 * acDist, color: '#0284c7' },
              { x: hc, y: bcDist, color: '#ea580c' },
            ]}
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setHc(25.4)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Đặt x ≈ 25,4 m' : 'Set x ≈ 25.4 m'}
            </button>
          </div>
        </div>
      )}

      {sub === 'quad' && (
        <div className="space-y-4">
          <svg
            viewBox="0 0 380 220"
            className="w-full max-w-md mx-auto h-auto rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
            role="img"
            aria-label="Quadrilateral ABCD right triangle geometry"
          >
            {(() => {
              const ox = 55;
              const oy = 185;
              const scale = 22;
              const px = (x: number) => ox + x * scale;
              const py = (y: number) => oy - y * scale;
              const Bx = px(0);
              const By = py(hb);
              const Ax = px(0);
              const Ay = py(ah);
              const Dx = px(hd);
              const Dy = py(0);
              const Cx = px(hc1);
              const Cy = py(0);
              return (
                <g>
                  {/* Shaded ABCD */}
                  <polygon
                    points={`${Ax},${Ay} ${Bx},${By} ${Cx},${Cy} ${Dx},${Dy}`}
                    className="fill-sky-200/50 dark:fill-sky-800/30 stroke-sky-700 dark:stroke-sky-400"
                    strokeWidth="2"
                  />
                  {/* H-A and H-D construction lines */}
                  <line x1={ox} y1={oy} x2={Ax} y2={Ay} stroke="#64748b" strokeDasharray="4 4" strokeWidth="1.5" />
                  <line x1={ox} y1={oy} x2={Dx} y2={Dy} stroke="#64748b" strokeDasharray="4 4" strokeWidth="1.5" />
                  <path d={`M ${ox} ${oy - 10} L ${ox + 10} ${oy - 10} L ${ox + 10} ${oy}`} fill="none" stroke="#64748b" strokeWidth="1.2" />
                  <circle cx={ox} cy={oy} r="3.5" fill="#334155" />
                  <circle cx={Ax} cy={Ay} r="4.5" fill="#0284c7" />
                  <circle cx={Bx} cy={By} r="4.5" fill="#0284c7" />
                  <circle cx={Cx} cy={Cy} r="4.5" fill="#ea580c" />
                  <circle cx={Dx} cy={Dy} r="4.5" fill="#ea580c" />
                  <text x={ox - 12} y={oy + 14} className="fill-slate-700 dark:fill-slate-200 text-[12px] font-bold">H</text>
                  <text x={Ax - 16} y={Ay + 4} className="fill-sky-800 dark:fill-sky-300 text-[12px] font-bold">A</text>
                  <text x={Bx - 16} y={By + 4} className="fill-sky-800 dark:fill-sky-300 text-[12px] font-bold">B</text>
                  <text x={Dx} y={Dy + 18} textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[12px] font-bold">D</text>
                  <text x={Cx} y={Cy + 18} textAnchor="middle" className="fill-orange-700 dark:fill-orange-300 text-[12px] font-bold">C</text>
                </g>
              );
            })()}
          </svg>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">x = AH (0 &lt; x &lt; 5):</span>
              <span className="font-bold tabular-nums text-sky-700 dark:text-sky-300">{fmtNumPlain(ah, lang, 2)}</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="4.8"
              step="0.05"
              value={ah}
              onChange={(e) => setAh(parseFloat(e.target.value))}
              className="w-full accent-sky-700 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm tabular-nums">
            <div className="p-3 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
              <div className="text-xs text-sky-800 dark:text-sky-300">
                <MathFormula tex="HC = \sqrt{169 - (x+2)^2}" />
              </div>
              <div className="text-lg font-bold mt-1">{fmtNumPlain(hc1, lang, 2)}</div>
            </div>
            <div className="p-3 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800">
              <div className="text-xs text-orange-800 dark:text-orange-300">
                <MathFormula tex="HC = \sqrt{25 - x^2} + 8" />
              </div>
              <div className="text-lg font-bold mt-1">{fmtNumPlain(hc2, lang, 2)}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'vi' ? 'Diện tích ABCD' : 'Area ABCD'}
              </div>
              <div className="text-lg font-bold mt-1">{fmtNumPlain(area, lang, 2)}</div>
            </div>
          </div>

          {quadMatched && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'vi'
                  ? 'Hai cách tính HC bằng nhau tại x = 3! Diện tích ABCD = 24.'
                  : 'Both expressions for HC match at x = 3! Area ABCD = 24.'}
              </span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setAh(3)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Đặt x = 3' : 'Set x = 3'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function TheoryTab({ lang, speechRate }: TheoryTabProps) {
  const [introOpen, setIntroOpen] = useState(true);
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [activeParaMap, setActiveParaMap] = useState<Record<string, number>>({});

  return (
    <div className="space-y-8">
      {/* Intro & Overview */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setIntroOpen((o) => !o)}
          className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
        >
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {LESSON_META.chapter[lang]} · {UI_STRINGS.page[lang]} {LESSON_META.pageRange[0]}–{LESSON_META.pageRange[1]}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 mt-0.5 text-balance">
              {LESSON_META.title[lang]}
            </h2>
          </div>
          {introOpen ? <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
        </button>

        {introOpen && (
          <div className="px-5 pb-5 space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
            <RichText text={LESSON_META.intro[lang]} className="text-slate-700 dark:text-slate-200" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {lang === 'vi' ? 'Thuật ngữ' : 'Key term'}
                </div>
                <p className="text-slate-800 dark:text-slate-100">
                  {LESSON_META.terms.map((t) => t[lang]).join(' · ')}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {lang === 'vi' ? 'Kiến thức, kĩ năng' : 'Learning goal'}
                </div>
                <p className="text-slate-800 dark:text-slate-100">
                  {LESSON_META.skills.map((s) => s[lang]).join(' ')}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Compact Collapsible Formula Sheet */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
          {UI_STRINGS.formulaSheet[lang]}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FORMULA_SHEET.map((group, gi) => {
            const isOpen = !!openGroups[gi];
            return (
              <div
                key={gi}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenGroups((p) => ({ ...p, [gi]: !p[gi] }))}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <span>{group.group[lang]}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {isOpen && (
                  <div className="px-4 pb-3 pt-1 border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80">
                    {group.rows.map((row, ri) => (
                      <div key={ri} className="py-2.5 space-y-1">
                        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {row.name[lang]}
                        </div>
                        <div className="overflow-x-auto">
                          <MathFormula tex={row.tex[lang]} display={row.tex[lang].length > 48} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3 Theory Sections */}
      {THEORY_SECTIONS.map((sec) => {
        const fullAudioText = sec.theory.map((t) => t.en).join('\n');
        return (
          <article
            key={sec.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
          >
            {/* (1) Title + Page */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {UI_STRINGS.page[lang]} {sec.pages}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                  <RichText text={sec.title[lang]} />
                </h3>
              </div>
              {lang === 'en' && (
                <ListenButton
                  text={fullAudioText}
                  label={UI_STRINGS.listen.en}
                  stopLabel={UI_STRINGS.stop.en}
                  rate={speechRate}
                  segmented
                  onSegmentChange={(idx) =>
                    setActiveParaMap((p) => ({ ...p, [sec.id]: idx }))
                  }
                />
              )}
            </div>

            {/* (2) Quick idea box */}
            <div className="p-4 rounded-lg bg-sky-50 dark:bg-sky-950/35 border border-sky-200/80 dark:border-sky-800/70 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-300">
                <Lightbulb className="w-4 h-4" />
                <span>{UI_STRINGS.simple[lang]}</span>
              </div>
              <RichText text={sec.simple[lang]} className="text-sm text-sky-950 dark:text-sky-100" />
            </div>

            {/* (3) Theory paragraphs */}
            <div className="space-y-3 text-slate-800 dark:text-slate-200">
              {sec.theory.map((item, ti) => (
                <div
                  key={ti}
                  className={`rounded-lg transition-colors ${
                    activeParaMap[sec.id] === ti
                      ? 'bg-sky-50 dark:bg-sky-950/40 px-2.5 py-1.5 -mx-2.5'
                      : ''
                  }`}
                >
                  <RichText text={item[lang]} />
                </div>
              ))}
            </div>

            {/* (4) Watch out / Pitfall box */}
            <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/90 dark:border-amber-800/70 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4" />
                <span>{UI_STRINGS.pitfall[lang]}</span>
              </div>
              <RichText text={sec.pitfall[lang]} className="text-sm text-amber-950 dark:text-amber-100" />
            </div>

            {/* (5) Interactive Canvas */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {lang === 'vi' ? 'Mô phỏng tương tác' : 'Interactive simulation'}
              </h4>
              {sec.canvas === 'rad1' && <Rad1Canvas lang={lang} />}
              {sec.canvas === 'rad2' && <Rad2Canvas lang={lang} />}
              {sec.canvas === 'radApply' && <RadApplyCanvas lang={lang} />}
            </div>
          </article>
        );
      })}
    </div>
  );
}
