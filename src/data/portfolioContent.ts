export const PROFILE = {
  name: 'Vipin Kumar',
  headline: 'Power BI Developer | Business Intelligence Analyst | Senior Data Analyst',
  location: 'Faridabad / Delhi NCR, India · Open to Remote / Hybrid',
  valueStatement:
    '7+ years turning raw multi-source business data into executive Power BI dashboards covering sales, purchase, market rejections, target achievement, and forecasting — backed by PostgreSQL, Python ETL, Advanced Excel, and Google AppSheet mobile apps.',
  linkedin: 'https://www.linkedin.com/in/vipin-kumar-5904643b3/',
  github: 'https://github.com/vipinkumaranalytics-wq',
  email: 'vipinfbd123@gmail.com',
  phone: '+91-8368420610',
  phoneHref: 'tel:+918368420610',
};

export const PROOF_ITEMS = [
  { value: '7+ years', label: 'MIS, Operations & Sales Analytics' },
  { value: '15+ dashboards', label: 'Power BI Production Suites' },
  { value: 'Power BI · SQL · AppSheet', label: 'BI, Python ETL & Mobile Reporting' },
] as const;

export type WorkbenchTabId = 'sales' | 'etl' | 'forecast';

export interface CaseStudy {
  id: string;
  title: string;
  workbenchTab: WorkbenchTabId;
  imageSrc: string;
  imageAlt: string;
  problem: string;
  approach: string;
  outcome: string;
  tools: string[];
  githubUrl: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'sales-rejections-bi',
    title: 'Enterprise Sales, Purchase & Rejections BI Suite',
    workbenchTab: 'sales',
    imageSrc: '/src/assets/images/case_sales_bi_preview_1797141737753.jpg',
    imageAlt: 'Enterprise Sales, Purchase, Returns and Rejections Power BI dashboard preview',
    problem:
      'Salesperson targets, purchase-to-sales ratios, supplier spend, and market rejections lived in disconnected spreadsheets, preventing leadership from seeing how quality issues eroded margins.',
    approach:
      'Modeled a PostgreSQL star schema with drill-throughs, salesperson-wise target vs. achievement, monthly purchase trends, Pareto rejection analysis by product/customer, and regional Row-Level Security.',
    outcome:
      'Consolidated sales, purchase, and rejection reporting into one trusted Power BI suite; reduced manual reporting prep by [add result] and surfaced [add result] in top rejection drivers.',
    tools: ['Power BI', 'DAX', 'PostgreSQL', 'Power Query', 'Star Schema', 'Drill-through & RLS'],
    githubUrl: 'https://github.com/vipinkumaranalytics-wq',
  },
  {
    id: 'etl-cleaning-pipeline',
    title: 'Automated Data Cleaning & ETL Pipeline',
    workbenchTab: 'etl',
    imageSrc: '/src/assets/images/case_etl_pipeline_preview_1797141738606.jpg',
    imageAlt: 'Automated ETL cleaning and PostgreSQL star-schema architecture diagram',
    problem:
      'Daily Excel, CSV, and Google AppSheet exports arrived with inconsistent text casing, mixed date formats, null business keys, and duplicate order rows that skewed downstream KPIs.',
    approach:
      'Built an automated Python (Pandas) and Power Query M cleaning pipeline with staging-to-core SQL window-function deduplication, 14 data quality checks, and reject quarantine logging.',
    outcome:
      'Replaced manual spreadsheet cleanup with an auditable pipeline, eliminating [add result] duplicate records and cutting data preparation effort by [add result].',
    tools: ['Python (Pandas)', 'PostgreSQL', 'Power Query M', 'SQL Window Functions', 'Google AppSheet'],
    githubUrl: 'https://github.com/vipinkumaranalytics-wq',
  },
  {
    id: 'sales-forecast-kpi',
    title: 'Target vs. Achievement & Forecast Dashboard',
    workbenchTab: 'forecast',
    imageSrc: '/src/assets/images/case_forecast_kpi_preview_1797141741775.jpg',
    imageAlt: 'Sales forecasting with confidence bands and target variance waterfall visual',
    problem:
      'Leadership lacked a single scorecard linking monthly target-vs-achievement variances across regions and salespersons with seasonal demand projections for upcoming quarters.',
    approach:
      'Combined DAX Time Intelligence (YoY, MoM, YTD, rolling averages, attainment thresholds) and variance waterfalls with a Python Holt-Winters additive seasonal forecast and holdout MAPE validation.',
    outcome:
      'Delivered unified target attainment tracking and confidence-bounded forecasts, achieving [add result] backtest accuracy and [add result] faster monthly review readiness.',
    tools: ['Power BI', 'DAX Time Intelligence', 'Python (Holt-Winters)', 'Forecasting & Variance'],
    githubUrl: 'https://github.com/vipinkumaranalytics-wq',
  },
];

