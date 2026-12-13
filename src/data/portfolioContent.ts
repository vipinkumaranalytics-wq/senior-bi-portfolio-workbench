export const PROFILE = {
  name: 'Vipin Kumar',
  headline: 'Power BI Developer | BI Analyst | Senior Data Analyst',
  location: 'Faridabad / Delhi NCR · Open to Remote / Hybrid',
  valueStatement:
    '7+ years turning manufacturing, sales, purchase, and operations data into governed Power BI dashboards, SQL data models, and automated reporting workflows.',
  linkedin: 'https://www.linkedin.com/in/vipin-kumar-5904643b3/',
  github: 'https://github.com/vipinkumaranalytics-wq',
  email: 'vipinfbd123@gmail.com',
  phone: '+91-8368420610',
  phoneHref: 'tel:+918368420610',
};

export const PROOF_ITEMS = [
  { value: '7+ years', label: 'BI, MIS & Operations Analytics' },
  { value: '15+ dashboards', label: 'Power BI Production Suites' },
  { value: 'Power BI · SQL · Python', label: 'End-to-End Analytics Stack' },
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
    title: 'Sales, Purchase & Rejections BI Suite',
    workbenchTab: 'sales',
    imageSrc: '/src/assets/images/case_sales_bi_preview_1797141737753.jpg',
    imageAlt: 'Executive Sales, Returns and Rejections Power BI dashboard preview',
    problem:
      'Sales, purchase, and rejection figures lived in disconnected spreadsheets, preventing leadership from seeing how plant rejections and returns were eroding margins.',
    approach:
      'Modeled a PostgreSQL star schema (sales, returns, and rejections facts with conformed Date, Product, Customer, Region, and Plant dimensions), standardized Power Query transforms, Pareto reason curves, and regional Row-Level Security.',
    outcome:
      'Consolidated executive and plant-level reporting into one trusted Power BI model; reduced manual reporting prep by [add result] and surfaced [add result] in top rejection drivers.',
    tools: ['Power BI', 'DAX', 'PostgreSQL', 'Power Query', 'Star Schema', 'RLS'],
    githubUrl: 'https://github.com/vipinkumaranalytics-wq',
  },
  {
    id: 'etl-cleaning-pipeline',
    title: 'ETL & Data Cleaning Pipeline',
    workbenchTab: 'etl',
    imageSrc: '/src/assets/images/case_etl_pipeline_preview_1797141738606.jpg',
    imageAlt: 'Automated ETL cleaning and deduplication architecture diagram',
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
    title: 'Sales Forecasting & Target Tracking',
    workbenchTab: 'forecast',
    imageSrc: '/src/assets/images/case_forecast_kpi_preview_1797141741775.jpg',
    imageAlt: 'Sales forecasting with confidence bands and target variance waterfall visual',
    problem:
      'Leadership lacked a single scorecard linking monthly target-vs-achievement variances across regions with seasonal demand projections for upcoming quarters.',
    approach:
      'Combined DAX Time Intelligence (YoY, MoM, YTD, rolling averages, attainment thresholds) and variance waterfalls with a Python Holt-Winters additive seasonal forecast and holdout MAPE validation.',
    outcome:
      'Delivered unified target attainment tracking and confidence-bounded forecasts, achieving [add result] backtest accuracy and [add result] faster monthly review readiness.',
    tools: ['Power BI', 'DAX Time Intelligence', 'Python (Holt-Winters)', 'PostgreSQL'],
    githubUrl: 'https://github.com/vipinkumaranalytics-wq',
  },
];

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
  WHERE order_date IS NOT NULL AND net_amount >= 0
)
SELECT sales_id, order_id, product_id, order_date, net_amount
FROM ranked
WHERE rn = 1;`,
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

Avg Monthly Sales =
AVERAGEX(
  VALUES('Date'[YearMonth]),
  CALCULATE([Total Sales])   -- context transition per month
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
    role: 'MIS Executive – Data Analyst',
    company: 'MRE Electronics',
    highlights: [
      'Architect and maintain sales, purchase, rejection, and target-vs-achievement dashboards in Power BI, SQL, and Power Query.',
      'Standardize KPI logic and automate recurring commercial and plant-quality reporting using SQL transformations and AI-assisted workflows.',
    ],
  },
  {
    period: 'Mar 2019 – Oct 2024',
    role: 'MIS Executive – Power BI & Operations Reporting',
    company: 'MRE Electronics',
    highlights: [
      'Designed end-to-end production, manpower, and target-achievement reporting suites directly for the Production Head.',
      'Built 15+ Power BI dashboards alongside Google AppSheet mobile apps and Google Sheets automation to replace fragmented manual tracking.',
    ],
  },
  {
    period: 'Earlier Experience (~3 Years)',
    role: 'Operations & MIS Reporting Coordinator',
    company: 'Sigma Electric Pvt. Ltd. & Track On Courier',
    highlights: [
      'Managed high-volume operational dispatch, billing reconciliation, and structured MIS data pipelines ensuring clean audit-ready daily reporting.',
      'Built disciplined spreadsheet validation and reconciliation workflows that later scaled into Power Query and SQL automation.',
    ],
  },
];

export const SKILL_GROUPS = [
  {
    group: 'BI & Modeling',
    items: ['Power BI', 'DAX', 'Star Schema', 'Row-Level Security (RLS)', 'KPI & Executive Dashboards'],
  },
  {
    group: 'SQL',
    items: ['SQL / PostgreSQL', 'CTEs', 'Window Functions', 'Analytical Views', 'Deduplication Queries'],
  },
  {
    group: 'ETL & Automation',
    items: ['Power Query', 'Python (Pandas) ETL', 'Google AppSheet', 'Google Sheets Automation', 'AI-Assisted Reporting'],
  },
  {
    group: 'Excel',
    items: ['Advanced Excel', 'Pivot Tables & Power Pivot', 'Dynamic Formulas', 'Automated MIS Templates'],
  },
] as const;

export const CERTIFICATIONS = [
  {
    title: 'AI Tools & Claude Workshop',
    issuer: 'be10x',
    status: 'Completed · Sep 2026',
  },
  {
    title: 'Advanced Excel Workshop',
    issuer: 'Ira Skills',
    status: 'Completed · Feb 2026',
  },
  {
    title: 'Microsoft PL-300 (Power BI Data Analyst), SQL & Data Analytics',
    issuer: 'Certification Track',
    status: 'In Progress',
  },
] as const;
