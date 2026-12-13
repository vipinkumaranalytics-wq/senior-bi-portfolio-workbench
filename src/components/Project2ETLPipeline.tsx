import { useMemo, useState } from 'react';
import { Check, Copy, Download, Play, RefreshCw, Search } from 'lucide-react';
import {
  formatINR,
  generateMessyRawBatch,
  runETLPipeline,
  type RawMessyRow,
} from '../data/biDataEngine';
import { REPO_BLUEPRINTS } from '../data/repoBlueprints';

type ETLTab = 'rules' | 'clean' | 'rejects' | 'code';

export function Project2ETLPipeline() {
  const [seed, setSeed] = useState(9091);
  const [rawBatch, setRawBatch] = useState<RawMessyRow[]>(() => generateMessyRawBatch(9091));
  const [hasExecuted, setHasExecuted] = useState(true);
  const [activeTab, setActiveTab] = useState<ETLTab>('rules');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const summary = useMemo(() => runETLPipeline(rawBatch), [rawBatch]);

  const handleGenerateNewBatch = () => {
    const nextSeed = seed + 137;
    setSeed(nextSeed);
    setRawBatch(generateMessyRawBatch(nextSeed));
    setHasExecuted(true);
  };

  const handleRerun = () => {
    setHasExecuted(false);
    setTimeout(() => setHasExecuted(true), 120);
  };

  const filteredClean = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? summary.cleanRows.filter(
          (r) =>
            r.order_id.toLowerCase().includes(q) ||
            r.customer_name.toLowerCase().includes(q) ||
            r.region.toLowerCase().includes(q) ||
            r.product_id.toLowerCase().includes(q)
        )
      : summary.cleanRows;
    return list.slice(0, 40);
  }, [summary.cleanRows, searchQuery]);

  const handleDownloadClean = () => {
    const header = 'order_id,product_id,order_date,region,customer_name,units_sold,net_amount,updated_at,source_system';
    const lines = summary.cleanRows.map((r) =>
      [
        r.order_id,
        r.product_id,
        r.order_date,
        r.region,
        `"${r.customer_name}"`,
        r.units_sold,
        r.net_amount,
        r.updated_at,
        r.source_system,
      ].join(',')
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clean_core_sales_seed_${seed}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const repo2Files = REPO_BLUEPRINTS.find((r) => r.id === 'repo2')?.files ?? [];

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="space-y-6">
      {/* Header & Pipeline Execution Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Project 02 · Automated ETL &amp; Data Quality</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Batch Seed #{seed}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Processed in {summary.durationMs} ms</span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              Automated Data Cleaning, Deduplication &amp; DQ Pipeline
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleGenerateNewBatch}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generate Messy Batch</span>
            </button>
            <button
              type="button"
              onClick={handleRerun}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run ETL Pipeline</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadClean}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Clean CSV</span>
            </button>
          </div>
        </div>

        {/* Before / After Proof Strip */}
        <div
          className={`mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 lg:grid-cols-4 gap-5 transition-opacity duration-200 ${
            hasExecuted ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <div>
            <p className="text-xs font-medium text-slate-500">1. Raw Staging Ingested</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{summary.rawCount.toLocaleString()}</p>
            <p className="mt-0.5 text-xs text-slate-500">AppSheet + Excel + ERP CSVs</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">2. Quarantined to Rejects</p>
            <p className="mt-1 text-2xl font-bold text-rose-700 tabular-nums">
              {summary.invalidQuarantinedCount.toLocaleString()}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Null dates, negative amounts, bad keys</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">3. Duplicates Removed</p>
            <p className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">
              {summary.dedupRemovedCount} ({summary.dedupRemovedPct.toFixed(1)}%)
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Kept latest updated_at per key</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">4. Clean Core Output</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
              {summary.cleanCoreCount.toLocaleString()}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">100% unique (order_id, product_id)</p>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-1 border-b border-slate-200">
          {(
            [
              ['rules', `14 DQ Rule Checks (${summary.dqRules.length})`],
              ['clean', `Clean Core Output (${summary.cleanCoreCount})`],
              ['rejects', `Quarantined Rejects (${summary.invalidQuarantinedCount})`],
              ['code', 'Python vs Power Query M vs SQL'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Tab 1: 14 DQ Rule Checks */}
      {activeTab === 'rules' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Automated Data Quality Audit Log</h2>
              <p className="text-xs text-slate-500">
                Critical rule violations route rows to <code className="font-mono">data/rejects/</code>; warning rules auto-normalize strings in place.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-6">Rule ID</th>
                  <th className="py-3 px-4">Validation Check</th>
                  <th className="py-3 px-4">Target Column(s)</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4 text-right">Rows Flagged</th>
                  <th className="py-3 px-6 text-right">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm tabular-nums">
                {summary.dqRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-6 font-mono text-xs font-semibold text-slate-700">{rule.id}</td>
                    <td className="py-2.5 px-4 text-slate-900">{rule.ruleName}</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-600">{rule.column}</td>
                    <td className="py-2.5 px-4 text-xs font-medium text-slate-700">{rule.severity}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-700">{rule.failedCount}</td>
                    <td className="py-2.5 px-6 text-right text-xs font-semibold">
                      {rule.failedCount === 0 ? (
                        <span className="text-emerald-700">Passed (0 errors)</span>
                      ) : rule.severity === 'Critical' ? (
                        <span className="text-rose-700">Quarantined ({rule.failedCount})</span>
                      ) : (
                        <span className="text-amber-700">Auto-Normalized ({rule.failedCount})</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Clean Core Table */}
      {activeTab === 'clean' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Clean Core Preview (Showing first 40 of {summary.cleanCoreCount})</h2>
              <p className="text-xs text-slate-500">All dates standardized to ISO YYYY-MM-DD, strings trimmed/title-cased, duplicates eliminated.</p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order, customer, SKU..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-6">Order ID</th>
                  <th className="py-2.5 px-3">SKU</th>
                  <th className="py-2.5 px-3">Order Date</th>
                  <th className="py-2.5 px-3">Region</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3 text-right">Units</th>
                  <th className="py-2.5 px-3 text-right">Net Amount</th>
                  <th className="py-2.5 px-6">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                {filteredClean.map((row) => (
                  <tr key={`${row.order_id}-${row.product_id}`} className="hover:bg-slate-50">
                    <td className="py-2.5 px-6 font-mono font-medium text-slate-900">{row.order_id}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{row.product_id}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-700">{row.order_date}</td>
                    <td className="py-2.5 px-3 text-slate-800">{row.region}</td>
                    <td className="py-2.5 px-3 text-slate-800">{row.customer_name}</td>
                    <td className="py-2.5 px-3 text-right text-slate-700">{row.units_sold}</td>
                    <td className="py-2.5 px-3 text-right font-medium text-slate-900">{formatINR(row.net_amount, false)}</td>
                    <td className="py-2.5 px-6 text-slate-500">{row.source_system}</td>
                  </tr>
                ))}
                {filteredClean.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-sm text-slate-500">
                      No clean records match &ldquo;{searchQuery}&rdquo;.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Quarantined Rejects */}
      {activeTab === 'rejects' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Quarantined Rejects Table</h2>
            <p className="text-xs text-slate-500">Rows blocked from entering `core.fact_sales` with explicit audit failure reasons.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-6">Raw Row #</th>
                  <th className="py-2.5 px-3">Order ID</th>
                  <th className="py-2.5 px-3">Raw Date</th>
                  <th className="py-2.5 px-3">Raw Amount</th>
                  <th className="py-2.5 px-3">Source</th>
                  <th className="py-2.5 px-6">Quarantine Failure Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
                {summary.rejectedRows.map((row) => (
                  <tr key={row.rowNum} className="hover:bg-slate-50">
                    <td className="py-2.5 px-6 font-mono text-slate-500">#{row.rowNum}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-800">{row.order_id}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{row.order_date || '(NULL)'}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{row.net_amount}</td>
                    <td className="py-2.5 px-3 text-slate-600">{row.source_system}</td>
                    <td className="py-2.5 px-6 font-medium text-rose-700">{row.rejectReason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Python vs Power Query M vs SQL */}
      {activeTab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {repo2Files.map((file) => (
            <div key={file.path} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <span className="font-mono text-xs font-semibold text-slate-800 truncate">{file.path}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(file.path, file.content)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-md cursor-pointer shrink-0"
                >
                  {copiedKey === file.path ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === file.path ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-4 text-[11px] leading-relaxed font-mono text-slate-800 bg-white overflow-x-auto flex-1">
                {file.content}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
