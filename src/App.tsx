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
  Layers,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Phone,
  Play,
  Sun,
  Workflow,
  X,
} from 'lucide-react';
import { Project1SalesSuite } from './components/Project1SalesSuite';
import { Project2ETLPipeline } from './components/Project2ETLPipeline';
import { Project3ForecastKPIs } from './components/Project3ForecastKPIs';
import {
  CASE_STUDIES,
  CERTIFICATIONS,
  EXPERIENCE_TIMELINE,
  PROFILE,
  PROOF_ITEMS,
  SKILL_GROUPS,
  SQL_DAX_SNIPPETS,
  type WorkbenchTabId,
} from './data/portfolioContent';
import { downloadVipinResumePdf } from './utils/resumePdf';

function renderOutcomeWithPlaceholder(text: string) {
  const parts = text.split(/(\[add result\])/g);
  return parts.map((part, idx) =>
    part === '[add result]' ? (
      <span
        key={idx}
        className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#B08D57]/15 text-[#8A6A38] dark:text-[#D4B47C] border border-[#B08D57]/40"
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
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workbenchTab, setWorkbenchTab] = useState<WorkbenchTabId>('sales');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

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
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1623] text-slate-900 dark:text-slate-100 transition-colors duration-200 overflow-x-hidden">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B1623]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#16324F] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B08D57]"
          >
            {PROFILE.name}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300" aria-label="Primary">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#16324F] dark:hover:text-[#D4B47C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B08D57]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#D4B47C]" /> : <Moon className="w-4 h-4 text-[#16324F]" />}
            </button>

            <button
              type="button"
              onClick={downloadVipinResumePdf}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#16324F] hover:bg-[#1f4266] dark:bg-[#B08D57] dark:text-[#0B1623] dark:hover:bg-[#c39f67] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Resume (PDF)</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1623] px-4 py-3 space-y-1"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#16324F] dark:hover:text-[#D4B47C] rounded-lg"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                downloadVipinResumePdf();
              }}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16324F] dark:bg-[#B08D57] dark:text-[#0B1623] rounded-lg cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Resume (PDF)</span>
            </button>
          </nav>
        )}
      </header>

      <main id="top" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-16 sm:space-y-20">
        {/* 1. Hero Section */}
        <section aria-labelledby="hero-heading" className="space-y-8">
          <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-2xl p-6 sm:p-10">
            <div className="max-w-3xl space-y-5">
              <p className="text-xs sm:text-sm font-medium text-[#8A6A38] dark:text-[#D4B47C]">
                {PROFILE.location}
              </p>

              <div className="space-y-2">
                <h1
                  id="hero-heading"
                  className="text-3xl sm:text-5xl font-bold tracking-tight text-[#16324F] dark:text-white text-balance"
                >
                  {PROFILE.name}
                </h1>
                <p className="text-base sm:text-xl font-semibold text-slate-700 dark:text-slate-200">
                  {PROFILE.headline}
                </p>
              </div>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {PROFILE.valueStatement}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={downloadVipinResumePdf}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#16324F] hover:bg-[#1f4266] dark:bg-[#B08D57] dark:text-[#0B1623] dark:hover:bg-[#c39f67] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Resume (PDF)</span>
                </button>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Linkedin className="w-4 h-4 text-[#16324F] dark:text-[#D4B47C]" />
                  <span>LinkedIn</span>
                </a>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Github className="w-4 h-4 text-[#16324F] dark:text-[#D4B47C]" />
                  <span>GitHub</span>
                </a>

                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Mail className="w-4 h-4 text-[#8A6A38] dark:text-[#D4B47C]" />
                  <span>Email</span>
                </a>
              </div>
            </div>

            {/* 2. Proof Strip (Strictly: 7+ years | 15+ dashboards | Power BI · SQL · Python) */}
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700/80 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {PROOF_ITEMS.map((item) => (
                <div key={item.value}>
                  <p className="font-display text-xl sm:text-2xl font-bold text-[#16324F] dark:text-[#D4B47C] tabular-nums">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Three Flagship Case Studies */}
        <section id="case-studies" aria-labelledby="cases-heading" className="space-y-6 scroll-mt-20">
          <div className="space-y-1">
            <h2 id="cases-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Flagship Case Studies
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              End-to-end BI architecture, ETL automation, and forecasting deliverables. Outcome metrics marked{' '}
              <span className="font-mono text-xs">[add result]</span> await verified employer sign-off figures.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {CASE_STUDIES.map((study) => (
              <article
                key={study.id}
                className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Screenshot / Preview Area */}
                  <div className="aspect-video w-full bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 overflow-hidden">
                    {!brokenImages[study.id] ? (
                      <img
                        src={study.imageSrc}
                        alt={study.imageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((prev) => ({ ...prev, [study.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6 text-center bg-gradient-to-br from-[#16324F] to-[#0B1623] text-white">
                        <span className="text-sm font-semibold">{study.title}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <h3 className="text-lg font-bold text-[#16324F] dark:text-white">{study.title}</h3>

                    <dl className="space-y-3 text-xs sm:text-sm leading-relaxed">
                      <div>
                        <dt className="font-semibold text-slate-900 dark:text-slate-100">Business Problem</dt>
                        <dd className="mt-0.5 text-slate-600 dark:text-slate-300">{study.problem}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900 dark:text-slate-100">Approach</dt>
                        <dd className="mt-0.5 text-slate-600 dark:text-slate-300">{study.approach}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900 dark:text-slate-100">Outcome</dt>
                        <dd className="mt-0.5 text-slate-600 dark:text-slate-300">
                          {renderOutcomeWithPlaceholder(study.outcome)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-900 dark:text-slate-100">Tools</dt>
                        <dd className="mt-0.5 text-xs font-medium text-[#8A6A38] dark:text-[#D4B47C]">
                          {study.tools.join(' · ')}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="px-5 sm:px-6 py-4 border-t border-slate-100 dark:border-slate-700/80 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenDemo(study.workbenchTab)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#16324F] hover:bg-[#1f4266] dark:bg-[#B08D57] dark:text-[#0B1623] dark:hover:bg-[#c39f67] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Live demo</span>
                  </button>
                  <a
                    href={study.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 4. Interactive Workbench */}
        <section id="workbench" aria-labelledby="workbench-heading" className="space-y-6 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center px-2.5 py-1 rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold">
                Sample/synthetic data – not company data
              </div>
              <h2 id="workbench-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Interactive BI &amp; ETL Workbench
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Test the synthetic dataset generator, run the 14-rule deduplication pipeline, or adjust Holt-Winters forecast smoothing live.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Workbench Modules"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg self-start"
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
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    workbenchTab === id
                      ? 'bg-white dark:bg-[#16324F] text-[#16324F] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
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
          <div className="space-y-1">
            <h2 id="sqldax-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              SQL &amp; DAX Engineering Snippets
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Production-style PostgreSQL window queries and DAX modeling patterns used across reporting suites.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {SQL_DAX_SNIPPETS.map((snippet) => (
              <div
                key={snippet.id}
                className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3 bg-slate-50 dark:bg-slate-800/60">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#8A6A38] dark:text-[#D4B47C] font-semibold">
                      <span>{snippet.tag}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {snippet.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{snippet.explanation}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(snippet.id, snippet.code)}
                    aria-label={`Copy ${snippet.title}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md cursor-pointer shrink-0"
                  >
                    {copiedId === snippet.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedId === snippet.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <pre className="p-4 sm:p-5 text-xs leading-relaxed font-mono text-slate-800 dark:text-slate-200 overflow-x-auto flex-1">
                  {snippet.code}
                </pre>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Experience Timeline */}
        <section id="experience" aria-labelledby="exp-heading" className="space-y-6 scroll-mt-20">
          <div className="space-y-1">
            <h2 id="exp-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Experience Timeline
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              7+ years across MIS analytics, Power BI development, and operational data reporting.
            </p>
          </div>

          <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl divide-y divide-slate-200 dark:divide-slate-700/80">
            {EXPERIENCE_TIMELINE.map((exp) => (
              <div key={`${exp.company}-${exp.period}`} className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6">
                <div className="md:col-span-4 space-y-1">
                  <p className="font-mono text-xs font-semibold text-[#8A6A38] dark:text-[#D4B47C]">{exp.period}</p>
                  <h3 className="text-base font-bold text-[#16324F] dark:text-white">{exp.role}</h3>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{exp.company}</p>
                </div>
                <ul className="md:col-span-8 space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {exp.highlights.map((item) => (
                    <li key={item} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Grouped Skills */}
        <section id="skills" aria-labelledby="skills-heading" className="space-y-6 scroll-mt-20">
          <div className="space-y-1">
            <h2 id="skills-heading" className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Technical Skills
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Core stack across BI modeling, relational SQL, automated ETL workflows, and Excel reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SKILL_GROUPS.map((group) => {
              const Icon = SKILL_ICONS[group.group];
              return (
                <div
                  key={group.group}
                  className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-[#8A6A38] dark:text-[#D4B47C] shrink-0" />
                    <h3 className="text-sm font-bold text-[#16324F] dark:text-white">{group.group}</h3>
                  </div>
                  <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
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
          <div className="lg:col-span-6 bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-[#8A6A38] dark:text-[#D4B47C]" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Certifications &amp; Training</h2>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-700/70">
              {CERTIFICATIONS.map((cert) => (
                <div key={cert.title} className="py-3.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{cert.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{cert.issuer}</p>
                  </div>
                  <span className="text-xs font-medium text-[#8A6A38] dark:text-[#D4B47C] whitespace-nowrap">
                    {cert.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#16324F] dark:bg-[#112236] border border-[#16324F] dark:border-slate-700/80 text-white rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <h2 id="contact-heading" className="text-xl font-bold text-white">
                Contact Vipin Kumar
              </h2>
              <p className="text-xs sm:text-sm text-slate-200">{PROFILE.location}</p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/15">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 text-slate-100 hover:text-[#D4B47C] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#D4B47C] shrink-0" />
                  <span>{PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy('email', PROFILE.email)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-md cursor-pointer"
                >
                  {copiedId === 'email' ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === 'email' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
                <a
                  href={PROFILE.phoneHref}
                  className="inline-flex items-center gap-2 text-slate-100 hover:text-[#D4B47C] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#D4B47C] shrink-0" />
                  <span>{PROFILE.phone}</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4B47C] hover:underline"
                >
                  <Linkedin className="w-4 h-4" />
                  <span>LinkedIn Profile</span>
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4B47C] hover:underline"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub Repositories</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1623] py-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>© {new Date().getFullYear()} Vipin Kumar · Power BI Developer &amp; BI Analyst</span>
          <span>Interactive workbench uses synthetic sample data only — no confidential company data.</span>
        </div>
      </footer>
    </div>
  );
}
