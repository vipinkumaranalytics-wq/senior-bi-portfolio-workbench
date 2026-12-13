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
    <div className="space-y-5">
      <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-4 sm:p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span className="font-semibold text-[#16324F] dark:text-[#D4B47C]">ETL &amp; Deduplication Simulation</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Seed #{seed}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{summary.durationMs} ms</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGenerateNewBatch}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>New Messy Batch</span>
            </button>
            <button
              type="button"
              onClick={handleRerun}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#16324F] hover:bg-[#1f4266] dark:bg-[#B08D57] dark:text-[#0B1623] dark:hover:bg-[#c39f67] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Pipeline</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadClean}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Clean CSV</span>
            </button>
          </div>
        </div>

        <div
          className={`pt-4 border-t border-slate-100 dark:border-slate-700/70 grid grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity duration-200 ${
            hasExecuted ? 'opacity-100' : 'opacity-40'
          }`}
        >
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">1. Raw Ingested</p>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{summary.rawCount.toLocaleString()}</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">AppSheet + Excel + CSV</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">2. Quarantined</p>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">
              {summary.invalidQuarantinedCount.toLocaleString()}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Failed critical checks</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">3. Dupes Removed</p>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
              {summary.dedupRemovedCount} ({summary.dedupRemovedPct.toFixed(1)}%)
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Latest updated_at kept</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">4. Clean Core</p>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {summary.cleanCoreCount.toLocaleString()}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Unique keys verified</p>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-700/80">
          {(
            [
              ['rules', `14 DQ Checks`],
              ['clean', `Clean Output (${summary.cleanCoreCount})`],
              ['rejects', `Rejects (${summary.invalidQuarantinedCount})`],
              ['code', 'Python vs Power Query M vs SQL'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === id
                  ? 'border-[#B08D57] text-[#16324F] dark:text-[#D4B47C]'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'rules' && (
        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-5">Rule</th>
                  <th className="py-3 px-4">Validation Check</th>
                  <th className="py-3 px-4">Column(s)</th>
                  <th className="py-3 px-4 text-right">Flagged</th>
                  <th className="py-3 px-5 text-right">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm tabular-nums">
                {summary.dqRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">{rule.id}</td>
                    <td className="py-2.5 px-4 text-slate-900 dark:text-slate-100">{rule.ruleName}</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">{rule.column}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-700 dark:text-slate-300">{rule.failedCount}</td>
                    <td className="py-2.5 px-5 text-right text-xs font-semibold whitespace-nowrap">
                      {rule.failedCount === 0 ? (
                        <span className="text-emerald-700 dark:text-emerald-400">Passed</span>
                      ) : rule.severity === 'Critical' ? (
                        <span className="text-rose-700 dark:text-rose-400">Quarantined ({rule.failedCount})</span>
                      ) : (
                        <span className="text-amber-700 dark:text-amber-400">Normalized ({rule.failedCount})</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'clean' && (
        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Clean Core Preview (First 40 of {summary.cleanCoreCount})
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order, customer, SKU..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#B08D57] w-full"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-2.5 px-5">Order ID</th>
                  <th className="py-2.5 px-3">SKU</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Region</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-5">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs tabular-nums">
                {filteredClean.map((row) => (
                  <tr key={`${row.order_id}-${row.product_id}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-5 font-mono font-medium text-slate-900 dark:text-white">{row.order_id}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">{row.product_id}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300">{row.order_date}</td>
                    <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{row.region}</td>
                    <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{row.customer_name}</td>
                    <td className="py-2.5 px-3 text-right font-medium text-slate-900 dark:text-white">{formatINR(row.net_amount, false)}</td>
                    <td className="py-2.5 px-5 text-slate-500 dark:text-slate-400">{row.source_system}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'rejects' && (
        <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-2.5 px-5">Row</th>
                  <th className="py-2.5 px-3">Order ID</th>
                  <th className="py-2.5 px-3">Raw Date</th>
                  <th className="py-2.5 px-3">Raw Amount</th>
                  <th className="py-2.5 px-5">Failure Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs tabular-nums">
                {summary.rejectedRows.map((row) => (
                  <tr key={row.rowNum}>
                    <td className="py-2.5 px-5 font-mono text-slate-500 dark:text-slate-400">#{row.rowNum}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-900 dark:text-white">{row.order_id}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">{row.order_date || '(NULL)'}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">{row.net_amount}</td>
                    <td className="py-2.5 px-5 font-medium text-rose-700 dark:text-rose-400">{row.rejectReason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {repo2Files.map((file) => (
            <div key={file.path} className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-800/70">
                <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{file.path}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(file.path, file.content)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-md cursor-pointer shrink-0"
                >
                  {copiedKey === file.path ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === file.path ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-4 text-[11px] leading-relaxed font-mono text-slate-800 dark:text-slate-200 overflow-x-auto flex-1">
                {file.content}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
