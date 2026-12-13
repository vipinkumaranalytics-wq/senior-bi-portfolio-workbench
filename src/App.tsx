import { useMemo, useState } from 'react';
import {
  BarChart3,
  CheckSquare,
  Code2,
  Database,
  Download,
  LineChart,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CodeVaultAndReadme } from './components/CodeVaultAndReadme';
import { LaunchChecklistView } from './components/LaunchChecklistView';
import { OverviewBenchmarkView, type WorkspaceTab } from './components/OverviewBenchmarkView';
import { Project1SalesSuite } from './components/Project1SalesSuite';
import { Project2ETLPipeline } from './components/Project2ETLPipeline';
import { Project3ForecastKPIs } from './components/Project3ForecastKPIs';
import { getComputedPortfolioStats } from './data/biDataEngine';
import { REPO_BLUEPRINTS } from './data/repoBlueprints';

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  breadcrumb: string;
  icon: typeof BarChart3;
}> = [
  { id: 'overview', label: 'Overview & Benchmark', breadcrumb: 'Overview & Market Benchmark', icon: BarChart3 },
  { id: 'project1', label: '01. Sales & Returns BI', breadcrumb: 'Project 1 / Sales, Returns & Rejections', icon: Database },
  { id: 'project2', label: '02. ETL & Dedup Pipeline', breadcrumb: 'Project 2 / ETL Cleaning & DQ', icon: ShieldCheck },
  { id: 'project3', label: '03. Forecast & KPIs', breadcrumb: 'Project 3 / Holt-Winters & Scorecard', icon: LineChart },
  { id: 'codevault', label: 'Code Vault & README', breadcrumb: 'GitHub Trees, Code & README Builder', icon: Code2 },
  { id: 'checklist', label: 'Launch Checklist', breadcrumb: 'GitHub, Resume & LinkedIn Rollout', icon: CheckSquare },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const stats = useMemo(() => getComputedPortfolioStats(), []);
  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const handleDownloadPythonGenerator = () => {
    const script = REPO_BLUEPRINTS[0].files.find((f) => f.path.endsWith('generate_synthetic_data.py'))?.content ?? '';
    const blob = new Blob([script], { type: 'text/x-python;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generate_synthetic_data.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSelectTab = (id: WorkspaceTab) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200">
        <div className="h-16 px-5 flex items-center border-b border-slate-200">
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            BI Portfolio Workbench
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Workspace Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <p className="font-medium text-slate-700">Stack Blueprint</p>
          <p>Power BI · DAX · PostgreSQL · Python</p>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
              <span className="font-display text-sm font-bold text-slate-900">BI Portfolio Workbench</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isActive ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary CTA on right */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 truncate">
              <span className="text-slate-400 hidden sm:inline">Portfolio Blueprint</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">{activeNav.breadcrumb}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadPythonGenerator}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download generate_synthetic_data.py</span>
          </button>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1360px] w-full mx-auto">
          {activeTab === 'overview' && <OverviewBenchmarkView stats={stats} onNavigate={handleSelectTab} />}
          {activeTab === 'project1' && <Project1SalesSuite />}
          {activeTab === 'project2' && <Project2ETLPipeline />}
          {activeTab === 'project3' && <Project3ForecastKPIs />}
          {activeTab === 'codevault' && <CodeVaultAndReadme stats={stats} />}
          {activeTab === 'checklist' && <LaunchChecklistView stats={stats} />}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white px-6 py-3.5 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>Senior BI Portfolio Workbench · Synthetic Manufacturing &amp; Distribution Dataset</span>
          <span>All code templates ready for PostgreSQL 15+, Python 3.11+, and Power BI Desktop</span>
        </footer>
      </div>
    </div>
  );
}
