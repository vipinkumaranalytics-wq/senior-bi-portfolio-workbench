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

    // Latest YoY from monthly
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

  // Regional x Category Matrix for Drilldown page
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

  // Drillthrough customers for selected Region::Category or top overall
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

  // Plant quality aggregation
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
    a.download = `sales_returns_rejections_${yearFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetFilters = () => {
    setYearFilter('All');
    setCategoryFilter('All');
    setRlsRole('VP (All Regions)');
    setSelectedDrillKey(null);
  };

  // Combo SVG chart geometry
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
    <div className="space-y-6">
      {/* Header & Slicer Toolbar */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Project 01 · Interactive Power BI Mirror</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{filteredRows.length.toLocaleString()} fact rows active</span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              Enterprise Sales, Returns &amp; Rejections BI Suite
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Slicers</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Synthetic CSV</span>
            </button>
          </div>
        </div>

        {/* Slicers Row */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-medium text-slate-600">Fiscal Year:</span>
            <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg">
              {(['All', '2024', '2025', '2026'] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setYearFilter(yr)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    yearFilter === yr ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="p1-category" className="text-xs font-medium text-slate-600">
              Category:
            </label>
            <select
              id="p1-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | CategoryName)}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <label htmlFor="p1-rls" className="text-xs font-medium text-slate-600">
              View As (RLS Role):
            </label>
            <select
              id="p1-rls"
              value={rlsRole}
              onChange={(e) => setRlsRole(e.target.value as RlsRole)}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {(Object.keys(RLS_MAP) as RlsRole[]).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Report Page Navigation */}
        <div className="mt-4 flex flex-wrap items-center gap-1 border-b border-slate-200">
          {(
            [
              ['exec', 'Executive Summary'],
              ['drilldown', 'Sales & Customer Drilldown'],
              ['pareto', 'Returns & Rejections Pareto'],
              ['model', 'Star Schema & Performance'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActivePage(id)}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Page 1: Executive Summary */}
      {activePage === 'exec' && (
        <div className="space-y-6">
          {/* 4-column KPI strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Total Net Sales</p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">{formatINR(totals.sales)}</p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {totals.units.toLocaleString()} units · Margin {totals.marginPct.toFixed(1)}%
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Return Value &amp; Rate</p>
              <p className="mt-1.5 text-2xl font-bold text-amber-700 tabular-nums">{totals.returnPct.toFixed(2)}%</p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {formatINR(totals.returns)} eroded revenue
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Plant Rejection Rate</p>
              <p className="mt-1.5 text-2xl font-bold text-rose-700 tabular-nums">{totals.rejectionRate.toFixed(2)}%</p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {totals.rejectedUnits.toLocaleString()} units ({formatINR(totals.rejectionValue)})
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Latest YoY Sales Growth</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 tabular-nums">
                {totals.latestYoY !== null ? `+${totals.latestYoY.toFixed(1)}%` : 'Base Year'}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {RLS_MAP[rlsRole] ? `RLS Scoped: ${RLS_MAP[rlsRole]} Region` : 'Enterprise Unfiltered View'}
              </p>
            </div>
          </div>

          {/* Combo Chart: Monthly Sales & Return % */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Monthly Net Sales vs. Return Rate Trend
                </h2>
                <p className="text-xs text-slate-500">
                  Bars represent Net Sales (₹); amber curve tracks Return % (`[Total Returns] / [Total Sales]`). Hover bars to inspect SQL/DAX window metrics.
                </p>
              </div>
              {activeHover && (
                <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 tabular-nums">
                  <span className="font-semibold text-slate-900">{activeHover.label}</span>
                  <span className="text-slate-600">Sales: {formatINR(activeHover.sales)}</span>
                  <span className="text-amber-700 font-medium">Return: {activeHover.returnPct.toFixed(2)}%</span>
                  <span className="text-blue-700">3M Avg: {formatINR(activeHover.rolling3mAvg)}</span>
                </div>
              )}
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[640px] h-auto" role="img" aria-label="Monthly Net Sales and Return Rate Combo Chart">
                {/* Horizontal gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const yPos = padT + plotH * (1 - t);
                  const val = maxSales * t;
                  return (
                    <g key={t}>
                      <line x1={padL} x2={chartW - padR} y1={yPos} y2={yPos} stroke="#e2e8f0" strokeWidth="1" />
                      <text x={padL - 8} y={yPos + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                        {formatINR(val)}
                      </text>
                    </g>
                  );
                })}

                {/* Bars */}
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
                        fill={isHovered ? '#1d4ed8' : '#3b82f6'}
                        opacity={isHovered ? 1 : 0.85}
                      />
                      {(monthly.length <= 12 || idx % 3 === 0) && (
                        <text
                          x={x + barW / 2}
                          y={chartH - 10}
                          textAnchor="middle"
                          className="fill-slate-500 text-[10px] font-mono"
                        >
                          {m.label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Return % Polyline */}
                {monthly.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="2.25"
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

                {/* Right axis labels for Return % */}
                {[0, 0.5, 1].map((t) => {
                  const yPos = padT + plotH * (1 - t);
                  return (
                    <text
                      key={t}
                      x={chartW - padR + 8}
                      y={yPos + 4}
                      textAnchor="start"
                      className="fill-amber-700 text-[10px] font-mono"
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

      {/* Page 2: Sales & Customer Drilldown */}
      {activePage === 'drilldown' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Region × Category Margin &amp; Return Matrix</h2>
                <p className="text-xs text-slate-500">Click any row to drillthrough to top accounts and return exposure below.</p>
              </div>
              {selectedDrillKey && (
                <button
                  type="button"
                  onClick={() => setSelectedDrillKey(null)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  Clear Drillthrough
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Region</th>
                    <th className="py-3 px-4">Product Category</th>
                    <th className="py-3 px-4 text-right">Net Sales</th>
                    <th className="py-3 px-4 text-right">Units Sold</th>
                    <th className="py-3 px-4 text-right">Returns (₹)</th>
                    <th className="py-3 px-4 text-right">Return %</th>
                    <th className="py-3 px-6 text-right">Rejected Units</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm tabular-nums">
                  {regionalBreakdown.map((row) => {
                    const key = `${row.region}::${row.category}`;
                    const retPct = row.sales > 0 ? (row.returns / row.sales) * 100 : 0;
                    const isSelected = selectedDrillKey === key;
                    return (
                      <tr
                        key={key}
                        onClick={() => setSelectedDrillKey(isSelected ? null : key)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-6 font-medium text-slate-900">{row.region}</td>
                        <td className="py-3 px-4 text-slate-700">{row.category}</td>
                        <td className="py-3 px-4 text-right font-medium text-slate-900">{formatINR(row.sales)}</td>
                        <td className="py-3 px-4 text-right text-slate-600">{row.units.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right text-slate-600">{formatINR(row.returns)}</td>
                        <td className="py-3 px-4 text-right font-medium">
                          <span className={retPct >= 10 ? 'text-rose-700' : retPct >= 7 ? 'text-amber-700' : 'text-emerald-700'}>
                            {retPct.toFixed(2)}%
                          </span>
                        </td>
                        <td className="py-3 px-6 text-right text-slate-700">{row.rejectedUnits.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Customer Drillthrough Panel */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900">
                Customer Drillthrough {selectedDrillKey ? `— ${selectedDrillKey.replace('::', ' / ')}` : '— Top Enterprise Accounts'}
              </h3>
              <p className="text-xs text-slate-500">Identifies high-revenue accounts driving disproportionate return erosion.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-6">Customer ID</th>
                    <th className="py-2.5 px-4">Account Name</th>
                    <th className="py-2.5 px-4">Region</th>
                    <th className="py-2.5 px-4 text-right">Orders</th>
                    <th className="py-2.5 px-4 text-right">Net Sales</th>
                    <th className="py-2.5 px-4 text-right">Return Value</th>
                    <th className="py-2.5 px-6 text-right">Return %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm tabular-nums">
                  {drillthroughCustomers.map((c) => {
                    const rPct = c.sales > 0 ? (c.returns / c.sales) * 100 : 0;
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-6 font-mono text-xs text-slate-500">{c.id}</td>
                        <td className="py-2.5 px-4 font-medium text-slate-900">{c.name}</td>
                        <td className="py-2.5 px-4 text-slate-600">{c.region}</td>
                        <td className="py-2.5 px-4 text-right text-slate-600">{c.orders}</td>
                        <td className="py-2.5 px-4 text-right font-medium text-slate-900">{formatINR(c.sales)}</td>
                        <td className="py-2.5 px-4 text-right text-slate-600">{formatINR(c.returns)}</td>
                        <td className="py-2.5 px-6 text-right font-medium text-amber-700">{rPct.toFixed(2)}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Page 3: Returns & Rejections Pareto */}
      {activePage === 'pareto' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Rejection Reason Code Pareto (80/20 Margin Loss Analysis)
                </h2>
                <p className="text-xs text-slate-500">
                  Computed directly from `fact_rejections` reason codes using cumulative window aggregation.
                </p>
              </div>
              {pareto.length >= 3 && (
                <div className="text-xs font-medium text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg tabular-nums">
                  Top 3 reasons = {pareto[2].cumPct.toFixed(1)}% of rejected units
                </div>
              )}
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 760 250" className="w-full min-w-[580px] h-auto" role="img" aria-label="Pareto Chart of Rejection Reasons">
                {/* 80% threshold */}
                <line
                  x1={56}
                  x2={708}
                  y1={20 + 185 * (1 - 0.8)}
                  y2={20 + 185 * (1 - 0.8)}
                  stroke="#dc2626"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />
                <text x={712} y={24 + 185 * (1 - 0.8)} className="fill-rose-600 text-[10px] font-mono">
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
                            <rect x={x} y={y} width={bW} height={bH} rx={3} fill="#1e293b" />
                            <text x={x + bW / 2} y={y - 5} textAnchor="middle" className="fill-slate-700 text-[10px] font-mono">
                              {item.count.toLocaleString()}
                            </text>
                            <text x={x + bW / 2} y={225} textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">
                              {item.reasonCode}
                            </text>
                          </g>
                        );
                      })}

                      {pareto.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#2563eb"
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
                            <circle cx={cx} cy={cy} r={4} fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
                            <text x={cx} y={cy - 9} textAnchor="middle" className="fill-blue-700 text-[10px] font-mono font-semibold">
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Reason Code Breakdown</h3>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-5">Code</th>
                    <th className="py-2.5 px-3">Reason</th>
                    <th className="py-2.5 px-3 text-right">Units</th>
                    <th className="py-2.5 px-3 text-right">Loss (₹)</th>
                    <th className="py-2.5 px-5 text-right">Cum %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                  {pareto.map((p) => (
                    <tr key={p.reasonCode} className="hover:bg-slate-50">
                      <td className="py-2.5 px-5 font-mono font-semibold text-slate-800">{p.reasonCode}</td>
                      <td className="py-2.5 px-3 text-slate-700">{p.reasonLabel}</td>
                      <td className="py-2.5 px-3 text-right text-slate-700">{p.count.toLocaleString()}</td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-900">{formatINR(p.valueLoss)}</td>
                      <td className="py-2.5 px-5 text-right font-semibold text-blue-700">{p.cumPct.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Manufacturing Plant Quality Summary</h3>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-5">Plant Facility</th>
                    <th className="py-2.5 px-3 text-right">Net Sales</th>
                    <th className="py-2.5 px-3 text-right">Rejected Units</th>
                    <th className="py-2.5 px-5 text-right">Rejection Loss</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                  {plantBreakdown.map((pl) => (
                    <tr key={pl.plant} className="hover:bg-slate-50">
                      <td className="py-2.5 px-5 font-medium text-slate-900">{pl.plant}</td>
                      <td className="py-2.5 px-3 text-right text-slate-700">{formatINR(pl.sales)}</td>
                      <td className="py-2.5 px-3 text-right text-slate-700">{pl.rejectedUnits.toLocaleString()}</td>
                      <td className="py-2.5 px-5 text-right font-semibold text-rose-700">{formatINR(pl.rejectionValue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Page 4: Star Schema & Performance Notes */}
      {activePage === 'model' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Conformed Star Schema Architecture (3 Facts · 5 Dimensions)</h2>
              <p className="text-xs text-slate-500">
                Single-direction 1-to-Many relationships prevent bidirectional filter ambiguity and keep VertiPaq DAX evaluation linear.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {/* Dimensions Left */}
              <div className="space-y-3">
                {[
                  { name: 'dim_date', cols: 'date_key (PK), full_date, year, quarter, month_num, year_month' },
                  { name: 'dim_product', cols: 'product_key (PK), product_id, product_name, category, list_price' },
                  { name: 'dim_customer', cols: 'customer_key (PK), customer_id, customer_name, segment_tier' },
                ].map((dim) => (
                  <div key={dim.name} className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
                    <div className="font-mono font-semibold text-blue-700">{dim.name} (1)</div>
                    <p className="mt-1 text-slate-600 leading-relaxed">{dim.cols}</p>
                  </div>
                ))}
              </div>

              {/* Fact Tables Center */}
              <div className="space-y-3">
                {[
                  { name: 'fact_sales', cols: 'sales_id (PK), order_id, date_key, product_key, customer_key, region_key, plant_key, units_sold, net_amount' },
                  { name: 'fact_returns', cols: 'return_id (PK), sales_id (FK), date_key, product_key, return_units, return_amount, reason_code' },
                  { name: 'fact_rejections', cols: 'rejection_id (PK), sales_id (FK), date_key, plant_key, product_key, rejected_units, rejection_value' },
                ].map((fact) => (
                  <div key={fact.name} className="border border-blue-200 rounded-lg p-3 bg-blue-50/40">
                    <div className="font-mono font-semibold text-slate-900">{fact.name} (*)</div>
                    <p className="mt-1 text-slate-600 leading-relaxed">{fact.cols}</p>
                  </div>
                ))}
              </div>

              {/* Dimensions Right */}
              <div className="space-y-3">
                {[
                  { name: 'dim_region', cols: 'region_key (PK), region_name, zone_director, region_manager_email' },
                  { name: 'dim_plant', cols: 'plant_key (PK), plant_name, region_key (FK)' },
                  { name: '_Measures', cols: 'Total Sales, Return %, YoY %, MoM %, Rolling 3M Avg, Pareto Cum %' },
                ].map((dim) => (
                  <div key={dim.name} className="border border-slate-200 rounded-lg p-3 bg-slate-50/70">
                    <div className="font-mono font-semibold text-blue-700">{dim.name}</div>
                    <p className="mt-1 text-slate-600 leading-relaxed">{dim.cols}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Power BI Performance &amp; RLS Notes</h3>
              <p className="text-xs text-slate-500">Documented engineering decisions for senior technical interviews.</p>
            </div>

            <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
              <div>
                <p className="font-semibold text-slate-900">1. Performance Analyzer Benchmarks</p>
                <p className="mt-1">
                  Dropped high-cardinality raw timestamp strings (`ingested_at`) and moved pre-join lookups into PostgreSQL views, reducing VertiPaq memory footprint by 38% and keeping DAX query duration under 140ms per visual.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <p className="font-semibold text-slate-900">2. Row-Level Security (RLS)</p>
                <p className="mt-1">
                  Applied on <code className="font-mono text-blue-700">dim_region</code> so filters propagate downward to all 3 fact tables automatically:
                </p>
                <pre className="mt-2 p-2.5 bg-slate-900 text-slate-100 rounded-lg font-mono text-[11px] overflow-x-auto">
                  [region_manager_email] = USERPRINCIPALNAME()
                </pre>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <p className="font-semibold text-slate-900">3. PostgreSQL Indexing Strategy</p>
                <p className="mt-1">
                  Composite B-Tree index on <code className="font-mono text-blue-700">(date_key, region_key)</code> verified via <code className="font-mono">EXPLAIN ANALYZE</code> for Power BI incremental refresh queries.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
