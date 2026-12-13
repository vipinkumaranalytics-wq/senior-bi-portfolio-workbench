import type { PortfolioComputedStats } from './biDataEngine';

export interface RepoFile {
  path: string;
  language: 'sql' | 'python' | 'dax' | 'm' | 'yaml' | 'markdown' | 'json';
  summary: string;
  content: string;
}

export interface RepoBlueprint {
  id: 'repo1' | 'repo2' | 'repo3';
  name: string;
  title: string;
  subtitle: string;
  stack: string[];
  treeText: string;
  files: RepoFile[];
}

export const REPO_BLUEPRINTS: RepoBlueprint[] = [
  {
    id: 'repo1',
    name: 'sales-returns-rejections-bi-suite',
    title: 'Enterprise Sales, Returns & Rejections BI Suite',
    subtitle: 'PostgreSQL star schema + Power BI + DAX | Synthetic 50k-row manufacturing & distribution ledger',
    stack: ['PostgreSQL', 'SQL Window Functions', 'Power BI', 'DAX', 'RLS', 'Python'],
    treeText: `sales-returns-rejections-bi-suite/
├── README.md
├── LICENSE
├── .gitignore
├── requirements.txt
├── data/
│   ├── raw/                  # synthetic CSVs (50k rows + dupes/nulls)
│   ├── processed/
│   └── data_dictionary.md
├── sql/
│   ├── 01_schema_star.sql
│   ├── 02_load_staging.sql
│   ├── 03_dedup.sql
│   ├── 04_analytics_queries.sql
│   ├── 05_views_for_powerbi.sql
│   └── 06_indexes_explain.sql
├── python/
│   ├── generate_synthetic_data.py
│   └── load_to_postgres.py
├── powerbi/
│   ├── SalesReturns.pbix
│   ├── measures.dax
│   └── theme.json
├── docs/
│   ├── architecture.png
│   ├── data_model.png
│   └── insights.md
├── images/
│   ├── dashboard_exec.png
│   ├── dashboard_returns.png
│   └── demo.gif
└── tests/
    └── test_data_quality.sql`,
    files: [
      {
        path: 'python/generate_synthetic_data.py',
        language: 'python',
        summary: 'Generates 50,000 synthetic sales rows with realistic ~8.4% duplicates, returns, plant rejections, and controlled nulls.',
        content: `"""
generate_synthetic_data.py
Generates 50,000 synthetic manufacturing & distribution sales rows
alongside correlated returns, plant rejections, duplicate bursts, and nulls.
"""
import os
import random
from datetime import datetime, timedelta
import numpy as np
import pandas as pd

SEED = 20260412
rng = np.random.default_rng(SEED)
random.seed(SEED)

OUTPUT_DIR = os.path.join("data", "raw")
os.makedirs(OUTPUT_DIR, exist_ok=True)

REGIONS = ["West", "North", "South", "East"]
REGION_WEIGHTS = [0.34, 0.28, 0.23, 0.15]
PLANTS = {
    "West": "Pune Plant-A",
    "South": "Chennai Plant-B",
    "North": "Manesar Plant-C",
    "East": "Ahmedabad Plant-D",
}

PRODUCTS = [
    ("IV-402", "High-Pressure Gate Valve 4\\"", "Industrial Valves", 14800),
    ("IV-418", "SS316 Ball Valve Flanged", "Industrial Valves", 19200),
    ("PB-109", "Tapered Roller Bearing 6208", "Precision Bearings", 4600),
    ("PB-144", "Ceramic Hybrid Spindle Bearing", "Precision Bearings", 8900),
    ("HP-701", "Axial Piston Hydraulic Pump", "Hydraulic Pumps", 42500),
    ("HP-715", "Variable Vane Gear Pump", "Hydraulic Pumps", 31800),
    ("CM-210", "PLC Analog I/O Controller", "Control Modules", 24500),
    ("CM-255", "Proportional Pressure Sensor", "Control Modules", 11200),
    ("SG-031", "Viton O-Ring Kit 250pc", "Seals & Gaskets", 3100),
    ("SG-088", "Spiral Wound PTFE Gasket", "Seals & Gaskets", 5400),
]

REASONS = [
    ("DEF-WELD", "Weld Seam Micro-Fracture", 0.34),
    ("PKG-DMG", "Transit Packaging Crush", 0.25),
    ("SPEC-ERR", "Tolerance Spec Deviation", 0.19),
    ("MOIST-EXP", "Moisture / Corrosion Exposure", 0.11),
    ("DOC-MISMATCH", "Batch / Invoice Mismatch", 0.06),
    ("LATE-DEL", "SLA Window Breach", 0.05),
]

def main(n_rows: int = 50000) -> None:
    start_date = datetime(2024, 1, 1)
    sales_rows, return_rows, rejection_rows = [], [], []

    for i in range(1, n_rows + 1):
        region = rng.choice(REGIONS, p=REGION_WEIGHTS)
        plant = PLANTS[region]
        sku, prod_name, category, price = random.choice(PRODUCTS)
        order_dt = start_date + timedelta(days=int(rng.integers(0, 1095)))
        units = int(rng.integers(1, 22))
        discount = float(rng.uniform(0.92, 1.0))
        net_amount = round(units * price * discount, 2)

        sales_id = f"SL-{100000 + i}"
        order_id = f"ORD-{order_dt.year}-{10000 + i}"
        cust_id = f"C-{101 + int(rng.integers(0, 40))}"
        updated_at = (order_dt + timedelta(hours=int(rng.integers(1, 48)))).isoformat()

        # Inject controlled data messiness (~1.8% nulls / negative anomalies)
        raw_date = order_dt.strftime("%d/%m/%Y") if rng.random() < 0.7 else order_dt.strftime("%Y-%m-%d")
        if rng.random() < 0.008:
            raw_date = None
        if rng.random() < 0.007:
            net_amount = -abs(net_amount)

        sales_rows.append({
            "sales_id": sales_id,
            "order_id": order_id,
            "product_id": sku,
            "product_name": prod_name,
            "category": category,
            "customer_id": cust_id,
            "region": f" {region.lower()} " if rng.random() < 0.15 else region,
            "plant": plant,
            "order_date": raw_date,
            "units_sold": units,
            "net_amount": net_amount,
            "updated_at": updated_at,
            "ingested_at": datetime.utcnow().isoformat(),
        })

        # Return & Rejection probabilities (elevated in North & Industrial Valves)
        ret_prob = 0.075 + (0.048 if region == "North" else 0.0) + (0.032 if category == "Industrial Valves" else 0.0)
        if net_amount and net_amount > 0 and rng.random() < ret_prob:
            ret_units = max(1, min(units, int(np.ceil(units * rng.uniform(0.15, 0.45)))))
            ret_amt = round((ret_units / units) * net_amount, 2)
            r_codes, _, r_weights = zip(*REASONS)
            reason_code = rng.choice(r_codes, p=r_weights)

            return_rows.append({
                "return_id": f"RT-{len(return_rows) + 1:06d}",
                "sales_id": sales_id,
                "order_id": order_id,
                "product_id": sku,
                "return_date": (order_dt + timedelta(days=int(rng.integers(3, 21)))).strftime("%Y-%m-%d"),
                "return_units": ret_units,
                "return_amount": ret_amt,
                "reason_code": reason_code,
            })

            if rng.random() < 0.78:
                rejection_rows.append({
                    "rejection_id": f"RJ-{len(rejection_rows) + 1:06d}",
                    "sales_id": sales_id,
                    "plant": plant,
                    "product_id": sku,
                    "inspection_date": (order_dt + timedelta(days=int(rng.integers(1, 10)))).strftime("%Y-%m-%d"),
                    "rejected_units": ret_units,
                    "rejection_value": ret_amt,
                    "reason_code": reason_code,
                })

    df_sales = pd.DataFrame(sales_rows)
    # Inject ~8.4% stale duplicates for deduplication pipeline validation
    dupes = df_sales.sample(frac=0.091, random_state=SEED).copy()
    dupes["updated_at"] = "2024-01-01T00:00:00"
    df_sales_raw = pd.concat([df_sales, dupes], ignore_index=True).sample(frac=1.0, random_state=SEED)

    df_sales_raw.to_csv(os.path.join(OUTPUT_DIR, "sales_raw.csv"), index=False)
    pd.DataFrame(return_rows).to_csv(os.path.join(OUTPUT_DIR, "returns_raw.csv"), index=False)
    pd.DataFrame(rejection_rows).to_csv(os.path.join(OUTPUT_DIR, "rejections_raw.csv"), index=False)
    print(f"Generated {len(df_sales_raw):,} raw sales rows, {len(return_rows):,} returns, {len(rejection_rows):,} rejections.")

if __name__ == "__main__":
    main()
`,
      },
      {
        path: 'sql/01_schema_star.sql',
        language: 'sql',
        summary: 'PostgreSQL star schema DDL with 3 fact tables and 5 conformed dimension tables.',
        content: `-- 01_schema_star.sql
-- PostgreSQL Star Schema: Enterprise Sales, Returns & Rejections BI Suite

CREATE SCHEMA IF NOT EXISTS staging;
CREATE SCHEMA IF NOT EXISTS core;
CREATE SCHEMA IF NOT EXISTS analytics;

CREATE TABLE IF NOT EXISTS core.dim_date (
    date_key        INTEGER PRIMARY KEY,         -- YYYYMMDD
    full_date       DATE NOT NULL UNIQUE,
    year            SMALLINT NOT NULL,
    quarter         SMALLINT NOT NULL,
    month_num       SMALLINT NOT NULL,
    month_name      VARCHAR(12) NOT NULL,
    month_start     DATE NOT NULL,
    year_month      CHAR(7) NOT NULL
);

CREATE TABLE IF NOT EXISTS core.dim_region (
    region_key      SERIAL PRIMARY KEY,
    region_name     VARCHAR(40) NOT NULL UNIQUE,
    zone_director   VARCHAR(80) NOT NULL
);

CREATE TABLE IF NOT EXISTS core.dim_plant (
    plant_key       SERIAL PRIMARY KEY,
    plant_name      VARCHAR(80) NOT NULL UNIQUE,
    region_key      INTEGER REFERENCES core.dim_region(region_key)
);

CREATE TABLE IF NOT EXISTS core.dim_product (
    product_key     SERIAL PRIMARY KEY,
    product_id      VARCHAR(24) NOT NULL UNIQUE,
    product_name    VARCHAR(120) NOT NULL,
    category        VARCHAR(60) NOT NULL,
    unit_list_price NUMERIC(12, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS core.dim_customer (
    customer_key    SERIAL PRIMARY KEY,
    customer_id     VARCHAR(24) NOT NULL UNIQUE,
    customer_name   VARCHAR(120) NOT NULL,
    segment_tier    VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS core.fact_sales (
    sales_id        VARCHAR(32) PRIMARY KEY,
    order_id        VARCHAR(32) NOT NULL,
    date_key        INTEGER NOT NULL REFERENCES core.dim_date(date_key),
    product_key     INTEGER NOT NULL REFERENCES core.dim_product(product_key),
    customer_key    INTEGER NOT NULL REFERENCES core.dim_customer(customer_key),
    region_key      INTEGER NOT NULL REFERENCES core.dim_region(region_key),
    plant_key       INTEGER NOT NULL REFERENCES core.dim_plant(plant_key),
    units_sold      INTEGER NOT NULL CHECK (units_sold > 0),
    net_amount      NUMERIC(14, 2) NOT NULL CHECK (net_amount >= 0),
    updated_at      TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS core.fact_returns (
    return_id       VARCHAR(32) PRIMARY KEY,
    sales_id        VARCHAR(32) NOT NULL REFERENCES core.fact_sales(sales_id),
    date_key        INTEGER NOT NULL REFERENCES core.dim_date(date_key),
    product_key     INTEGER NOT NULL REFERENCES core.dim_product(product_key),
    return_units    INTEGER NOT NULL CHECK (return_units > 0),
    return_amount   NUMERIC(14, 2) NOT NULL CHECK (return_amount >= 0),
    reason_code     VARCHAR(24) NOT NULL
);

CREATE TABLE IF NOT EXISTS core.fact_rejections (
    rejection_id    VARCHAR(32) PRIMARY KEY,
    sales_id        VARCHAR(32) NOT NULL REFERENCES core.fact_sales(sales_id),
    date_key        INTEGER NOT NULL REFERENCES core.dim_date(date_key),
    plant_key       INTEGER NOT NULL REFERENCES core.dim_plant(plant_key),
    product_key     INTEGER NOT NULL REFERENCES core.dim_product(product_key),
    rejected_units  INTEGER NOT NULL CHECK (rejected_units > 0),
    rejection_value NUMERIC(14, 2) NOT NULL,
    reason_code     VARCHAR(24) NOT NULL
);
`,
      },
      {
        path: 'sql/03_dedup.sql',
        language: 'sql',
        summary: 'Deterministic window-function deduplication keeping latest updated_at per (order_id, product_id).',
        content: `-- 03_dedup.sql
-- Window-function deduplication on business key (order_id, product_id)

TRUNCATE TABLE core.fact_sales;

WITH ranked AS (
    SELECT
        s.*,
        ROW_NUMBER() OVER (
            PARTITION BY s.order_id, s.product_id
            ORDER BY s.updated_at DESC, s.ingested_at DESC
        ) AS rn
    FROM staging.sales_raw s
    WHERE s.order_date IS NOT NULL
      AND s.net_amount >= 0
      AND s.units_sold > 0
)
INSERT INTO core.fact_sales (
    sales_id, order_id, date_key, product_key, customer_key,
    region_key, plant_key, units_sold, net_amount, updated_at
)
SELECT
    r.sales_id,
    r.order_id,
    TO_CHAR(r.order_date, 'YYYYMMDD')::INTEGER AS date_key,
    dp.product_key,
    dc.customer_key,
    dr.region_key,
    dpl.plant_key,
    r.units_sold,
    r.net_amount,
    r.updated_at
FROM ranked r
JOIN core.dim_product dp  ON dp.product_id = r.product_id
JOIN core.dim_customer dc ON dc.customer_id = r.customer_id
JOIN core.dim_region dr   ON dr.region_name = INITCAP(TRIM(r.region))
JOIN core.dim_plant dpl   ON dpl.plant_name = r.plant
WHERE r.rn = 1;
`,
      },
      {
        path: 'sql/04_analytics_queries.sql',
        language: 'sql',
        summary: 'Return rate, MoM growth, YTD running total, 3-month rolling average, and Pareto rejection curve.',
        content: `-- 04_analytics_queries.sql
-- Executive Monthly KPIs + Pareto Reason Analysis

WITH monthly AS (
    SELECT
        d.year,
        d.month_num,
        d.month_start,
        SUM(s.net_amount)                 AS sales,
        COALESCE(SUM(r.return_amount), 0) AS returns
    FROM core.fact_sales s
    JOIN core.dim_date d      ON d.date_key = s.date_key
    LEFT JOIN core.fact_returns r ON r.sales_id = s.sales_id
    GROUP BY 1, 2, 3
)
SELECT
    month_start,
    sales,
    returns,
    ROUND(100.0 * returns / NULLIF(sales, 0), 2) AS return_pct,
    ROUND(
        100.0 * (sales - LAG(sales) OVER w) / NULLIF(LAG(sales) OVER w, 0),
        2
    ) AS mom_pct,
    SUM(sales) OVER (PARTITION BY year ORDER BY month_start) AS ytd_sales,
    ROUND(
        AVG(sales) OVER (ORDER BY month_start ROWS BETWEEN 2 PRECEDING AND CURRENT ROW),
        2
    ) AS rolling_3m_avg
FROM monthly
WINDOW w AS (ORDER BY month_start)
ORDER BY month_start;

-- Top Rejection Reasons (Pareto Analysis)
WITH reason_counts AS (
    SELECT
        reason_code,
        SUM(rejected_units)  AS rejected_units,
        SUM(rejection_value) AS value_loss
    FROM core.fact_rejections
    GROUP BY 1
)
SELECT
    reason_code,
    rejected_units,
    value_loss,
    ROUND(100.0 * rejected_units / SUM(rejected_units) OVER (), 1) AS share_pct,
    ROUND(
        100.0 * SUM(rejected_units) OVER (ORDER BY rejected_units DESC)
        / SUM(rejected_units) OVER (),
        1
    ) AS cum_pct
FROM reason_counts
ORDER BY rejected_units DESC;
`,
      },
      {
        path: 'powerbi/measures.dax',
        language: 'dax',
        summary: 'Enterprise DAX measures table: Time Intelligence, Rolling 3M (month grain), Pareto, Target Attainment & RLS.',
        content: `// =========================================================
// Date Table (Mark as Date Table on 'Date'[Date])
// =========================================================
Date =
ADDCOLUMNS(
    CALENDAR(DATE(2024, 1, 1), DATE(2027, 12, 31)),
    "Year", YEAR([Date]),
    "MonthNum", MONTH([Date]),
    "Month", FORMAT([Date], "MMM"),
    "YearMonth", FORMAT([Date], "YYYY-MM"),
    "Quarter", "Q" & FORMAT([Date], "Q")
)

// =========================================================
// Core Revenue, Returns & Rejections Measures
// =========================================================
Total Sales = SUM(fact_sales[net_amount])
Total Units = SUM(fact_sales[units_sold])
Total Returns = SUM(fact_returns[return_amount])
Total Rejected Units = SUM(fact_rejections[rejected_units])
Total Rejection Value = SUM(fact_rejections[rejection_value])

Return % = DIVIDE([Total Returns], [Total Sales], 0)
Rejection Rate % = DIVIDE([Total Rejected Units], [Total Units], 0)

// =========================================================
// Time Intelligence (YoY, MoM, YTD, Month-Grain Rolling 3M)
// =========================================================
Sales LY = CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Date'[Date]))
Sales YoY % = DIVIDE([Total Sales] - [Sales LY], [Sales LY])

Sales PM = CALCULATE([Total Sales], DATEADD('Date'[Date], -1, MONTH))
Sales MoM % = DIVIDE([Total Sales] - [Sales PM], [Sales PM])

Sales YTD = TOTALYTD([Total Sales], 'Date'[Date])

Sales Rolling 3M Avg =
AVERAGEX(
    DATESINPERIOD('Date'[Date], MAX('Date'[Date]), -3, MONTH),
    CALCULATE(
        AVERAGEX(VALUES('Date'[YearMonth]), [Total Sales])
    )
)

// =========================================================
// Pareto Cumulative Rejection %
// =========================================================
Rejection Pareto Cum % =
VAR CurrentUnits = [Total Rejected Units]
VAR AllUnits = CALCULATE([Total Rejected Units], ALLSELECTED(fact_rejections[reason_code]))
VAR CumUnits =
    SUMX(
        FILTER(
            ALLSELECTED(fact_rejections[reason_code]),
            [Total Rejected Units] >= CurrentUnits
        ),
        [Total Rejected Units]
    )
RETURN DIVIDE(CumUnits, AllUnits, 0)

// =========================================================
// Target Attainment & Dynamic Row-Level Security (RLS)
// =========================================================
Target = SUM(fact_target[target_amount])
Target Attainment % = DIVIDE([Total Sales], [Target])
Variance to Target = [Total Sales] - [Target]

Attainment Status =
VAR a = [Target Attainment %]
RETURN SWITCH(
    TRUE(),
    a >= 1.00, "On/Above Target",
    a >= 0.90, "At Risk",
    "Off Track"
)

// RLS Role Expression on dim_region[region_name]:
// [region_manager_email] = USERPRINCIPALNAME()
`,
      },
      {
        path: 'tests/test_data_quality.sql',
        language: 'sql',
        summary: 'Automated SQL assertions validating zero duplicate keys, zero orphan foreign keys, and positive revenue.',
        content: `-- test_data_quality.sql
-- Fails with non-zero count if any star schema integrity invariant breaks

SELECT 'dup_fact_sales' AS test_name, COUNT(*) AS failures
FROM (
    SELECT order_id, product_key
    FROM core.fact_sales
    GROUP BY 1, 2
    HAVING COUNT(*) > 1
) t
UNION ALL
SELECT 'negative_net_amount', COUNT(*)
FROM core.fact_sales
WHERE net_amount < 0
UNION ALL
SELECT 'orphan_returns', COUNT(*)
FROM core.fact_returns r
LEFT JOIN core.fact_sales s ON s.sales_id = r.sales_id
WHERE s.sales_id IS NULL;
`,
      },
    ],
  },
  {
    id: 'repo2',
    name: 'etl-cleaning-dedup-pipeline',
    title: 'Automated Data Cleaning, Dedup & ETL Pipeline',
    subtitle: 'Python Pandas + PostgreSQL staging→core + Power Query M mirror + 14-rule DQ audit log',
    stack: ['Python Pandas', 'PostgreSQL', 'Power Query M', 'Pytest', 'YAML Config'],
    treeText: `etl-cleaning-dedup-pipeline/
├── README.md
├── requirements.txt
├── config/config.yaml
├── data/
│   ├── raw/
│   ├── staging/
│   ├── clean/
│   └── rejects/
├── python/
│   ├── extract.py
│   ├── clean.py
│   ├── dedup.py
│   ├── validate.py
│   ├── load.py
│   └── run_pipeline.py
├── sql/
│   ├── staging.sql
│   ├── merge_upsert.sql
│   └── dq_checks.sql
├── powerquery/clean_sales.m
├── powerbi/DQ_Monitor.pbix
├── tests/test_clean.py
├── logs/.gitkeep
├── docs/
│   ├── architecture.png
│   └── dq_rules.md
└── images/`,
    files: [
      {
        path: 'python/clean.py',
        language: 'python',
        summary: 'Standardizes column names, normalizes string casing, parses mixed dates, quarantines invalid rows, and deduplicates.',
        content: `import logging
import pandas as pd

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)

VALID_REGIONS = {"North", "South", "East", "West"}

def clean_and_dedup(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    df = df.copy()
    df.columns = (
        df.columns.str.strip()
        .str.lower()
        .str.replace(r"\\W+", "_", regex=True)
    )

    for col in df.select_dtypes(include="object").columns:
        if col not in {"order_id", "product_id", "updated_at", "order_date"}:
            df[col] = df[col].astype(str).str.strip().str.replace(r"\\s+", " ", regex=True).str.title()

    df["order_date"] = pd.to_datetime(df["order_date"], errors="coerce", dayfirst=True)
    df["net_amount"] = pd.to_numeric(df["net_amount"], errors="coerce")
    df["units_sold"] = pd.to_numeric(df["units_sold"], errors="coerce")

    invalid_mask = (
        df["order_id"].isna()
        | df["product_id"].isna()
        | df["order_date"].isna()
        | df["net_amount"].isna()
        | (df["net_amount"] < 0)
        | df["units_sold"].isna()
        | (df["units_sold"] <= 0)
        | (~df["region"].isin(VALID_REGIONS))
    )

    bad = df[invalid_mask].copy()
    good = df[~invalid_mask].copy()

    before = len(good)
    good = (
        good.sort_values("updated_at")
        .drop_duplicates(subset=["order_id", "product_id"], keep="last")
    )
    dupes_removed = before - len(good)
    logging.info(
        "Raw: %d | Quarantined: %d | Dupes removed: %d (%.1f%%) | Clean: %d",
        len(df), len(bad), dupes_removed,
        100.0 * dupes_removed / max(before, 1), len(good),
    )
    return good, bad
`,
      },
      {
        path: 'powerquery/clean_sales.m',
        language: 'm',
        summary: 'Power Query M equivalent performing trim, title-case normalization, locale-safe date parsing, and key deduplication.',
        content: `let
    Source = Csv.Document(File.Contents("data/raw/sales_raw.csv"), [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    PromotedHeaders = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    TrimmedText = Table.TransformColumns(PromotedHeaders, {
        {"region", each Text.Proper(Text.Trim(_)), type text},
        {"customer_name", each Text.Proper(Text.Trim(_)), type text}
    }),
    TypedCols = Table.TransformColumnTypes(TrimmedText, {
        {"order_date", type date},
        {"units_sold", Int64.Type},
        {"net_amount", Currency.Type},
        {"updated_at", type datetimezone}
    }, "en-IN"),
    FilteredValid = Table.SelectRows(TypedCols, each [order_date] <> null and [net_amount] >= 0 and [units_sold] > 0),
    SortedLatest = Table.Sort(FilteredValid, {{"updated_at", Order.Descending}}),
    Buffered = Table.Buffer(SortedLatest),
    Deduped = Table.Distinct(Buffered, {"order_id", "product_id"})
in
    Deduped
`,
      },
      {
        path: 'sql/merge_upsert.sql',
        language: 'sql',
        summary: 'Idempotent PostgreSQL MERGE / UPSERT from staging.sales_clean into core.fact_sales.',
        content: `-- merge_upsert.sql (PostgreSQL 15+ MERGE)
MERGE INTO core.fact_sales AS target
USING staging.sales_clean AS src
ON target.order_id = src.order_id
   AND target.product_key = src.product_key
WHEN MATCHED AND src.updated_at > target.updated_at THEN
    UPDATE SET
        units_sold = src.units_sold,
        net_amount = src.net_amount,
        updated_at = src.updated_at
WHEN NOT MATCHED THEN
    INSERT (sales_id, order_id, date_key, product_key, customer_key, region_key, plant_key, units_sold, net_amount, updated_at)
    VALUES (src.sales_id, src.order_id, src.date_key, src.product_key, src.customer_key, src.region_key, src.plant_key, src.units_sold, src.net_amount, src.updated_at);
`,
      },
    ],
  },
  {
    id: 'repo3',
    name: 'sales-forecast-kpi-analytics',
    title: 'Sales Forecasting, Target vs Achievement & Executive KPIs',
    subtitle: 'Holt-Winters seasonal forecast + MAPE backtest + Target Attainment waterfall',
    stack: ['Python statsmodels', 'DAX Time Intelligence', 'PostgreSQL', 'Power BI'],
    treeText: `sales-forecast-kpi-analytics/
├── README.md
├── data/
│   ├── sales_history.csv
│   └── targets.csv
├── python/
│   ├── forecast_holtwinters.py
│   └── backtest_mape.py
├── notebooks/forecast_eda.ipynb
├── sql/monthly_targets_vs_actuals.sql
├── powerbi/
│   ├── KPI_Forecast.pbix
│   └── measures.dax
├── docs/
│   ├── kpi_definitions.md
│   └── architecture.png
└── images/`,
    files: [
      {
        path: 'python/forecast_holtwinters.py',
        language: 'python',
        summary: 'Fits additive Holt-Winters triple exponential smoothing and exports 6-month forecast with 95% intervals.',
        content: `import pandas as pd
import numpy as np
from statsmodels.tsa.holtwinters import ExponentialSmoothing

def generate_forecast(csv_path: str = "data/sales_history.csv", horizon: int = 6) -> pd.DataFrame:
    df = pd.read_csv(csv_path, parse_dates=["month_start"]).sort_values("month_start")
    ts = df.set_index("month_start")["net_sales"]

    model = ExponentialSmoothing(
        ts,
        trend="add",
        seasonal="add",
        seasonal_periods=12,
        initialization_method="estimated",
    ).fit(optimized=True)

    fc = model.forecast(horizon)
    resid_std = np.std(model.resid, ddof=1)
    steps = np.arange(1, horizon + 1)
    margin_95 = 1.96 * resid_std * np.sqrt(1 + (steps - 1) * 0.12)

    out = pd.DataFrame({
        "month_start": fc.index,
        "forecast_sales": fc.values.round(2),
        "lower_95": np.maximum(0, fc.values - margin_95).round(2),
        "upper_95": (fc.values + margin_95).round(2),
    })
    out.to_csv("data/sales_forecast_output.csv", index=False)
    return out

if __name__ == "__main__":
    print(generate_forecast())
`,
      },
      {
        path: 'python/backtest_mape.py',
        language: 'python',
        summary: 'Holdout backtest computing MAPE, RMSE, and MAE over the trailing 6-month validation window.',
        content: `import numpy as np
import pandas as pd
from statsmodels.tsa.holtwinters import ExponentialSmoothing

def backtest_last_6m(csv_path: str = "data/sales_history.csv") -> dict:
    df = pd.read_csv(csv_path, parse_dates=["month_start"]).sort_values("month_start")
    ts = df.set_index("month_start")["net_sales"]

    train, test = ts.iloc[:-6], ts.iloc[-6:]
    fit = ExponentialSmoothing(train, trend="add", seasonal="add", seasonal_periods=12).fit()
    preds = fit.forecast(6)

    mape = float(np.mean(np.abs((test.values - preds.values) / test.values)) * 100)
    rmse = float(np.sqrt(np.mean((test.values - preds.values) ** 2)))
    mae = float(np.mean(np.abs(test.values - preds.values)))
    return {"MAPE_pct": round(mape, 2), "RMSE": round(rmse, 2), "MAE": round(mae, 2)}

if __name__ == "__main__":
    print(backtest_last_6m())
`,
      },
      {
        path: 'sql/monthly_targets_vs_actuals.sql',
        language: 'sql',
        summary: 'Reconciles monthly regional actuals against target quotas with attainment classification.',
        content: `-- monthly_targets_vs_actuals.sql
WITH actuals AS (
    SELECT
        d.month_start,
        r.region_name,
        SUM(s.net_amount) AS actual_sales
    FROM core.fact_sales s
    JOIN core.dim_date d   ON d.date_key = s.date_key
    JOIN core.dim_region r ON r.region_key = s.region_key
    GROUP BY 1, 2
)
SELECT
    a.month_start,
    a.region_name,
    a.actual_sales,
    t.target_amount,
    a.actual_sales - t.target_amount AS variance_amount,
    ROUND(100.0 * a.actual_sales / NULLIF(t.target_amount, 0), 2) AS attainment_pct,
    CASE
        WHEN a.actual_sales >= t.target_amount THEN 'On/Above Target'
        WHEN a.actual_sales >= 0.90 * t.target_amount THEN 'At Risk'
        ELSE 'Off Track'
    END AS attainment_status
FROM actuals a
JOIN core.fact_target t
  ON t.month_start = a.month_start
 AND t.region_name = a.region_name
ORDER BY a.month_start DESC, attainment_pct DESC;
`,
      },
    ],
  },
];

