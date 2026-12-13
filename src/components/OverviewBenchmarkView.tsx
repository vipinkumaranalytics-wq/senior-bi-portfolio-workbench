import { ArrowRight, CheckCircle2, Database, GitBranch, LineChart, ShieldCheck } from 'lucide-react';
import type { PortfolioComputedStats } from '../data/biDataEngine';

export type WorkspaceTab =
  | 'overview'
  | 'project1'
  | 'project2'
  | 'project3'
  | 'codevault'
  | 'checklist';

interface OverviewBenchmarkViewProps {
  stats: PortfolioComputedStats;
  onNavigate: (tab: WorkspaceTab) => void;
}

const BENCHMARK_ROWS = [
  {
    skill: 'Power BI & DAX Modeling',
    hiringWeight: 'Top Hiring Criterion',
    seniorExpectation: 'Star schema, Time Intelligence, month-grain Rolling Avg, RLS, Performance Analyzer',
    portfolioProof: 'Project 1 & 3 interactive models + measures.dax',
  },
  {
    skill: 'PostgreSQL & Analytical SQL',
    hiringWeight: 'Non-Negotiable (+₹3–5L)',
    seniorExpectation: 'CTEs, window deduplication (ROW_NUMBER), LAG MoM%, Pareto cumulative %, indexing',
    portfolioProof: '01_schema_star.sql through 06_indexes_explain.sql',
  },
  {
    skill: 'Python ETL & Forecasting',
    hiringWeight: 'Senior Differentiator',
    seniorExpectation: 'Automated Pandas cleaning, 14-rule DQ validation, Holt-Winters + MAPE backtesting',
    portfolioProof: 'Project 2 pipeline + Project 3 statsmodels backtest',
  },
  {
    skill: 'Recruiter Accessibility',
    hiringWeight: 'Screening Multiplier',
    seniorExpectation: '.pbix cannot open in browser; pair with Looker Studio mirror, screenshots & 2-min walkthrough',
    portfolioProof: 'Live interactive mirror + quantified README template',
  },
];

export function OverviewBenchmarkView({ stats, onNavigate }: OverviewBenchmarkViewProps) {
  return (
    <div className="space-y-8">
      {/* Hero Positioning Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>Senior BI Portfolio Blueprint</span>
              <span aria-hidden="true">·</span>
              <span>6+ Years Experience</span>
              <span aria-hidden="true">·</span>
              <span>Target 12+ LPA Roles</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Three Flagship Repositories Engineered for Senior BI &amp; Power BI Hiring Panels
            </h1>
            <p className="text-sm lg:text-base text-slate-600 leading-relaxed">
              Hiring managers at product companies, GCCs, and banks screen past certificates for production SQL architecture,
              verifiable DAX modeling, and quantified business outcomes. Explore live browser mirrors of all three projects,
              test the ETL and forecasting engines, and export complete GitHub repositories.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('project1')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Project 1 Live</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4-column quantified proof strip */}
        <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Synthetic Ledger Volume</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">₹{stats.totalSalesCr} Cr</p>
            <p className="mt-0.5 text-xs text-slate-500">36 months · 4 regions · 4 plants</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Return Rate Signal</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{stats.overallReturnPct}%</p>
            <p className="mt-0.5 text-xs text-slate-500">
              Peaks at {stats.peakRegionReturnPct}% in {stats.peakRegionReturnName}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">ETL Duplicate Removal</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{stats.dedupRemovedPct}%</p>
            <p className="mt-0.5 text-xs text-slate-500">{stats.dqRulesCount} automated DQ checks</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Top 3 Pareto Defects</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{stats.top3ParetoPct}%</p>
            <p className="mt-0.5 text-xs text-slate-500">₹{stats.avoidableLossLakhs} L top-cause loss</p>
          </div>
        </div>
      </section>

      {/* Three Flagship Projects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">01. Three Flagship Portfolio Projects</h2>
            <p className="text-sm text-slate-500">Each repository includes live interactive validation, tested SQL/DAX, and recruiter walkthroughs.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1 */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Project 01 · Star Schema BI</span>
                <span>PostgreSQL + DAX</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-700 shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  Enterprise Sales, Returns &amp; Rejections BI Suite
                </h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                3-fact, 5-dimension star schema diagnosing margin erosion across plants and distributors, featuring
                Pareto rejection curves, drillthrough, and regional RLS.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-500">sales-returns-rejections-bi-suite</span>
              <button
                type="button"
                onClick={() => onNavigate('project1')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Project 02 · ETL Automation</span>
                <span>Python + Power Query M</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-700 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  Automated Data Cleaning, Dedup &amp; DQ Pipeline
                </h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Turns messy AppSheet and Excel exports into idempotent PostgreSQL core tables with {stats.dqRulesCount} data quality
                assertions, reject quarantine, and {stats.dedupRemovedPct}% dedup proof.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-500">etl-cleaning-dedup-pipeline</span>
              <button
                type="button"
                onClick={() => onNavigate('project2')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Run ETL Demo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Project 03 · Forecasting</span>
                <span>Holt-Winters + DAX</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-700 shrink-0">
                  <LineChart className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  Sales Forecasting, Target vs Actual &amp; Executive KPIs
                </h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                CEO scorecard combining seasonal Holt-Winters projections, confidence intervals, MAPE backtesting,
                and a regional variance waterfall bridge.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-500">sales-forecast-kpi-analytics</span>
              <button
                type="button"
                onClick={() => onNavigate('project3')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Forecast</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Market Benchmark Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">02. Top 3% Portfolio Signals &amp; 2026 Market Benchmark</h2>
            <p className="text-sm text-slate-500">
              How 6+ yrs BI practitioners differentiate for ₹12+ LPA Senior BI Developer &amp; Analytics roles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('codevault')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Inspect Repo Trees &amp; Code</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Core Capability</th>
                <th className="py-3 px-4">Hiring Signal</th>
                <th className="py-3 px-4">Senior Depth Standard</th>
                <th className="py-3 px-6">Proof Inside This Blueprint</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {BENCHMARK_ROWS.map((row) => (
                <tr key={row.skill} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-6 font-medium text-slate-900 whitespace-nowrap">{row.skill}</td>
                  <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{row.hiringWeight}</td>
                  <td className="py-3.5 px-4 text-slate-600">{row.seniorExpectation}</td>
                  <td className="py-3.5 px-6 font-mono text-xs text-blue-700">{row.portfolioProof}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Governance Rule: Never upload real employer or client data. All datasets in this workbench are deterministic synthetic ledgers.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('checklist')}
            className="font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Go to Publish Checklist →
          </button>
        </div>
      </section>
    </div>
  );
}
