import { useEffect, useState } from 'react';
import { Check, CheckSquare, Copy, RotateCcw, Square } from 'lucide-react';
import type { PortfolioComputedStats } from '../data/biDataEngine';

interface LaunchChecklistViewProps {
  stats: PortfolioComputedStats;
}

interface ChecklistStep {
  id: string;
  phase: 'Today — Repo 1 Publish' | 'Resume, LinkedIn & Naukri' | 'Weeks 1–2 Rollout';
  title: string;
  detail: string;
}

const STEPS: ChecklistStep[] = [
  {
    id: 'gh-profile',
    phase: 'Today — Repo 1 Publish',
    title: 'Create GitHub Profile README (repo = your username)',
    detail: 'Set headline: "Senior BI Analyst | Power BI · DAX · SQL · Python" and pin your 3 flagship repos.',
  },
  {
    id: 'synth-data',
    phase: 'Today — Repo 1 Publish',
    title: 'Run generate_synthetic_data.py (50k synthetic rows)',
    detail: 'Verify only synthetic/anonymised data is committed. Never upload real employer or client files.',
  },
  {
    id: 'sql-load',
    phase: 'Today — Repo 1 Publish',
    title: 'Execute PostgreSQL star schema & analytics scripts',
    detail: 'Run 01_schema_star.sql → load_to_postgres.py → 03_dedup.sql → test_data_quality.sql.',
  },
  {
    id: 'pbi-visuals',
    phase: 'Today — Repo 1 Publish',
    title: 'Capture Power BI screenshots, 15-sec GIF & Looker Studio mirror',
    detail: 'Recruiters cannot open .pbix in browser; commit dashboard_exec.png, dashboard_returns.png, and architecture.png.',
  },
  {
    id: 'git-push',
    phase: 'Today — Repo 1 Publish',
    title: 'Push Repo 1 & add GitHub topics',
    detail: 'Tag repository with topics: power-bi, dax, postgresql, star-schema, python, business-intelligence.',
  },
  {
    id: 'resume-bullets',
    phase: 'Resume, LinkedIn & Naukri',
    title: 'Add quantified Project 1 bullet + GitHub link to Resume',
    detail: 'Highlight star-schema design, duplicate elimination %, Pareto loss identified, and reporting hours saved.',
  },
  {
    id: 'linkedin-featured',
    phase: 'Resume, LinkedIn & Naukri',
    title: 'Pin Repo 1 + dashboard image in LinkedIn Featured section',
    detail: 'Publish a short 3-part post: Business Problem → Computed Insight → GitHub & Looker Studio link.',
  },
  {
    id: 'naukri-seo',
    phase: 'Resume, LinkedIn & Naukri',
    title: 'Optimize Naukri headline & Key Skills for 12+ LPA search',
    detail: 'Include: Power BI, DAX, SQL, PostgreSQL, Python, Data Modeling, Power Query, Star Schema, RLS.',
  },
  {
    id: 'repo-2-3',
    phase: 'Weeks 1–2 Rollout',
    title: 'Publish Repo 2 (ETL Pipeline) & Repo 3 (Holt-Winters Forecast)',
    detail: 'Complete the 3-repo portfolio triangle within 14 days and link all 3 on your Profile README.',
  },
  {
    id: 'pl-300',
    phase: 'Weeks 1–2 Rollout',
    title: 'Schedule PL-300 (Microsoft Power BI Data Analyst) exam',
    detail: 'Pairs with your live GitHub portfolio to pass automated HR screening at GCCs, product firms, and banks.',
  },
];

const STORAGE_KEY = 'bi_portfolio_checklist_v1';

