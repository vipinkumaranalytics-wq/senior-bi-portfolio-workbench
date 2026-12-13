import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FileText, FolderTree } from 'lucide-react';
import type { PortfolioComputedStats } from '../data/biDataEngine';
import { buildProject1Readme, REPO_BLUEPRINTS, type RepoBlueprint } from '../data/repoBlueprints';

interface CodeVaultAndReadmeProps {
  stats: PortfolioComputedStats;
}

export function CodeVaultAndReadme({ stats }: CodeVaultAndReadmeProps) {
  const [selectedRepoId, setSelectedRepoId] = useState<RepoBlueprint['id']>('repo1');
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [mode, setMode] = useState<'vault' | 'readme'>('vault');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [profile, setProfile] = useState({
    authorName: 'Senior BI Analyst',
    roleHeadline: '6+ yrs BI · Power BI · DAX · SQL · Python',
    linkedinUrl: 'https://linkedin.com/in/your-profile',
    email: 'your.email@example.com',
    lookerUrl: 'https://lookerstudio.google.com/reporting/your-mirror',
    walkthroughUrl: 'https://www.loom.com/share/your-2min-walkthrough',
  });

  const activeRepo = useMemo(
    () => REPO_BLUEPRINTS.find((r) => r.id === selectedRepoId) ?? REPO_BLUEPRINTS[0],
    [selectedRepoId]
  );

  const activeFile = activeRepo.files[Math.min(selectedFileIndex, activeRepo.files.length - 1)];

  const readmeText = useMemo(() => buildProject1Readme(stats, profile), [stats, profile]);

  const handleSelectRepo = (id: RepoBlueprint['id']) => {
    setSelectedRepoId(id);
    setSelectedFileIndex(0);
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.split('/').pop() || 'file.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <section className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Repository Scaffolds &amp; Production Starter Code</span>
              <span aria-hidden="true">·</span>
              <span>PostgreSQL · DAX · Python · Power Query M</span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              GitHub Code Vault &amp; Recruiter README Builder
            </h1>
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setMode('vault')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'vault' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>Repo Trees &amp; Code</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('readme')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'readme' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Project 1 README Builder</span>
            </button>
          </div>
        </div>
      </section>

      {mode === 'vault' ? (
        <div className="space-y-6">
          {/* Repo Tabs */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {REPO_BLUEPRINTS.map((repo, idx) => {
              const isActive = repo.id === selectedRepoId;
              return (
                <button
                  key={repo.id}
                  type="button"
                  onClick={() => handleSelectRepo(repo.id)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50/60 border-blue-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                    <span>Repo 0{idx + 1}</span>
                    <span>{repo.files.length} starter files</span>
                  </div>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900 truncate">{repo.name}</p>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{repo.subtitle}</p>
                </button>
              );
            })}
          </div>

          {/* Tree + File Viewer Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Folder Tree & File List */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                  <span className="text-xs font-semibold text-slate-800">Exact Repository Tree</span>
                  <button
                    type="button"
                    onClick={() => copyText('tree', activeRepo.treeText)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {copiedId === 'tree' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'tree' ? 'Copied' : 'Copy Tree'}</span>
                  </button>
                </div>
                <pre className="p-4 text-[11px] leading-relaxed font-mono text-slate-700 overflow-x-auto">
                  {activeRepo.treeText}
                </pre>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
                  <span className="text-xs font-semibold text-slate-800">Ready-to-Use Code Files</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeRepo.files.map((f, idx) => (
                    <button
                      key={f.path}
                      type="button"
                      onClick={() => setSelectedFileIndex(idx)}
                      className={`w-full text-left px-4 py-3 flex items-start gap-2.5 transition-colors cursor-pointer ${
                        idx === selectedFileIndex ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <FileCode2
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          idx === selectedFileIndex ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-semibold text-slate-900 truncate">{f.path}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2">{f.summary}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Code Viewer */}
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-slate-900 truncate">{activeFile.path}</p>
                  <p className="text-[11px] text-slate-500 truncate">{activeFile.summary}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyText(activeFile.path, activeFile.content)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    {copiedId === activeFile.path ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === activeFile.path ? 'Copied' : 'Copy Code'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadFile(activeFile.path, activeFile.content)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download File</span>
                  </button>
                </div>
              </div>
              <pre className="p-5 text-xs leading-relaxed font-mono text-slate-800 bg-white overflow-x-auto max-h-[640px]">
                {activeFile.content}
              </pre>
            </div>
          </div>
        </div>
      ) : (
        /* README Builder */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Customize Author &amp; Links</h2>
              <p className="text-xs text-slate-500">
                Computed KPIs (₹{stats.totalSalesCr} Cr sales, {stats.peakRegionReturnPct}% peak return,{' '}
                {stats.top3ParetoPct}% Pareto) are automatically injected into your README.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              {(
                [
                  ['authorName', 'Full Name'],
                  ['roleHeadline', 'Headline'],
                  ['email', 'Email'],
                  ['linkedinUrl', 'LinkedIn URL'],
                  ['lookerUrl', 'Looker Studio Mirror URL'],
                  ['walkthroughUrl', '2-Min Walkthrough Video URL'],
                ] as const
              ).map(([field, label]) => (
                <label key={field} className="block space-y-1">
                  <span className="font-medium text-slate-700">{label}</span>
                  <input
                    type="text"
                    value={profile[field]}
                    onChange={(e) => setProfile((prev) => ({ ...prev, [field]: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <span className="font-mono text-xs font-semibold text-slate-900">
                sales-returns-rejections-bi-suite/README.md
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText('readme', readmeText)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  {copiedId === 'readme' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === 'readme' ? 'Copied Markdown' : 'Copy README'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile('README.md', readmeText)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download README.md</span>
                </button>
              </div>
            </div>
            <pre className="p-5 text-xs leading-relaxed font-mono text-slate-800 whitespace-pre-wrap overflow-x-auto max-h-[640px]">
              {readmeText}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
