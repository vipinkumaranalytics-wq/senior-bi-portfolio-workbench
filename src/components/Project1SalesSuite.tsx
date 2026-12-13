import { useMemo, useState } from 'react';
import { Download, Filter, Lock, RotateCcw } from 'lucide-react';
import {
  computeMonthlyMetrics,
  computePareto,
  formatINR,
  generateSalesCSV,
  getSalesFactDataset,
  type CategoryName,
  type RegionName,
} from '../data/biDataEngine';
import { REPO_BLUEPRINTS } from '../data/repoBlueprints';

type PageTab = 'exec' | 'drilldown' | 'pareto' | 'model';
type RlsRole = 'VP (All Regions)' | 'West Manager' | 'North Manager' | 'South Manager' | 'East Manager';

const RLS_MAP: Record<RlsRole, RegionName | null> = {
  'VP (All Regions)': null,
  'West Manager': 'West',
  'North Manager': 'North',
  'South Manager': 'South',
  'East Manager': 'East',
};

const CATEGORIES: Array<'All' | CategoryName> = [
  'All',
  'Industrial Valves',
  'Precision Bearings',
  'Hydraulic Pumps',
  'Control Modules',
  'Seals & Gaskets',
];

export function Project1SalesSuite() {
  const allRows = useMemo(() => getSalesFactDataset(), []);
  const [activePage, setActivePage] = useState<PageTab>('exec');
  const [yearFilter, setYearFilter] = useState<'All' | '2024' | '2025' | '2026'>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CategoryName>('All');
  const [rlsRole, setRlsRole] = useState<RlsRole>('VP (All Regions)');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [selectedDrillKey, setSelectedDrillKey] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    const rlsRegion = RLS_MAP[rlsRole];
    return allRows.filter((r) => {
      if (rlsRegion && r.region !== rlsRegion) return false;
      if (yearFilter !== 'All' && String(r.year) !== yearFilter) return false;
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      return true;
    });
  }, [allRows, rlsRole, yearFilter, categoryFilter]);

  const monthly = useMemo(() => computeMonthlyMetrics(filteredRows), [filteredRows]);
  const pareto = useMemo(() => computePareto(filteredRows), [filteredRows]);

  const totals = useMemo(() => {
    let sales = 0;
    let margin = 0;
    let returns = 0;
    let units = 0;
    let rejectedUnits = 0;
    let rejectionValue = 0;
    for (const r of filteredRows) {
      sales += r.netAmount;
      margin += r.grossMargin;
      returns += r.returnAmount;
      units += r.unitsSold;
      rejectedUnits += r.rejectedUnits;
      rejectionValue += r.rejectionValue;
    }
    const returnPct = sales > 0 ? (returns / sales) * 100 : 0;
    const rejectionRate = units > 0 ? (rejectedUnits / units) * 100 : 0;
    const marginPct = sales > 0 ? (margin / sales) * 100 : 0;
    const lastWithYoY = [...monthly].reverse().find((m) => m.yoyPct !== null);
    return {
      sales,
      margin,
      marginPct,
      returns,
      returnPct,
      units,
      rejectedUnits,
      rejectionValue,
      rejectionRate,
      latestYoY: lastWithYoY?.yoyPct ?? null,
    };
  }, [filteredRows, monthly]);

  const regionalBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { region: RegionName; category: CategoryName; sales: number; returns: number; units: number; rejectedUnits: number }
    >();
    for (const r of filteredRows) {
      const key = `${r.region}::${r.category}`;
      const prev = map.get(key) ?? {
        region: r.region,
        category: r.category,
        sales: 0,
        returns: 0,
        units: 0,
        rejectedUnits: 0,
      };
      prev.sales += r.netAmount;
      prev.returns += r.returnAmount;
      prev.units += r.unitsSold;
      prev.rejectedUnits += r.rejectedUnits;
      map.set(key, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.sales - a.sales);
  }, [filteredRows]);

  const drillthroughCustomers = useMemo(() => {
    const [selReg, selCat] = selectedDrillKey ? selectedDrillKey.split('::') : [null, null];
    const subset = selReg
      ? filteredRows.filter((r) => r.region === selReg && r.category === selCat)
      : filteredRows;

    const custMap = new Map<
      string,
      { id: string; name: string; region: RegionName; sales: number; returns: number; rejectedUnits: number; orders: number }
    >();
    for (const r of subset) {
      const prev = custMap.get(r.customerId) ?? {
        id: r.customerId,
        name: r.customerName,
        region: r.region,
        sales: 0,
        returns: 0,
        rejectedUnits: 0,
        orders: 0,
      };
      prev.sales += r.netAmount;
      prev.returns += r.returnAmount;
      prev.rejectedUnits += r.rejectedUnits;
      prev.orders += 1;
      custMap.set(r.customerId, prev);
    }
    return Array.from(custMap.values()).sort((a, b) => b.sales - a.sales).slice(0, 8);
  }, [filteredRows, selectedDrillKey]);

  const plantBreakdown = useMemo(() => {
    const map = new Map<string, { plant: string; sales: number; returns: number; rejectedUnits: number; rejectionValue: number }>();
    for (const r of filteredRows) {
      const prev = map.get(r.plant) ?? { plant: r.plant, sales: 0, returns: 0, rejectedUnits: 0, rejectionValue: 0 };
      prev.sales += r.netAmount;
      prev.returns += r.returnAmount;
      prev.rejectedUnits += r.rejectedUnits;
      prev.rejectionValue += r.rejectionValue;
      map.set(r.plant, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.rejectionValue - a.rejectionValue);
  }, [filteredRows]);

  const handleDownloadCSV = () => {
    const csv = generateSalesCSV(filteredRows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `synthetic_sales_returns_${yearFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadGeneratorPy = () => {
    const script = REPO_BLUEPRINTS[0].files.find((f) => f.path.endsWith('generate_synthetic_data.py'))?.content ?? '';
    const blob = new Blob([script], { type: 'text/x-python;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generate_synthetic_data.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetFilters = () => {
    setYearFilter('All');
    setCategoryFilter('All');
    setRlsRole('VP (All Regions)');
    setSelectedDrillKey(null);
  };

  const chartW = 860;
  const chartH = 260;
  const padL = 56;
  const padR = 48;
  const padT = 20;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxSales = Math.max(...monthly.map((m) => m.sales), 1) * 1.12;
  const maxRetPct = Math.max(...monthly.map((m) => m.returnPct), 12) * 1.15;

  const activeHover = hoveredMonthIdx !== null ? monthly[hoveredMonthIdx] : monthly[monthly.length - 1];

  return (
    <div className="space-y-5">
      {/* Slicers & Actions */}
      <div className="portfolio-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="text-xs text-[var(--text-muted)] tabular-nums">
            <span className="font-semibold text-[var(--accent-gold-ink)]">Interactive Star-Schema Explorer</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{filteredRows.length.toLocaleString()} synthetic rows active</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B1B2E] bg-[#D4A95F] hover:bg-[#dfb975] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-secondary)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Sample CSV</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadGeneratorPy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Python Generator (.py)</span>
            </button>
          </div>
        </div>

        {/* Slicers */}
        <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span className="text-xs font-medium text-[var(--text-muted)]">Year:</span>
            <div className="inline-flex items-center p-0.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg">
              {(['All', '2024', '2025', '2026'] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setYearFilter(yr)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    yearFilter === yr
                      ? 'bg-[#D4A95F] text-[#0B1B2E]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="p1-category" className="text-xs font-medium text-[var(--text-muted)]">
              Category:
            </label>
            <select
              id="p1-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | CategoryName)}
              className="px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <label htmlFor="p1-rls" className="text-xs font-medium text-[var(--text-muted)]">
              RLS Role:
            </label>
            <select
              id="p1-rls"
              value={rlsRole}
              onChange={(e) => setRlsRole(e.target.value as RlsRole)}
              className="px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
            >
              {(Object.keys(RLS_MAP) as RlsRole[]).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sub-page tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border-subtle)]">
          {(
            [
              ['exec', 'Executive Summary'],
              ['drilldown', 'Sales Drilldown'],
              ['pareto', 'Rejections Pareto'],
              ['model', 'Star Schema & RLS'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActivePage(id)}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === id
                  ? 'border-[var(--accent-gold)] text-[var(--accent-gold-ink)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Page 1: Executive Summary */}
      {activePage === 'exec' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="portfolio-card p-4 sm:p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Synthetic Net Sales</p>
              <p className="mt-1.5 text-2xl font-bold text-[var(--accent-gold-ink)] tabular-nums">{formatINR(totals.sales)}</p>
              <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
                {totals.units.toLocaleString()} units · Margin {totals.marginPct.toFixed(1)}%
              </p>
            </div>

            <div className="portfolio-card p-4 sm:p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Sample Return Rate</p>
              <p className="mt-1.5 text-2xl font-bold text-amber-600 dark:text-amber-300 tabular-nums">{totals.returnPct.toFixed(2)}%</p>
              <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
                {formatINR(totals.returns)} return value
              </p>
            </div>

            <div className="portfolio-card p-4 sm:p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Sample Rejection Rate</p>
              <p className="mt-1.5 text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">{totals.rejectionRate.toFixed(2)}%</p>
              <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
                {totals.rejectedUnits.toLocaleString()} units ({formatINR(totals.rejectionValue)})
              </p>
            </div>

            <div className="portfolio-card p-4 sm:p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Latest YoY Growth</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {totals.latestYoY !== null ? `+${totals.latestYoY.toFixed(1)}%` : 'Base Year'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {RLS_MAP[rlsRole] ? `RLS Scoped: ${RLS_MAP[rlsRole]}` : 'All Regions View'}
              </p>
            </div>
          </div>

          <div className="portfolio-card p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Monthly Net Sales vs. Return Rate Trend
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Blue/navy bars show Net Sales; gold curve tracks Return %. Hover bars to inspect values.
                </p>
              </div>
              {activeHover && (
                <div className="flex flex-wrap items-center gap-2.5 text-xs bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 tabular-nums shadow-sm">
                  <span className="font-semibold text-[var(--text-primary)]">{activeHover.label}</span>
                  <span className="text-[var(--accent-secondary)] font-medium">Sales: {formatINR(activeHover.sales)}</span>
                  <span className="text-[var(--accent-gold-ink)] font-medium">Return: {activeHover.returnPct.toFixed(2)}%</span>
                </div>
              )}
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[540px] h-auto" role="img" aria-label="Monthly Net Sales and Return Rate Combo Chart">
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const yPos = padT + plotH * (1 - t);
                  const val = maxSales * t;
                  return (
                    <g key={t}>
                      <line x1={padL} x2={chartW - padR} y1={yPos} y2={yPos} stroke="currentColor" className="text-slate-900/10 dark:text-white/10" strokeWidth="1" />
                      <text x={padL - 8} y={yPos + 4} textAnchor="end" className="fill-[#4A6078] dark:fill-[#9FB0C3] text-[10px] font-mono">
                        {formatINR(val)}
                      </text>
                    </g>
                  );
                })}

                {monthly.map((m, idx) => {
                  const barSlot = plotW / Math.max(monthly.length, 1);
                  const barW = Math.max(4, barSlot * 0.62);
                  const x = padL + idx * barSlot + (barSlot - barW) / 2;
                  const barH = (m.sales / maxSales) * plotH;
                  const y = padT + plotH - barH;
                  const isHovered = hoveredMonthIdx === idx;
                  return (
                    <g
                      key={m.yearMonth}
                      onMouseEnter={() => setHoveredMonthIdx(idx)}
                      onMouseLeave={() => setHoveredMonthIdx(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={Math.max(1, barH)}
                        rx={2}
                        className={isHovered ? 'fill-[#B08D57] dark:fill-[#D4A95F]' : 'fill-[#1E4773] dark:fill-[#3886C4]'}
                        opacity={isHovered ? 1 : 0.88}
                      />
                      {(monthly.length <= 12 || idx % 3 === 0) && (
                        <text
                          x={x + barW / 2}
                          y={chartH - 10}
                          textAnchor="middle"
                          className="fill-[#4A6078] dark:fill-[#9FB0C3] text-[10px] font-mono"
                        >
                          {m.label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {monthly.length > 1 && (
                  <polyline
                    fill="none"
                    className="stroke-[#B08D57] dark:stroke-[#D4A95F]"
                    strokeWidth="2.5"
                    points={monthly
                      .map((m, idx) => {
                        const barSlot = plotW / monthly.length;
                        const cx = padL + idx * barSlot + barSlot / 2;
                        const cy = padT + plotH - (m.returnPct / maxRetPct) * plotH;
                        return `${cx},${cy}`;
                      })
                      .join(' ')}
                  />
                )}

                {[0, 0.5, 1].map((t) => {
                  const yPos = padT + plotH * (1 - t);
                  return (
                    <text
                      key={t}
                      x={chartW - padR + 8}
                      y={yPos + 4}
                      textAnchor="start"
                      className="fill-[#876837] dark:fill-[#D4A95F] text-[10px] font-mono"
                    >
                      {(maxRetPct * t).toFixed(1)}%
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Page 2: Sales Drilldown */}
      {activePage === 'drilldown' && (
        <div className="space-y-5">
          <div className="portfolio-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Region × Category Matrix</h3>
                <p className="text-xs text-[var(--text-muted)]">Select a row to drillthrough to customer accounts below.</p>
              </div>
              {selectedDrillKey && (
                <button
                  type="button"
                  onClick={() => setSelectedDrillKey(null)}
                  className="text-xs font-semibold text-[var(--accent-gold-ink)] hover:underline cursor-pointer shrink-0"
                >
                  Clear Selection
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)]">
                    <th className="py-3 px-5">Region</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Net Sales</th>
                    <th className="py-3 px-4 text-right">Units</th>
                    <th className="py-3 px-4 text-right">Returns</th>
                    <th className="py-3 px-4 text-right">Return %</th>
                    <th className="py-3 px-5 text-right">Rejected Units</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-sm tabular-nums">
                  {regionalBreakdown.map((row) => {
                    const key = `${row.region}::${row.category}`;
                    const retPct = row.sales > 0 ? (row.returns / row.sales) * 100 : 0;
                    const isSelected = selectedDrillKey === key;
                    return (
                      <tr
                        key={key}
                        onClick={() => setSelectedDrillKey(isSelected ? null : key)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[var(--accent-gold-bg)]' : 'hover:bg-[var(--bg-elevated)]/60'
                        }`}
                      >
                        <td className="py-2.5 px-5 font-medium text-[var(--text-primary)]">{row.region}</td>
                        <td className="py-2.5 px-4 text-[var(--text-muted)]">{row.category}</td>
                        <td className="py-2.5 px-4 text-right font-medium text-[var(--text-primary)]">{formatINR(row.sales)}</td>
                        <td className="py-2.5 px-4 text-right text-[var(--text-muted)]">{row.units.toLocaleString()}</td>
                        <td className="py-2.5 px-4 text-right text-[var(--text-muted)]">{formatINR(row.returns)}</td>
                        <td className="py-2.5 px-4 text-right font-medium">
                          <span className={retPct >= 10 ? 'text-rose-600 dark:text-rose-400' : retPct >= 7 ? 'text-amber-600 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-400'}>
                            {retPct.toFixed(2)}%
                          </span>
                        </td>
                        <td className="py-2.5 px-5 text-right text-[var(--text-muted)]">{row.rejectedUnits.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="portfolio-card overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[var(--border-subtle)]">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Customer Drillthrough {selectedDrillKey ? `— ${selectedDrillKey.replace('::', ' / ')}` : '— Top Accounts'}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)]">
                    <th className="py-2.5 px-5">Customer ID</th>
                    <th className="py-2.5 px-4">Account Name</th>
                    <th className="py-2.5 px-4">Region</th>
                    <th className="py-2.5 px-4 text-right">Orders</th>
                    <th className="py-2.5 px-4 text-right">Net Sales</th>
                    <th className="py-2.5 px-5 text-right">Return %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-sm tabular-nums">
                  {drillthroughCustomers.map((c) => {
                    const rPct = c.sales > 0 ? (c.returns / c.sales) * 100 : 0;
                    return (
                      <tr key={c.id} className="hover:bg-[var(--bg-elevated)]/60">
                        <td className="py-2.5 px-5 font-mono text-xs text-[var(--text-muted)]">{c.id}</td>
                        <td className="py-2.5 px-4 font-medium text-[var(--text-primary)]">{c.name}</td>
                        <td className="py-2.5 px-4 text-[var(--text-muted)]">{c.region}</td>
                        <td className="py-2.5 px-4 text-right text-[var(--text-muted)]">{c.orders}</td>
                        <td className="py-2.5 px-4 text-right font-medium text-[var(--text-primary)]">{formatINR(c.sales)}</td>
                        <td className="py-2.5 px-5 text-right font-medium text-[var(--accent-gold-ink)]">{rPct.toFixed(2)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Page 3: Pareto */}
      {activePage === 'pareto' && (
        <div className="space-y-5">
          <div className="portfolio-card p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Rejection Reason Code Pareto (80/20 Analysis)
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Cumulative distribution of rejected units across synthetic defect reason codes.
                </p>
              </div>
              {pareto.length >= 3 && (
                <div className="text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-1.5 rounded-lg tabular-nums">
                  Top 3 reasons = {pareto[2].cumPct.toFixed(1)}% of rejected units
                </div>
              )}
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 760 250" className="w-full min-w-[520px] h-auto" role="img" aria-label="Pareto Chart of Rejection Reasons">
                <line
                  x1={56}
                  x2={708}
                  y1={20 + 185 * (1 - 0.8)}
                  y2={20 + 185 * (1 - 0.8)}
                  stroke="#EF4444"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                  opacity="0.75"
                />
                <text x={712} y={24 + 185 * (1 - 0.8)} className="fill-rose-600 dark:fill-rose-400 text-[10px] font-mono">
                  80%
                </text>

                {(() => {
                  const maxCnt = Math.max(...pareto.map((p) => p.count), 1) * 1.15;
                  const pW = 652;
                  const pH = 185;
                  const slot = pW / Math.max(pareto.length, 1);

                  return (
                    <>
                      {pareto.map((item, idx) => {
                        const bW = Math.min(72, slot * 0.56);
                        const x = 56 + idx * slot + (slot - bW) / 2;
                        const bH = (item.count / maxCnt) * pH;
                        const y = 20 + pH - bH;
                        return (
                          <g key={item.reasonCode}>
                            <rect x={x} y={y} width={bW} height={bH} rx={3} className="fill-[#1E4773] dark:fill-[#3886C4]" />
                            <text x={x + bW / 2} y={y - 5} textAnchor="middle" className="fill-[#4A6078] dark:fill-[#E8EEF5] text-[10px] font-mono">
                              {item.count.toLocaleString()}
                            </text>
                            <text x={x + bW / 2} y={225} textAnchor="middle" className="fill-[#4A6078] dark:fill-[#9FB0C3] text-[10px] font-mono">
                              {item.reasonCode}
                            </text>
                          </g>
                        );
                      })}

                      {pareto.length > 1 && (
                        <polyline
                          fill="none"
                          className="stroke-[#B08D57] dark:stroke-[#D4A95F]"
                          strokeWidth="2.5"
                          points={pareto
                            .map((item, idx) => {
                              const cx = 56 + idx * slot + slot / 2;
                              const cy = 20 + pH - (item.cumPct / 100) * pH;
                              return `${cx},${cy}`;
                            })
                            .join(' ')}
                        />
                      )}

                      {pareto.map((item, idx) => {
                        const cx = 56 + idx * slot + slot / 2;
                        const cy = 20 + pH - (item.cumPct / 100) * pH;
                        return (
                          <g key={`dot-${item.reasonCode}`}>
                            <circle cx={cx} cy={cy} r={4} className="fill-[#B08D57] dark:fill-[#D4A95F]" stroke="#0B1B2E" strokeWidth="1.5" />
                            <text x={cx} y={cy - 9} textAnchor="middle" className="fill-[#876837] dark:fill-[#D4A95F] text-[10px] font-mono font-semibold">
                              {item.cumPct.toFixed(0)}%
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="portfolio-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[var(--border-subtle)]">
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">Reason Code Breakdown</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[420px]">
                  <thead>
                    <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)]">
                      <th className="py-2.5 px-4">Code</th>
                      <th className="py-2.5 px-3">Reason</th>
                      <th className="py-2.5 px-3 text-right">Units</th>
                      <th className="py-2.5 px-4 text-right">Cum %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-xs tabular-nums">
                    {pareto.map((p) => (
                      <tr key={p.reasonCode}>
                        <td className="py-2.5 px-4 font-mono font-semibold text-[var(--text-primary)]">{p.reasonCode}</td>
                        <td className="py-2.5 px-3 text-[var(--text-muted)]">{p.reasonLabel}</td>
                        <td className="py-2.5 px-3 text-right text-[var(--text-muted)]">{p.count.toLocaleString()}</td>
                        <td className="py-2.5 px-4 text-right font-semibold text-[var(--accent-gold-ink)]">{p.cumPct.toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="portfolio-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[var(--border-subtle)]">
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">Plant Quality Summary</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[420px]">
                  <thead>
                    <tr className="bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-muted)]">
                      <th className="py-2.5 px-4">Facility</th>
                      <th className="py-2.5 px-3 text-right">Net Sales</th>
                      <th className="py-2.5 px-3 text-right">Rejected Units</th>
                      <th className="py-2.5 px-4 text-right">Rejection Loss</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-xs tabular-nums">
                    {plantBreakdown.map((pl) => (
                      <tr key={pl.plant}>
                        <td className="py-2.5 px-4 font-medium text-[var(--text-primary)]">{pl.plant}</td>
                        <td className="py-2.5 px-3 text-right text-[var(--text-muted)]">{formatINR(pl.sales)}</td>
                        <td className="py-2.5 px-3 text-right text-[var(--text-muted)]">{pl.rejectedUnits.toLocaleString()}</td>
                        <td className="py-2.5 px-4 text-right font-semibold text-rose-600 dark:text-rose-400">{formatINR(pl.rejectionValue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Page 4: Star Schema & RLS */}
      {activePage === 'model' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 portfolio-card p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Star Schema Architecture (3 Facts · 5 Dimensions)</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Single-direction 1-to-Many relationships prevent bidirectional ambiguity and optimize VertiPaq compression.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="space-y-3">
                {[
                  { name: 'dim_date', cols: 'date_key (PK), full_date, year, quarter, month_num, year_month' },
                  { name: 'dim_product', cols: 'product_key (PK), product_id, product_name, category' },
                  { name: 'dim_customer', cols: 'customer_key (PK), customer_id, customer_name, segment_tier' },
                ].map((dim) => (
                  <div key={dim.name} className="border border-[var(--border-subtle)] rounded-xl p-3 bg-[var(--bg-elevated)]">
                    <div className="font-mono font-semibold text-[var(--accent-secondary)]">{dim.name} (1)</div>
                    <p className="mt-1 text-[var(--text-muted)]">{dim.cols}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {[
                  { name: 'fact_sales', cols: 'sales_id (PK), order_id, date_key, product_key, customer_key, region_key, plant_key, net_amount' },
                  { name: 'fact_returns', cols: 'return_id (PK), sales_id (FK), date_key, product_key, return_amount, reason_code' },
                  { name: 'fact_rejections', cols: 'rejection_id (PK), sales_id (FK), date_key, plant_key, rejected_units, reason_code' },
                ].map((fact) => (
                  <div key={fact.name} className="border border-[var(--accent-gold)]/45 rounded-xl p-3 bg-[var(--accent-gold-bg)]">
                    <div className="font-mono font-semibold text-[var(--text-primary)]">{fact.name} (*)</div>
                    <p className="mt-1 text-[var(--text-muted)]">{fact.cols}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {[
                  { name: 'dim_region', cols: 'region_key (PK), region_name, region_manager_email' },
                  { name: 'dim_plant', cols: 'plant_key (PK), plant_name, region_key (FK)' },
                  { name: '_Measures', cols: 'Total Sales, Return %, YoY %, MoM %, Rolling 3M Avg' },
                ].map((dim) => (
                  <div key={dim.name} className="border border-[var(--border-subtle)] rounded-xl p-3 bg-[var(--bg-elevated)]">
                    <div className="font-mono font-semibold text-[var(--accent-secondary)]">{dim.name}</div>
                    <p className="mt-1 text-[var(--text-muted)]">{dim.cols}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="portfolio-card p-5 space-y-4 text-xs text-[var(--text-muted)]">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Model Governance Notes</h3>
            <div>
              <p className="font-semibold text-[var(--text-primary)]">1. Row-Level Security (RLS)</p>
              <p className="mt-1">Applied on <code className="font-mono text-[var(--accent-gold-ink)]">dim_region</code> so filters propagate cleanly to all three fact tables:</p>
              <pre className="mt-2 p-2.5 bg-[#081423] text-[#E8EEF5] border border-white/10 rounded-lg font-mono text-[11px] overflow-x-auto">
                [region_manager_email] = USERPRINCIPALNAME()
              </pre>
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <p className="font-semibold text-[var(--text-primary)]">2. Grain Reconciliation</p>
              <p className="mt-1">Order-line sales are linked by <code className="font-mono text-[var(--accent-secondary)]">sales_id</code> to partial returns and plant inspections without many-to-many revenue inflation.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
