import { useEffect, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Phone,
  Play,
  Smartphone,
  Sun,
  Workflow,
  X,
} from 'lucide-react';
import { CaseStudyPreview } from './components/CaseStudyPreviews';
import { CodeHighlight } from './components/CodeHighlight';
import { Project1SalesSuite } from './components/Project1SalesSuite';
import { Project2ETLPipeline } from './components/Project2ETLPipeline';
import { Project3ForecastKPIs } from './components/Project3ForecastKPIs';
import {
  APPSHEET_SPOTLIGHT,
  CASE_STUDIES,
  CERTIFICATIONS,
  EDUCATION_ITEMS,
  EXPERIENCE_TIMELINE,
  LANGUAGES,
  PROFILE,
  PROOF_ITEMS,
  SKILL_GROUPS,
  SQL_DAX_SNIPPETS,
  type WorkbenchTabId,
} from './data/portfolioContent';
import {
  RESUME_DOWNLOAD_NAME,
  RESUME_PDF_URL,
  downloadVipinResumePdf,
} from './utils/resumePdf';

function renderOutcomeWithPlaceholder(text: string) {
  const parts = text.split(/(\[add result\])/g);
  return parts.map((part, idx) =>
    part === '[add result]' ? (
      <span
        key={idx}
        className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--accent-gold-bg)] text-[var(--accent-gold-ink)] border border-[var(--accent-gold)]/40"
      >
        [add result]
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

const SKILL_ICONS = {
  'BI & Modeling': Layers,
  SQL: Database,
  'ETL & Automation': Workflow,
  Excel: FileSpreadsheet,
} as const;

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.documentElement.classList.contains('dark');
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workbenchTab, setWorkbenchTab] = useState<WorkbenchTabId>('sales');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('vk_portfolio_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const handleOpenDemo = (tab: WorkbenchTabId) => {
    setWorkbenchTab(tab);
    const el = document.getElementById('workbench');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const navLinks = [
    { href: '#case-studies', label: 'Case Studies' },
    { href: '#workbench', label: 'Workbench' },
    { href: '#sql-dax', label: 'SQL & DAX' },
    { href: '#experience', label: 'Experience' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-200 overflow-x-hidden">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[var(--bg-page)]/92 backdrop-blur-md border-b border-[var(--border-subtle)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-gold)]"
          >
            {PROFILE.name}
          </a>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-muted)]"
            aria-label="Primary"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[var(--accent-gold-ink)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-gold)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              title={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-[var(--accent-gold)]" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--text-primary)]" />
              )}
              <span className="hidden sm:inline text-xs font-medium">{darkMode ? 'Light' : 'Dark'}</span>
            </button>

            <a
              href={RESUME_PDF_URL}
              download={RESUME_DOWNLOAD_NAME}
              onClick={(e) => {
                e.preventDefault();
                void downloadVipinResumePdf();
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1B2E] bg-[#D4A95F] hover:bg-[#dfb975] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-secondary)]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Resume (PDF)</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 space-y-1"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-2 text-sm font-medium text-[var(--text-primary)] hover:text-[var(--accent-gold-ink)] rounded-lg"
              >
                {link.label}
              </a>
            ))}
            <a
              href={RESUME_PDF_URL}
              download={RESUME_DOWNLOAD_NAME}
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                void downloadVipinResumePdf();
              }}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1B2E] bg-[#D4A95F] rounded-lg cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Resume (PDF)</span>
            </a>
          </nav>
        )}
      </header>

      <main id="top" className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-16 sm:space-y-24">
        {/* 1. Hero Section */}
        <section aria-labelledby="hero-heading">
          <div className="hero-backdrop portfolio-card p-6 sm:p-10 lg:p-12">
            <div className="max-w-3xl space-y-5">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[var(--accent-gold-ink)]">
                {PROFILE.location}
              </p>

              <div className="space-y-3">
                <h1
                  id="hero-heading"
                  className="text-[40px] sm:text-[56px] lg:text-[64px] font-extrabold tracking-tight leading-[1.06] text-[var(--text-primary)] text-balance"
                >
                  {PROFILE.name}
                </h1>
                <p className="text-lg sm:text-xl font-semibold text-[var(--text-muted)]">
                  {PROFILE.headline}
                </p>
              </div>

              <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-[1.6] max-w-2xl">
                {PROFILE.valueStatement}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href={RESUME_PDF_URL}
                  download={RESUME_DOWNLOAD_NAME}
                  onClick={(e) => {
                    e.preventDefault();
                    void downloadVipinResumePdf();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B1B2E] bg-[#D4A95F] hover:bg-[#dfb975] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-secondary)]"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Resume (PDF)</span>
                </a>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
                >
                  <Linkedin className="w-4 h-4 text-[var(--accent-secondary)]" />
                  <span>LinkedIn</span>
                </a>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
                >
                  <Github className="w-4 h-4 text-[var(--accent-secondary)]" />
                  <span>GitHub</span>
                </a>

                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
                >
                  <Mail className="w-4 h-4 text-[var(--accent-gold-ink)]" />
                  <span>Email</span>
                </a>
              </div>
            </div>

            {/* 2. Proof Strip */}
            <div className="mt-10 pt-7 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-6">
              {PROOF_ITEMS.map((item) => (
                <div key={item.value}>
                  <p className="text-2xl sm:text-[26px] font-bold text-[var(--accent-gold-ink)] tabular-nums">
                    {item.value}
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Three Flagship Case Studies */}
        <section id="case-studies" aria-labelledby="cases-heading" className="space-y-6 scroll-mt-20">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-[var(--accent-gold-ink)]">Case Studies</p>
            <h2 id="cases-heading" className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[var(--text-primary)]">
              Flagship Case Studies
            </h2>
            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-[1.6]">
              End-to-end BI architecture, ETL automation, and forecasting deliverables.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {CASE_STUDIES.map((study) => (
              <article
                key={study.id}
                className="portfolio-card portfolio-card-interactive overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-video w-full bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] overflow-hidden">
                    <CaseStudyPreview variant={study.workbenchTab} title={study.imageAlt} />
                  </div>
                  <p className="px-5 py-1.5 text-[11px] font-medium text-[var(--text-muted)] bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
                    Illustrative sample – synthetic data
                  </p>

                  <div className="p-5 sm:p-6 space-y-4">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{study.title}</h3>

                    <dl className="space-y-3 text-sm leading-[1.6]">
                      <div>
                        <dt className="text-xs font-semibold tracking-wide text-[var(--accent-gold-ink)]">
                          Business Problem
                        </dt>
                        <dd className="mt-0.5 text-[var(--text-muted)]">{study.problem}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold tracking-wide text-[var(--accent-gold-ink)]">
                          Approach
                        </dt>
                        <dd className="mt-0.5 text-[var(--text-muted)]">{study.approach}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold tracking-wide text-[var(--accent-gold-ink)]">
                          Outcome
                        </dt>
                        <dd className="mt-0.5 text-[var(--text-muted)]">
                          {renderOutcomeWithPlaceholder(study.outcome)}
                        </dd>
                      </div>
                      <div className="pt-1">
                        <dt className="text-xs font-semibold tracking-wide text-[var(--text-muted)] mb-2">
                          Tools
                        </dt>
                        <dd className="flex flex-wrap gap-1.5">
                          {study.tools.map((tool) => (
                            <span
                              key={tool}
                              className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent-secondary)]"
                            >
                              {tool}
                            </span>
                          ))}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="px-5 sm:px-6 py-4 border-t border-[var(--border-subtle)] flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenDemo(study.workbenchTab)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1B2E] bg-[#D4A95F] hover:bg-[#dfb975] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-secondary)]"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Live demo</span>
                  </button>
                  <a
                    href={study.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)]/50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* 4th Resume Project Spotlight: Google AppSheet Mobile Monitoring */}
          <div className="portfolio-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--accent-gold-ink)]">
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>Mobile BI &amp; Automation Extension</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                {APPSHEET_SPOTLIGHT.title}
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-[1.6]">
                {APPSHEET_SPOTLIGHT.summary}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 pt-0.5 text-xs text-[var(--text-muted)]">
                {APPSHEET_SPOTLIGHT.highlights.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 lg:justify-end shrink-0">
              {APPSHEET_SPOTLIGHT.tools.map((tool) => (
                <span
                  key={tool}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent-secondary)] whitespace-nowrap"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Interactive Workbench */}
        <section id="workbench" aria-labelledby="workbench-heading" className="space-y-6 scroll-mt-20">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs font-semibold tracking-wider text-[var(--accent-gold-ink)]">
                  Interactive Workbench
                </p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-[var(--accent-gold)]/45 bg-[var(--accent-gold-bg)] text-[var(--accent-gold-ink)] text-xs font-semibold">
                  Sample/synthetic data – not company data
                </span>
              </div>
              <h2 id="workbench-heading" className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[var(--text-primary)]">
                Interactive BI &amp; ETL Workbench
              </h2>
              <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-[1.6]">
                Test the synthetic dataset generator, run the 14-rule deduplication pipeline, or adjust Holt-Winters forecast smoothing live.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Workbench Modules"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl self-start"
            >
              {(
                [
                  ['sales', 'Sales & Rejections BI'],
                  ['etl', 'ETL & Dedup Pipeline'],
                  ['forecast', 'Holt-Winters Forecast'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={workbenchTab === id}
                  type="button"
                  onClick={() => setWorkbenchTab(id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    workbenchTab === id
                      ? 'bg-[#D4A95F] text-[#0B1B2E]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {workbenchTab === 'sales' && <Project1SalesSuite />}
          {workbenchTab === 'etl' && <Project2ETLPipeline />}
          {workbenchTab === 'forecast' && <Project3ForecastKPIs />}
        </section>

        {/* 5. SQL & DAX Showcase */}
        <section id="sql-dax" aria-labelledby="sqldax-heading" className="space-y-6 scroll-mt-20">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-[var(--accent-gold-ink)]">SQL &amp; DAX</p>
            <h2 id="sqldax-heading" className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[var(--text-primary)]">
              SQL &amp; DAX Engineering Snippets
            </h2>
            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-[1.6]">
              Production-style PostgreSQL window queries and DAX modeling patterns used across reporting suites.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {SQL_DAX_SNIPPETS.map((snippet) => (
              <div
                key={snippet.id}
                className="portfolio-card overflow-hidden flex flex-col bg-[#081423]"
              >
                <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-start justify-between gap-3 bg-[#17304D]">
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-[#D4A95F] font-semibold">
                      {snippet.tag}
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-[#E8EEF5]">
                      {snippet.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#9FB0C3]">{snippet.explanation}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(snippet.id, snippet.code)}
                    aria-label={`Copy ${snippet.title}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#E8EEF5] bg-[#12263F] border border-white/15 hover:border-[#D4A95F]/60 rounded-md cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4A95F]"
                  >
                    {copiedId === snippet.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === snippet.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="flex-1 bg-[#081423]">
                  <CodeHighlight
                    code={snippet.code}
                    language={snippet.tag === 'SQL' ? 'sql' : 'dax'}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Experience Timeline (Vertical Rail + Gold Dots) */}
        <section id="experience" aria-labelledby="exp-heading" className="space-y-6 scroll-mt-20">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-[var(--accent-gold-ink)]">Experience</p>
            <h2 id="exp-heading" className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[var(--text-primary)]">
              Experience Timeline
            </h2>
            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-[1.6]">
              7+ years across MIS analytics, Power BI development, and operational data reporting.
            </p>
          </div>

          <div className="portfolio-card p-6 sm:p-8">
            <div className="relative pl-6 sm:pl-8 space-y-8 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[var(--border-subtle)]">
              {EXPERIENCE_TIMELINE.map((exp) => (
                <div key={`${exp.company}-${exp.period}`} className="relative grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6">
                  {/* Gold Timeline Node */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-6 sm:-left-8 top-1.5 w-3 h-3 rounded-full bg-[var(--accent-gold)] ring-4 ring-[var(--bg-surface)]"
                  />

                  <div className="md:col-span-4 space-y-1">
                    <p className="font-mono text-xs font-semibold text-[var(--accent-gold-ink)]">{exp.period}</p>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">{exp.role}</h3>
                    <p className="text-sm font-medium text-[var(--accent-secondary)]">{exp.company}</p>
                  </div>

                  <ul className="md:col-span-8 space-y-2 text-sm sm:text-base text-[var(--text-muted)] leading-[1.6] list-disc pl-5">
                    {exp.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Grouped Skills */}
        <section id="skills" aria-labelledby="skills-heading" className="space-y-6 scroll-mt-20">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-[var(--accent-gold-ink)]">Skills</p>
            <h2 id="skills-heading" className="text-[26px] sm:text-[32px] font-bold tracking-tight text-[var(--text-primary)]">
              Technical Skills
            </h2>
            <p className="text-base sm:text-[17px] text-[var(--text-muted)] leading-[1.6]">
              Core stack across BI modeling, relational SQL, automated ETL workflows, and Excel reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SKILL_GROUPS.map((group) => {
              const Icon = SKILL_ICONS[group.group];
              return (
                <div key={group.group} className="portfolio-card portfolio-card-interactive p-5 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[var(--accent-gold-ink)] shrink-0" />
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{group.group}</h3>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[var(--text-muted)]">
                    {group.items.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. Certifications & Contact */}
        <section id="contact" aria-labelledby="contact-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-20">
          <div className="lg:col-span-6 portfolio-card p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-wider text-[var(--accent-gold-ink)]">Credentials</p>
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-[var(--accent-gold-ink)]" />
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Certifications &amp; Training</h2>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {CERTIFICATIONS.map((cert) => (
                <div
                  key={cert.title}
                  className="py-3 first:pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{cert.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">{cert.issuer}</p>
                  </div>
                  <span className="text-xs font-semibold text-[var(--accent-gold-ink)] whitespace-nowrap">
                    {cert.status}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[var(--accent-gold-ink)]" />
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Education &amp; Languages</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {EDUCATION_ITEMS.map((edu) => (
                  <div key={edu.degree} className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2">
                    <p className="font-semibold text-[var(--text-primary)]">{edu.degree}</p>
                    <p className="text-[var(--text-muted)] mt-0.5">{edu.meta}</p>
                  </div>
                ))}
                <div className="rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2">
                  <p className="font-semibold text-[var(--text-primary)]">Languages</p>
                  <p className="text-[var(--text-muted)] mt-0.5">{LANGUAGES.join(' · ')}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[#12263F] text-[#E8EEF5] p-6 space-y-5 shadow-[var(--card-shadow)] flex flex-col justify-between">
            <div className="space-y-5">
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-wider text-[#D4A95F]">Get In Touch</p>
                <h2 id="contact-heading" className="text-xl sm:text-2xl font-bold text-white">
                  Contact Vipin Kumar
                </h2>
                <p className="text-sm text-[#9FB0C3]">{PROFILE.location}</p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center gap-2 text-[#E8EEF5] hover:text-[#D4A95F] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#D4A95F] shrink-0" />
                    <span>{PROFILE.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', PROFILE.email)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#17304D] border border-white/10 hover:border-[#D4A95F]/60 rounded-md cursor-pointer"
                  >
                    {copiedId === 'email' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'email' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <a
                    href={PROFILE.phoneHref}
                    className="inline-flex items-center gap-2 text-[#E8EEF5] hover:text-[#D4A95F] transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#D4A95F] shrink-0" />
                    <span>{PROFILE.phone}</span>
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4FC3F7] hover:underline"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn Profile</span>
                  </a>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4FC3F7] hover:underline"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub Repositories</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#9FB0C3]">Need a printable copy for hiring teams?</span>
              <a
                href={RESUME_PDF_URL}
                download={RESUME_DOWNLOAD_NAME}
                onClick={(e) => {
                  e.preventDefault();
                  void downloadVipinResumePdf();
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B1B2E] bg-[#D4A95F] hover:bg-[#dfb975] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4FC3F7]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Resume (PDF)</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>© {new Date().getFullYear()} Vipin Kumar · Power BI Developer &amp; BI Analyst</span>
          <span>Interactive workbench uses synthetic sample data only — no confidential company data.</span>
        </div>
      </footer>
    </div>
  );
}