export function LaunchChecklistView({ stats }: LaunchChecklistViewProps) {
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // ignore storage quota errors
    }
  }, [completed]);

  const toggleStep = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const doneCount = STEPS.filter((s) => completed[s.id]).length;
  const pct = Math.round((doneCount / STEPS.length) * 100);

  const gitPushSnippet = `git init
git add .
git commit -m "feat: enterprise sales returns rejections BI suite v1"
git branch -M main
git remote add origin https://github.com/<your-username>/sales-returns-rejections-bi-suite.git
git push -u origin main`;

  const resumeBulletSnippet = `• Architected an Enterprise Sales, Returns & Rejections BI Suite (PostgreSQL star schema, Power BI, DAX, Python), automating deduplication (${stats.dedupRemovedPct}% stale rows removed) and identifying ₹${stats.avoidableLossLakhs}L avoidable defect loss across ${stats.top3ParetoPct}% Pareto rejection drivers.`;

  const linkedinPostSnippet = `How much revenue is silently leaking through returns & plant rejections?

I built an end-to-end PostgreSQL Star Schema + Power BI + Python suite modeling ₹${stats.totalSalesCr} Cr in synthetic manufacturing sales to answer one question: "Where are we losing margin and why?"

Key takeaways from the model:
1. Automated ETL & window-function dedup removed ${stats.dedupRemovedPct}% duplicate records across 14 DQ checks.
2. Return rate averaged ${stats.overallReturnPct}%, spiking to ${stats.peakRegionReturnPct}% in ${stats.peakRegionReturnName} (${stats.topCategoryDriver}).
3. Top 3 rejection codes drove ${stats.top3ParetoPct}% of rejected units — surfacing ₹${stats.avoidableLossLakhs}L in recoverable margin.

Repo + SQL/DAX + Live Dashboard Mirror: <GitHub Link>
#PowerBI #DAX #PostgreSQL #DataAnalytics #BusinessIntelligence`;

  const copySnippet = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const phases: ChecklistStep['phase'][] = [
    'Today — Repo 1 Publish',
    'Resume, LinkedIn & Naukri',
    'Weeks 1–2 Rollout',
  ];

  return (
    <div className="space-y-6">
      {/* Header Progress */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Execution Roadmap</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {doneCount} of {STEPS.length} tasks completed ({pct}%)
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">
              GitHub Launch, Resume, LinkedIn &amp; Naukri Checklist
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setCompleted({})}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Progress</span>
          </button>
        </div>

        <div className="mt-4 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Checklist */}
        <div className="lg:col-span-7 space-y-6">
          {phases.map((phase) => (
            <section key={phase} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                <h2 className="text-sm font-semibold text-slate-900">{phase}</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {STEPS.filter((s) => s.phase === phase).map((step) => {
                  const isDone = Boolean(completed[step.id]);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className="w-full text-left px-5 py-4 flex items-start gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      {isDone ? (
                        <CheckSquare className="w-4 h-4 mt-0.5 text-blue-600 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                      )}
                      <div>
                        <p className={`text-sm font-medium ${isDone ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                          {step.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">{step.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Ready-to-Copy Outreach & CLI Snippets */}
        <div className="lg:col-span-5 space-y-5">
          {[
            {
              key: 'git',
              title: 'GitHub First Push Commands',
              subtitle: 'Run inside sales-returns-rejections-bi-suite/',
              content: gitPushSnippet,
            },
            {
              key: 'resume',
              title: 'Resume Impact Bullet (Quantified)',
              subtitle: 'Paste into Resume Projects / Experience section',
              content: resumeBulletSnippet,
            },
            {
              key: 'linkedin',
              title: 'LinkedIn Launch Post Template',
              subtitle: 'Problem → Computed Insight → GitHub Link',
              content: linkedinPostSnippet,
            },
          ].map((box) => (
            <div key={box.key} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900">{box.title}</h3>
                  <p className="text-[11px] text-slate-500">{box.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copySnippet(box.key, box.content)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-md cursor-pointer shrink-0"
                >
                  {copiedKey === box.key ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey === box.key ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-4 text-[11px] leading-relaxed font-mono text-slate-800 whitespace-pre-wrap overflow-x-auto">
                {box.content}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