export const APPSHEET_SPOTLIGHT = {
  title: 'Real-Time Business Monitoring & Sales Tracking Apps (Google AppSheet)',
  summary:
    'Independently designed and deployed mobile-first Google AppSheet applications extending live sales activity and operations reporting beyond the desktop for field and management teams — without dedicated app-development support.',
  highlights: [
    'Mobile-first live sales & activity capture',
    'AI-assisted Google Sheets automation',
    'Eliminated repetitive manual MIS data entry',
  ],
  tools: ['Google AppSheet', 'Google Sheets Automation', 'Mobile MIS'],
} as const;

export interface CodeSnippetItem {
  id: string;
  tag: 'SQL' | 'DAX';
  title: string;
  explanation: string;
  code: string;
}

export const SQL_DAX_SNIPPETS: CodeSnippetItem[] = [
  {
    id: 'sql-dedup',
    tag: 'SQL',
    title: 'CTE + Window Function Deduplication',
    explanation: 'Keeps only the latest confirmed row per (order_id, product_id) before loading the core fact table.',
    code: `WITH ranked AS (
  SELECT *,
    ROW_NUMBER() OVER (
      PARTITION BY order_id, product_id
      ORDER BY updated_at DESC, ingested_at DESC
    ) AS rn
  FROM staging.sales_raw
)
SELECT sales_id, order_id, product_id, order_date, net_amount
FROM ranked
WHERE rn = 1
  AND order_date IS NOT NULL
  AND net_amount >= 0; -- failing rows go to a reject/quarantine table`,
  },
  {
    id: 'sql-running-total',
    tag: 'SQL',
    title: 'Monthly Running Total (YTD) & MoM Window',
    explanation: 'Computes cumulative year-to-date sales and month-over-month growth in one pass over aggregated months.',
    code: `WITH monthly AS (
  SELECT d.year, d.month_start, SUM(s.net_amount) AS sales
  FROM core.fact_sales s
  JOIN core.dim_date d ON d.date_key = s.date_key
  GROUP BY 1, 2
)
SELECT
  month_start,
  sales,
  SUM(sales) OVER (PARTITION BY year ORDER BY month_start) AS ytd_sales,
  ROUND(100.0 * (sales - LAG(sales) OVER (ORDER BY month_start))
    / NULLIF(LAG(sales) OVER (ORDER BY month_start), 0), 2) AS mom_pct
FROM monthly;`,
  },
  {
    id: 'dax-yoy-context',
    tag: 'DAX',
    title: 'YoY Growth & CALCULATE Context Transition',
    explanation: 'Uses SAMEPERIODLASTYEAR inside CALCULATE and triggers row-to-filter context transition inside AVERAGEX.',
    code: `Sales LY =
CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Date'[Date]))

Sales YoY % =
DIVIDE([Total Sales] - [Sales LY], [Sales LY])
-- Note: Sales YoY % requires a marked Date table

Avg Monthly Sales =
AVERAGEX(
  VALUES('Date'[YearMonth]),
  [Total Sales] -- measure reference triggers context transition automatically
)`,
  },
  {
    id: 'dax-rls',
    tag: 'DAX',
    title: 'Dynamic Row-Level Security (RLS) Rule',
    explanation: 'Filters dim_region by the signed-in user email so single-direction relationships restrict all fact tables.',
    code: `// Applied on table: dim_region
[region_manager_email] = USERPRINCIPALNAME()`,
  },
];

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  highlights: string[];
}