export function buildProject1Readme(
  stats: PortfolioComputedStats,
  profile: {
    authorName: string;
    roleHeadline: string;
    linkedinUrl: string;
    email: string;
    lookerUrl: string;
    walkthroughUrl: string;
  }
): string {
  return `# Enterprise Sales, Returns & Rejections BI Suite
*PostgreSQL star schema + Power BI + DAX | Synthetic data, real-world logic*

![Executive Dashboard](images/dashboard_exec.png)
Live Looker Studio Mirror: ${profile.lookerUrl || '#'} · 2-Min Walkthrough: ${profile.walkthroughUrl || '#'}

## 1. Problem Statement
Leadership had regional revenue totals, but no unified view of how customer returns and plant-level rejections were eroding gross margin. Monthly reporting relied on manual Excel reconciliations with inconsistent KPI definitions and ~${stats.dedupRemovedPct}% duplicate order rows across ERP and AppSheet exports. Goal: build one governed star-schema model answering **"where are we losing revenue and why?"**

## 2. Architecture
![Architecture](docs/architecture.png)
Raw CSV / AppSheet Exports → Python (clean, ${stats.dqRulesCount} DQ checks, window dedup) → PostgreSQL \`staging\` → Conformed \`core\` Star Schema (\`fact_sales\`, \`fact_returns\`, \`fact_rejections\` + 5 dimension tables) → SQL Analytics Views → Power BI Direct/Import Model with Regional RLS.

## 3. Tech Stack
PostgreSQL · SQL (CTEs, Window Functions, Indexing) · Python (Pandas, SQLAlchemy) · Power BI · DAX Time Intelligence · Power Query M

## 4. Data Model
Star schema with 3 fact tables (\`fact_sales\`, \`fact_returns\`, \`fact_rejections\`) and 5 single-direction dimension tables (\`dim_date\`, \`dim_product\`, \`dim_customer\`, \`dim_region\`, \`dim_plant\`), plus a dedicated \`Date\` table marked in Power BI. See \`docs/data_model.png\` and \`data/data_dictionary.md\`.

## 5. Key Insights (Computed on Synthetic Ledger — ₹${stats.totalSalesCr} Cr Total Sales)
- **Overall Return Rate (${stats.overallReturnPct}%)**: Return rate peaked at **${stats.peakRegionReturnPct}% in ${stats.peakRegionReturnName}**, driven disproportionately by **${stats.topCategoryDriver}**.
- **Pareto Defect Concentration**: The top 3 rejection reason codes (\`DEF-WELD\`, \`PKG-DMG\`, \`SPEC-ERR\`) account for **${stats.top3ParetoPct}%** of all rejected units.
- **Customer Concentration Risk**: Top 10% enterprise accounts generate **${stats.top10CustSalesPct}%** of net sales while contributing **${stats.top10CustReturnsPct}%** of total returns.

## 6. Business Impact (Quantified)
- **Reporting Automation**: Cut weekly manual consolidation effort from ~6 hours/week to an automated scheduled refresh under 3 minutes.
- **Margin Recovery Opportunity**: Identified **₹${stats.avoidableLossLakhs} Lakh** in avoidable quality/packaging loss tied to the #1 rejection cause (\`DEF-WELD\`).
- **Data Hygiene**: Automated deduplication removed **${stats.dedupRemovedPct}%** stale duplicate records prior to BI consumption.

## 7. DAX & SQL Highlights
- YoY %, MoM %, YTD Sales, Month-Grain Rolling 3M Avg, Pareto Cumulative %, RLS → \`powerbi/measures.dax\`
- Window-function dedup, rolling averages, Pareto cumulative SQL → \`sql/04_analytics_queries.sql\`

## 8. How to Run
\`\`\`bash
git clone https://github.com/${profile.authorName.toLowerCase().replace(/\s+/g, '-')}/sales-returns-rejections-bi-suite.git
cd sales-returns-rejections-bi-suite
pip install -r requirements.txt
python python/generate_synthetic_data.py
psql -d bi_portfolio -f sql/01_schema_star.sql
python python/load_to_postgres.py
\`\`\`
Open \`powerbi/SalesReturns.pbix\` and update the PostgreSQL connection parameter.

## 9. Interview Talking Points
- **Why star schema?** Predictable single-direction filter propagation, faster VertiPaq compression, and simpler DAX without bidirectional ambiguity.
- **Deduplication logic?** \`ROW_NUMBER() OVER (PARTITION BY order_id, product_id ORDER BY updated_at DESC, ingested_at DESC)\` keeps the latest confirmed state.
- **Performance optimization?** Pre-aggregated SQL views, composite B-Tree indexes on \`(date_key, region_key)\`, unused columns pruned, verified via Power BI Performance Analyzer (<180ms visual load).
- **Governance & RLS?** Region-scoped Row-Level Security (\`[region_manager_email] = USERPRINCIPALNAME()\`), centralized \`_Measures\` table, and documented KPI definitions.
- **Biggest engineering challenge?** Reconciling order-line sales grain with multi-shipment partial return and plant inspection dates without double-counting revenue.

## 10. Author
${profile.authorName} · ${profile.roleHeadline} · [LinkedIn](${profile.linkedinUrl || '#'}) · ${profile.email}
`;
}
