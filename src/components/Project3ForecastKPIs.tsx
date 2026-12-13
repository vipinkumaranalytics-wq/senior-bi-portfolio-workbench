import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  computeMonthlyMetrics,
  formatINR,
  getSalesFactDataset,
  runHoltWintersForecast,
  type RegionName,
} from '../data/biDataEngine';

export function Project3ForecastKPIs() {
  const allRows = useMemo(() => getSalesFactDataset(), []);
  const monthly = useMemo(() => computeMonthlyMetrics(allRows), [allRows]);

  const [alpha, setAlpha] = useState(0.35);
  const [beta, setBeta] = useState(0.15);
  const [gamma, setGamma] = useState(0.25);
  const [horizon, setHorizon] = useState(6);
  const [confidence, setConfidence] = useState<80 | 95>(95);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const forecastResult = useMemo(
    () => runHoltWintersForecast(monthly, alpha, beta, gamma, horizon, confidence),
    [monthly, alpha, beta, gamma, horizon, confidence]
  );

  const regionReps = useMemo(() => {
    const fy26 = allRows.filter((r) => r.year === 2026);
    const map = new Map<string, { region: RegionName; rep: string; actual: number; target: number }>();
    const repMultipliers: Record<string, number> = {
      'Aarav Deshmukh': 0.94,
      'Meera Kulkarni': 0.96,
      'Rohan Malhotra': 1.04,
      'Priya Sharma': 1.07,
      'Karthik Nair': 0.97,
      'Ananya Rao': 1.02,
      'Siddharth Bose': 1.11,
      'Neha Chatterjee': 1.01,
    };

    for (const r of fy26) {
      const key = `${r.region}::${r.repName}`;
      const prev = map.get(key) ?? { region: r.region, rep: r.repName, actual: 0, target: 0 };
      prev.actual += r.netAmount;
      map.set(key, prev);
    }

    for (const item of map.values()) {
      const mult = repMultipliers[item.rep] ?? 1.0;
      item.target = Math.round((item.actual * mult) / 10000) * 10000;
    }

    return Array.from(map.values()).sort((a, b) => b.actual / b.target - a.actual / a.target);
  }, [allRows]);

  const waterfallData = useMemo(() => {
    const byRegion = new Map<RegionName, { actual: number; target: number }>();
    for (const r of regionReps) {
      const prev = byRegion.get(r.region) ?? { actual: 0, target: 0 };
      prev.actual += r.actual;
      prev.target += r.target;
      byRegion.set(r.region, prev);
    }
    const totalTarget = Array.from(byRegion.values()).reduce((s, v) => s + v.target, 0);
    const totalActual = Array.from(byRegion.values()).reduce((s, v) => s + v.actual, 0);

    const steps: Array<{ label: string; start: number; end: number; delta: number; kind: 'total' | 'pos' | 'neg' }> = [
      { label: 'Target', start: 0, end: totalTarget, delta: totalTarget, kind: 'total' },
    ];

    let running = totalTarget;
    for (const region of ['West', 'South', 'North', 'East'] as RegionName[]) {
      const v = byRegion.get(region) ?? { actual: 0, target: 0 };
      const delta = v.actual - v.target;
      steps.push({
        label: region,
        start: running,
        end: running + delta,
        delta,
        kind: delta >= 0 ? 'pos' : 'neg',
      });
      running += delta;
    }

    steps.push({ label: 'Actual', start: 0, end: totalActual, delta: totalActual, kind: 'total' });
    return { steps, totalTarget, totalActual };
  }, [regionReps]);

  const pts = forecastResult.points;
  const w = 880;
  const h = 280;
  const padL = 62;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const pW = w - padL - padR;
  const pH = h - padT - padB;
  const allVals = pts.flatMap((p) => [p.actual ?? 0, p.upperBound ?? 0, p.target ?? 0]);
  const maxVal = Math.max(...allVals, 1) * 1.1;
  const minVal = Math.min(...pts.map((p) => p.actual ?? p.lowerBound ?? maxVal).filter((v) => v > 0)) * 0.78;
  const range = Math.max(maxVal - minVal, 1);

  const xAt = (idx: number) => padL + (idx / Math.max(pts.length - 1, 1)) * pW;
  const yAt = (val: number) => padT + pH - ((val - minVal) / range) * pH;

  const actualPts = pts
    .map((p, i) => (p.actual !== null ? `${xAt(i)},${yAt(p.actual)}` : null))
    .filter(Boolean)
    .join(' ');

  const targetPts = pts
    .map((p, i) => (p.target !== null ? `${xAt(i)},${yAt(p.target)}` : null))
    .filter(Boolean)
    .join(' ');

  let lastActualIdx = -1;
  for (let i = pts.length - 1; i >= 0; i--) {
    if (pts[i].actual !== null) {
      lastActualIdx = i;
      break;
    }
  }
  const forecastLinePts = pts
    .map((p, i) => {
      if (i === lastActualIdx && p.actual !== null) return `${xAt(i)},${yAt(p.actual)}`;
      if (p.forecast !== null) return `${xAt(i)},${yAt(p.forecast)}`;
      return null;
    })
    .filter(Boolean)
    .join(' ');

  const bandUpper = pts
    .map((p, i) => {
      if (i === lastActualIdx && p.actual !== null) return `${xAt(i)},${yAt(p.actual)}`;
      if (p.upperBound !== null) return `${xAt(i)},${yAt(p.upperBound)}`;
      return null;
    })
    .filter(Boolean);
  const bandLower = [...pts]
    .map((p, i) => {
      if (i === lastActualIdx && p.actual !== null) return `${xAt(i)},${yAt(p.actual)}`;
      if (p.lowerBound !== null) return `${xAt(i)},${yAt(p.lowerBound)}`;
      return null;
    })
    .filter(Boolean)
    .reverse();
  const bandPolygon = [...bandUpper, ...bandLower].join(' ');

  const activePoint = hoverIdx !== null ? pts[hoverIdx] : pts[pts.length - 1];

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-[#16324F] dark:text-[#D4B47C]">Additive Holt-Winters Forecast</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>12-Month Seasonality</span>
          </div>
          <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg self-start">
            {([80, 95] as const).map((ci) => (
              <button
                key={ci}
                type="button"
                onClick={() => setConfidence(ci)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  confidence === ci
                    ? 'bg-white dark:bg-[#16324F] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {ci}% CI Band
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-700/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <label className="space-y-1.5">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                Level (α)
              </span>
              <span className="font-mono text-slate-900 dark:text-white tabular-nums">{alpha.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.10"
              max="0.70"
              step="0.05"
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
              className="w-full accent-[#16324F] dark:accent-[#B08D57]"
            />
          </label>

          <label className="space-y-1.5">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-medium">
              <span>Trend (β)</span>
              <span className="font-mono text-slate-900 dark:text-white tabular-nums">{beta.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.50"
              step="0.05"
              value={beta}
              onChange={(e) => setBeta(Number(e.target.value))}
              className="w-full accent-[#16324F] dark:accent-[#B08D57]"
            />
          </label>

          <label className="space-y-1.5">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-medium">
              <span>Seasonal (γ)</span>
              <span className="font-mono text-slate-900 dark:text-white tabular-nums">{gamma.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.60"
              step="0.05"
              value={gamma}
              onChange={(e) => setGamma(Number(e.target.value))}
              className="w-full accent-[#16324F] dark:accent-[#B08D57]"
            />
          </label>

          <label className="space-y-1.5">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-medium">
              <span>Horizon</span>
              <span className="font-mono text-slate-900 dark:text-white tabular-nums">{horizon} Months</span>
            </div>
            <input
              type="range"
              min="3"
              max="12"
              step="3"
              value={horizon}
              onChange={(e) => setHorizon(Number(e.target.value))}
              className="w-full accent-[#16324F] dark:accent-[#B08D57]"
            />
          </label>
        </div>
      </div>

      {/* 4-column Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Next-Quarter Forecast</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatINR(forecastResult.nextQuarterForecast)}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            Target: {formatINR(forecastResult.nextQuarterTarget)}
          </p>
        </div>

        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Projected Attainment</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {forecastResult.projectedAttainmentPct.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Status: {forecastResult.projectedAttainmentPct >= 100 ? 'On/Above Target' : 'At Risk'}
          </p>
        </div>

        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">6M Backtest MAPE</p>
          <p className="mt-1.5 text-2xl font-bold text-[#16324F] dark:text-[#D4B47C] tabular-nums">
            {forecastResult.mapePct.toFixed(2)}%
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            MAE: {formatINR(forecastResult.mae)}
          </p>
        </div>

        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">FY26 Actual vs Target</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {((waterfallData.totalActual / (waterfallData.totalTarget || 1)) * 100).toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            Variance: {formatINR(waterfallData.totalActual - waterfallData.totalTarget)}
          </p>
        </div>
      </div>

      {/* Forecast SVG */}
      <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Historical Sales &amp; {horizon}-Month Projection
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dark line: Actual · Dashed: Target · Gold line &amp; band: Forecast ± {confidence}% CI.
            </p>
          </div>
          {activePoint && (
            <div className="flex flex-wrap items-center gap-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 tabular-nums">
              <span className="font-semibold text-slate-900 dark:text-white">{activePoint.label}</span>
              {activePoint.actual !== null && <span className="text-slate-700 dark:text-slate-300">Actual: {formatINR(activePoint.actual)}</span>}
              {activePoint.forecast !== null && (
                <span className="text-[#8A6A38] dark:text-[#D4B47C] font-medium">Forecast: {formatINR(activePoint.forecast)}</span>
              )}
            </div>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[540px] h-auto" role="img" aria-label="Sales Forecast Chart">
            {[0, 0.33, 0.66, 1].map((t) => {
              const val = minVal + range * t;
              const yPos = yAt(val);
              return (
                <g key={t}>
                  <line x1={padL} x2={w - padR} y1={yPos} y2={yPos} stroke="currentColor" className="text-slate-200 dark:text-slate-700" strokeWidth="1" />
                  <text x={padL - 8} y={yPos + 4} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                    {formatINR(val)}
                  </text>
                </g>
              );
            })}

            {bandPolygon && <polygon points={bandPolygon} fill="#B08D57" opacity="0.20" />}
            <polyline fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" points={targetPts} />
            <polyline fill="none" stroke="currentColor" className="text-[#16324F] dark:text-slate-200" strokeWidth="2.25" points={actualPts} />
            <polyline fill="none" stroke="#B08D57" strokeWidth="2.5" points={forecastLinePts} />

            {pts.map((p, i) => {
              const cx = xAt(i);
              const val = p.actual ?? p.forecast ?? minVal;
              const cy = yAt(val);
              return (
                <g
                  key={p.yearMonth}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                  className="cursor-pointer"
                >
                  <rect x={cx - 8} y={padT} width={16} height={pH} fill="transparent" />
                  {hoverIdx === i && (
                    <circle cx={cx} cy={cy} r={4.5} fill={p.forecast !== null ? '#B08D57' : '#16324F'} stroke="#fff" strokeWidth="1.5" />
                  )}
                  {i % 4 === 0 && (
                    <text x={cx} y={h - 10} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">
                      {p.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Waterfall + Rep Scorecard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Target-to-Actual Variance Waterfall</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Bridges quota ({formatINR(waterfallData.totalTarget)}) to actuals ({formatINR(waterfallData.totalActual)}).
          </p>

          <svg viewBox="0 0 520 230" className="w-full h-auto" role="img" aria-label="Target Variance Waterfall Chart">
            {(() => {
              const maxWf = Math.max(...waterfallData.steps.map((s) => Math.max(s.start, s.end)), 1) * 1.12;
              const chartBot = 190;
              const chartTop = 20;
              const wfH = chartBot - chartTop;
              const slot = 460 / waterfallData.steps.length;

              return waterfallData.steps.map((step, i) => {
                const topVal = Math.max(step.start, step.end);
                const botVal = Math.min(step.start, step.end);
                const yTop = chartBot - (topVal / maxWf) * wfH;
                const yBot = chartBot - (botVal / maxWf) * wfH;
                const bH = Math.max(3, yBot - yTop);
                const x = 40 + i * slot + slot * 0.18;
                const bW = slot * 0.64;
                const fill =
                  step.kind === 'total' ? '#16324F' : step.kind === 'pos' ? '#16a34a' : '#dc2626';

                return (
                  <g key={step.label}>
                    <rect x={x} y={yTop} width={bW} height={bH} rx={2} fill={fill} className={step.kind === 'total' ? 'dark:fill-slate-400' : ''} />
                    <text x={x + bW / 2} y={yTop - 5} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[9px] font-mono">
                      {step.kind === 'total'
                        ? formatINR(step.end)
                        : `${step.delta >= 0 ? '+' : ''}${formatINR(step.delta)}`}
                    </text>
                    <text x={x + bW / 2} y={210} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-medium">
                      {step.label}
                    </text>
                  </g>
                );
              });
            })()}
          </svg>
        </div>

        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Regional Sales Rep Attainment</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[440px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-2.5 px-4">Rep</th>
                  <th className="py-2.5 px-3">Region</th>
                  <th className="py-2.5 px-3 text-right">Actual</th>
                  <th className="py-2.5 px-3 text-right">Attain %</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs tabular-nums">
                {regionReps.map((r) => {
                  const pct = (r.actual / (r.target || 1)) * 100;
                  const status = pct >= 100 ? 'On/Above Target' : pct >= 90 ? 'At Risk' : 'Off Track';
                  const statusColor =
                    pct >= 100
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : pct >= 90
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-rose-700 dark:text-rose-400';
                  return (
                    <tr key={r.rep} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-white">{r.rep}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{r.region}</td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-900 dark:text-white">{formatINR(r.actual)}</td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900 dark:text-white">{pct.toFixed(1)}%</td>
                      <td className={`py-2.5 px-4 text-right font-semibold whitespace-nowrap ${statusColor}`}>{status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