export const EXPERIENCE_TIMELINE: ExperienceItem[] = [
  {
    period: 'May 2025 – Present',
    role: 'MIS Executive – Data Analyst (Power BI & SQL)',
    company: 'MRE Electronics',
    highlights: [
      'Sales Analytics: Built Power BI dashboards for salesperson-wise target vs. achievement, top salespersons, top products and items, and major-customer analysis.',
      'Purchase Analytics: Developed purchase dashboards covering monthly purchase trend, top suppliers, top materials bought each month, and purchase-to-sales ratio against sales trend.',
      'Quality & Market Insight: Tracked market rejections and returns, giving management clear visibility of quality issues by product and customer.',
      'Company-wide Reporting: Consolidated sales, purchase and overall company data using SQL and Power Query into one consistent reporting layer for leadership.',
    ],
  },
  {
    period: 'Mar 2019 – Oct 2024',
    role: 'MIS Executive – Power BI & Operations Reporting',
    company: 'MRE Electronics',
    highlights: [
      'Operations MIS: Managed and reported daily operations data including sales, line-wise material production, manpower per line, and production targets.',
      'Management Reporting: Presented production and sales performance directly to the Production Head, supporting decisions on line output, manpower, and targets.',
      'Power BI MIS & Automation: Transitioned manual Excel reporting into 15+ Power BI dashboards with data validation, Google AppSheet mobile apps, and AI-assisted Google Sheets automation.',
    ],
  },
  {
    period: 'Earlier Experience',
    role: 'Computer Operator',
    company: 'Track On Courier & Sigma Electric Pvt. Ltd. (~3 years)',
    highlights: [
      'Data entry, record keeping and reporting using Excel and Advanced Excel, which built the foundation for later BI work.',
    ],
  },
];

export const SKILL_GROUPS = [
  {
    group: 'BI & Modeling',
    items: ['Power BI', 'DAX', 'Star Schema & Drill-through', 'Row-Level Security (RLS)', 'Forecasting & Variance Analysis'],
  },
  {
    group: 'SQL',
    items: ['SQL / PostgreSQL', 'CTEs & Window Functions', 'Analytical Views', 'Deduplication Queries', 'Multi-Source Consolidation'],
  },
  {
    group: 'ETL & Automation',
    items: ['Power Query', 'Python (Pandas) ETL', 'Google AppSheet', 'Google Sheets Automation', 'AI-Assisted Reporting'],
  },
  {
    group: 'Excel',
    items: ['Advanced Excel', 'Power Pivot', 'XLOOKUP / INDEX-MATCH', 'Dynamic Formulas', 'Automated MIS Templates'],
  },
] as const;

export const CERTIFICATIONS = [
  {
    title: 'AI Tools & Claude Workshop',
    issuer: 'be10x',
    status: 'Completed · Sep 2026',
  },
  {
    title: 'Advanced Excel Workshop (3 hrs)',
    issuer: 'Ira Skills',
    status: 'Completed · Feb 2026',
  },
  {
    title: 'Microsoft Power BI (PL-300), SQL & Data Analytics',
    issuer: 'Certification Track',
    status: 'In Progress',
  },
] as const;

export const EDUCATION_ITEMS = [
  {
    degree: 'B.A. — Delhi University (SOL)',
    meta: '2019',
  },
  {
    degree: 'PGDC (1-Year Computer Course)',
    meta: '2014–15 · MS Office, Excel, CorelDRAW & applications',
  },
  {
    degree: '12th & 10th — HBSE Haryana',
    meta: '2016 & 2014',
  },
] as const;

export const LANGUAGES = ['Hindi — Native', 'English — Professional'] as const;
