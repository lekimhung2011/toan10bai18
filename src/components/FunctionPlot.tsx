import React, { useMemo, useRef, useState } from 'react';
import { compileExpr, fmtNumPlain } from '../lib/mathExpr';

export interface PlotCurveDef {
  expr: string;
  from: number;
  to: number;
  color?: string;
  dashed?: boolean;
  label?: string;
  strokeWidth?: number;
}

export interface PlotMarker {
  x: number;
  y: number;
  color: string;
  label?: string;
  labelPosition?: 'top' | 'bottom' | 'left' | 'right';
}

interface FunctionPlotProps {
  xRange: [number, number];
  yRange: [number, number];
  curves: PlotCurveDef[];
  markers?: PlotMarker[];
  lang?: 'vi' | 'en';
  height?: number;
  xLabel?: string;
  yLabel?: string;
  ariaLabel?: string;
}

function niceStep(range: number, targetTicks = 6): number {
  const rough = range / targetTicks;
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1e-6))));
  const frac = rough / pow;
  if (frac <= 1.2) return pow;
  if (frac <= 2.5) return 2 * pow;
  if (frac <= 5.5) return 5 * pow;
  return 10 * pow;
}

export function FunctionPlot({
  xRange,
  yRange,
  curves,
  markers = [],
  lang = 'vi',
  height = 290,
  xLabel = 'x',
  yLabel = 'y',
  ariaLabel = 'Coordinate graph',
}: FunctionPlotProps) {
  const width = 560;
  const pad = { top: 24, right: 26, bottom: 34, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const [xMin, xMax] = xRange;
  const [yMin, yMax] = yRange;
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const sx = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const sy = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH;

  const xStep = useMemo(() => niceStep(xMax - xMin, 7), [xMin, xMax]);
  const yStep = useMemo(() => niceStep(yMax - yMin, 6), [yMin, yMax]);

  const xTicks = useMemo(() => {
    const out: number[] = [];
    const start = Math.ceil(xMin / xStep) * xStep;
    for (let v = start; v <= xMax + xStep * 1e-6; v += xStep) {
      out.push(Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(6)));
    }
    return out;
  }, [xMin, xMax, xStep]);

  const yTicks = useMemo(() => {
    const out: number[] = [];
    const start = Math.ceil(yMin / yStep) * yStep;
    for (let v = start; v <= yMax + yStep * 1e-6; v += yStep) {
      out.push(Math.abs(v) < 1e-9 ? 0 : Number(v.toFixed(6)));
    }
    return out;
  }, [yMin, yMax, yStep]);

  const compiledCurves = useMemo(() => {
    const palette = ['#0284c7', '#ea580c', '#059669', '#7c3aed'];
    return curves.map((c, idx) => {
      const fn = compileExpr(c.expr);
      const from = Math.max(c.from, xMin);
      const to = Math.min(c.to, xMax);
      const steps = 360;
      const paths: string[] = [];
      let current = '';

      for (let i = 0; i <= steps; i++) {
        const x = from + ((to - from) * i) / steps;
        const y = fn(x);
        if (!Number.isFinite(y) || y < yMin - (yMax - yMin) * 2 || y > yMax + (yMax - yMin) * 2) {
          if (current) {
            paths.push(current);
            current = '';
          }
          continue;
        }
        const px = sx(x);
        const py = sy(y);
        current += current ? ` L ${px.toFixed(2)} ${py.toFixed(2)}` : `M ${px.toFixed(2)} ${py.toFixed(2)}`;
      }
      if (current) paths.push(current);

      return {
        ...c,
        fn,
        color: c.color ?? palette[idx % palette.length],
        paths,
      };
    });
  }, [curves, xMin, xMax, yMin, yMax]);

  const clipId = useMemo(
    () => `plot-clip-${Math.random().toString(36).slice(2, 9)}`,
    []
  );

  const handlePointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * width;
    if (relX < pad.left || relX > width - pad.right) {
      setHoverX(null);
      return;
    }
    const worldX = xMin + ((relX - pad.left) / plotW) * (xMax - xMin);
    setHoverX(worldX);
  };

  const axisY = yMin <= 0 && yMax >= 0 ? sy(0) : sy(yMin);
  const axisX = xMin <= 0 && xMax >= 0 ? sx(0) : sx(xMin);

  return (
    <div className="w-full select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 touch-none"
        role="img"
        aria-label={ariaLabel}
        onMouseMove={(e) => handlePointer(e.clientX)}
        onMouseLeave={() => setHoverX(null)}
        onTouchMove={(e) => {
          if (e.touches[0]) handlePointer(e.touches[0].clientX);
        }}
        onTouchEnd={() => setHoverX(null)}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Grid lines */}
        <g className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="1">
          {xTicks.map((t) => (
            <line key={`gx-${t}`} x1={sx(t)} y1={pad.top} x2={sx(t)} y2={pad.top + plotH} />
          ))}
          {yTicks.map((t) => (
            <line key={`gy-${t}`} x1={pad.left} y1={sy(t)} x2={pad.left + plotW} y2={sy(t)} />
          ))}
        </g>

        {/* Axes */}
        <g className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.2">
          <line x1={pad.left} y1={axisY} x2={pad.left + plotW} y2={axisY} />
          <line x1={axisX} y1={pad.top} x2={axisX} y2={pad.top + plotH} />
        </g>

        {/* Axis labels */}
        <text
          x={pad.left + plotW + 10}
          y={axisY + 4}
          className="fill-slate-600 dark:fill-slate-300 text-[12px] font-semibold italic"
        >
          {xLabel}
        </text>
        <text
          x={axisX - 4}
          y={pad.top - 8}
          textAnchor="middle"
          className="fill-slate-600 dark:fill-slate-300 text-[12px] font-semibold italic"
        >
          {yLabel}
        </text>

        {/* Tick numbers */}
        <g className="fill-slate-500 dark:fill-slate-400 text-[10.5px] tabular-nums">
          {xTicks.map((t) => {
            if (Math.abs(t) < 1e-9 && yMin < 0 && yMax > 0 && xMin < 0 && xMax > 0) return null;
            return (
              <text key={`tx-${t}`} x={sx(t)} y={Math.min(height - 10, axisY + 15)} textAnchor="middle">
                {fmtNumPlain(t, lang, 2)}
              </text>
            );
          })}
          {yTicks.map((t) => {
            if (Math.abs(t) < 1e-9 && yMin < 0 && yMax > 0 && xMin < 0 && xMax > 0) return null;
            return (
              <text key={`ty-${t}`} x={Math.max(8, axisX - 7)} y={sy(t) + 3.5} textAnchor="end">
                {fmtNumPlain(t, lang, 2)}
              </text>
            );
          })}
        </g>

        {/* Curves */}
        <g clipPath={`url(#${clipId})`}>
          {compiledCurves.map((c, idx) =>
            c.paths.map((d, pi) => (
              <path
                key={`c-${idx}-${pi}`}
                d={d}
                fill="none"
                stroke={c.color}
                strokeWidth={c.strokeWidth ?? 2.3}
                strokeDasharray={c.dashed ? '6 5' : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))
          )}
        </g>

        {/* Hover guide line */}
        {hoverX !== null && (
          <line
            x1={sx(hoverX)}
            y1={pad.top}
            x2={sx(hoverX)}
            y2={pad.top + plotH}
            className="stroke-slate-400/70 dark:stroke-slate-500/70"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
        )}

        {/* Markers */}
        {markers.map((m, idx) => {
          if (m.x < xMin - 0.5 || m.x > xMax + 0.5 || m.y < yMin - 0.5 || m.y > yMax + 0.5) return null;
          const px = sx(m.x);
          const py = sy(m.y);
          const pos = m.labelPosition ?? 'top';
          const dy = pos === 'top' ? -10 : pos === 'bottom' ? 16 : 4;
          const dx = pos === 'left' ? -8 : pos === 'right' ? 8 : 0;
          const anchor = pos === 'left' ? 'end' : pos === 'right' ? 'start' : 'middle';
          // Clamp label inside horizontal bounds
          const safeAnchor = px > width - 85 && anchor === 'middle' ? 'end' : px < 85 && anchor === 'middle' ? 'start' : anchor;
          return (
            <g key={`mk-${idx}`}>
              <circle cx={px} cy={py} r="5.5" fill={m.color} stroke="#ffffff" strokeWidth="2" />
              {m.label && (
                <text
                  x={px + dx}
                  y={py + dy}
                  textAnchor={safeAnchor}
                  className="text-[11px] font-semibold tabular-nums"
                  fill={m.color}
                  paintOrder="stroke"
                  stroke="white"
                  strokeWidth="3"
                  strokeLinejoin="round"
                >
                  {m.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Hover points on curves */}
        {hoverX !== null &&
          compiledCurves.map((c, idx) => {
            if (c.dashed) return null;
            const y = c.fn(hoverX);
            if (!Number.isFinite(y) || y < yMin || y > yMax) return null;
            return (
              <circle
                key={`hp-${idx}`}
                cx={sx(hoverX)}
                cy={sy(y)}
                r="4"
                fill={c.color}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            );
          })}
      </svg>

      {/* Legend + live hover readout */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {compiledCurves
            .filter((c) => c.label)
            .map((c, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-4 h-0.5"
                  style={{
                    backgroundColor: c.dashed ? 'transparent' : c.color,
                    borderTop: c.dashed ? `2px dashed ${c.color}` : 'none',
                  }}
                />
                <span>{c.label}</span>
              </span>
            ))}
        </div>
        {hoverX !== null && (
          <div className="tabular-nums font-medium text-slate-700 dark:text-slate-200">
            x = {fmtNumPlain(hoverX, lang, 2)}
            {compiledCurves
              .filter((c) => !c.dashed)
              .slice(0, 2)
              .map((c, idx) => {
                const y = c.fn(hoverX);
                return (
                  <span key={idx} className="ml-2" style={{ color: c.color }}>
                    y{idx + 1} = {Number.isFinite(y) ? fmtNumPlain(y, lang, 2) : '—'}
                  </span>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
