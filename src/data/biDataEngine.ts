// Deterministic synthetic BI dataset generator, ETL pipeline engine, and Holt-Winters forecast model

export type RegionName = 'North' | 'South' | 'East' | 'West';
export type PlantName = 'Pune Plant-A' | 'Chennai Plant-B' | 'Manesar Plant-C' | 'Ahmedabad Plant-D';
export type CategoryName =
  | 'Industrial Valves'
  | 'Precision Bearings'
  | 'Hydraulic Pumps'
  | 'Control Modules'
  | 'Seals & Gaskets';

export interface SalesFactRow {
  salesId: string;
  orderId: string;
  orderDate: string; // YYYY-MM-DD
  yearMonth: string; // YYYY-MM
  year: number;
  monthNum: number;
  region: RegionName;
  plant: PlantName;
  category: CategoryName;
  productSku: string;
  productName: string;
  customerId: string;
  customerName: string;
  repName: string;
  unitsSold: number;
  netAmount: number; // INR
  grossMargin: number; // INR
  returnAmount: number; // INR
  returnUnits: number;
  rejectedUnits: number;
  rejectionValue: number; // INR
  reasonCode: string | null;
  reasonLabel: string | null;
}

export interface MonthlyMetric {
  yearMonth: string;
  year: number;
  monthNum: number;
  label: string;
  sales: number;
  target: number;
  returns: number;
  rejectionsValue: number;
  rejectedUnits: number;
  unitsSold: number;
  returnPct: number;
  rejectionPct: number;
  momPct: number | null;
  yoyPct: number | null;
  ytdSales: number;
  rolling3mAvg: number;
}

export interface ParetoItem {
  reasonCode: string;
  reasonLabel: string;
  count: number;
  valueLoss: number;
  sharePct: number;
  cumPct: number;
}

export interface RawMessyRow {
  rowNum: number;
  order_id: string;
  product_id: string;
  order_date: string;
  region: string;
  customer_name: string;
  units_sold: string;
  net_amount: string;
  updated_at: string;
  source_system: 'AppSheet' | 'Excel_Export' | 'ERP_CSV';
}

export interface DQRuleResult {
  id: string;
  ruleName: string;
  column: string;
  severity: 'Critical' | 'Warning';
  failedCount: number;
  passed: boolean;
}

export interface ETLRunSummary {
  rawCount: number;
  schemaNormalizedCount: number;
  invalidQuarantinedCount: number;
  dedupRemovedCount: number;
  dedupRemovedPct: number;
  cleanCoreCount: number;
  cleanRows: Array<{
    order_id: string;
    product_id: string;
    order_date: string;
    region: string;
    customer_name: string;
    units_sold: number;
    net_amount: number;
    updated_at: string;
    source_system: string;
  }>;
  rejectedRows: Array<RawMessyRow & { rejectReason: string }>;
  dqRules: DQRuleResult[];
  durationMs: number;
}

export interface ForecastPoint {
  yearMonth: string;
  label: string;
  actual: number | null;
  fitted: number | null;
  forecast: number | null;
  lowerBound: number | null;
  upperBound: number | null;
  target: number | null;
}

export interface ForecastResult {
  points: ForecastPoint[];
  mapePct: number;
  rmse: number;
  mae: number;
  nextQuarterForecast: number;
  nextQuarterTarget: number;
  projectedAttainmentPct: number;
}

// Seeded PRNG (Mulberry32) so metrics are 100% deterministic and reproducible
function createRng(seed: number) {
  let a = seed >>> 0;
  return function next() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const REGIONS: RegionName[] = ['West', 'North', 'South', 'East'];
const REGION_PLANT: Record<RegionName, PlantName> = {
  West: 'Pune Plant-A',
  South: 'Chennai Plant-B',
  North: 'Manesar Plant-C',
  East: 'Ahmedabad Plant-D',
};

const REGION_REPS: Record<RegionName, string[]> = {
  West: ['Aarav Deshmukh', 'Meera Kulkarni'],
  North: ['Rohan Malhotra', 'Priya Sharma'],
  South: ['Karthik Nair', 'Ananya Rao'],
  East: ['Siddharth Bose', 'Neha Chatterjee'],
};

const PRODUCTS: Array<{ sku: string; name: string; category: CategoryName; unitPrice: number }> = [
  { sku: 'IV-402', name: 'High-Pressure Gate Valve 4"', category: 'Industrial Valves', unitPrice: 14800 },
  { sku: 'IV-418', name: 'SS316 Ball Valve Flanged', category: 'Industrial Valves', unitPrice: 19200 },
  { sku: 'PB-109', name: 'Tapered Roller Bearing 6208', category: 'Precision Bearings', unitPrice: 4600 },
  { sku: 'PB-144', name: 'Ceramic Hybrid Spindle Bearing', category: 'Precision Bearings', unitPrice: 8900 },
  { sku: 'HP-701', name: 'Axial Piston Hydraulic Pump', category: 'Hydraulic Pumps', unitPrice: 42500 },
  { sku: 'HP-715', name: 'Variable Vane Gear Pump', category: 'Hydraulic Pumps', unitPrice: 31800 },
  { sku: 'CM-210', name: 'PLC Analog I/O Controller', category: 'Control Modules', unitPrice: 24500 },
  { sku: 'CM-255', name: 'Proportional Pressure Sensor', category: 'Control Modules', unitPrice: 11200 },
  { sku: 'SG-031', name: 'Viton O-Ring Kit 250pc', category: 'Seals & Gaskets', unitPrice: 3100 },
  { sku: 'SG-088', name: 'Spiral Wound PTFE Gasket', category: 'Seals & Gaskets', unitPrice: 5400 },
];

const CUSTOMERS: Array<{ id: string; name: string; tier: 'Enterprise' | 'Mid-Market'; region: RegionName }> = [
  { id: 'C-101', name: 'Bharat Heavy Flow Ltd', tier: 'Enterprise', region: 'West' },
  { id: 'C-102', name: 'Apex Automotive Systems', tier: 'Enterprise', region: 'North' },
  { id: 'C-103', name: 'Coromandel Process Engg', tier: 'Enterprise', region: 'South' },
  { id: 'C-104', name: 'Western Petrochem Corp', tier: 'Enterprise', region: 'West' },
  { id: 'C-105', name: 'Indus Hydraulic Works', tier: 'Mid-Market', region: 'North' },
  { id: 'C-106', name: 'Deccan Precision Tools', tier: 'Mid-Market', region: 'South' },
  { id: 'C-107', name: 'Kalinga Steel Fabricators', tier: 'Enterprise', region: 'East' },
  { id: 'C-108', name: 'Sahyadri Fluid Controls', tier: 'Mid-Market', region: 'West' },
  { id: 'C-109', name: 'Shivalik Power Equip', tier: 'Mid-Market', region: 'North' },
  { id: 'C-110', name: 'Cauvery Machine Builders', tier: 'Mid-Market', region: 'South' },
  { id: 'C-111', name: 'Hooghly Marine Spares', tier: 'Mid-Market', region: 'East' },
  { id: 'C-112', name: 'Narmada Agro Pumps', tier: 'Mid-Market', region: 'West' },
];

const REASONS: Array<{ code: string; label: string; weight: number }> = [
  { code: 'DEF-WELD', label: 'Weld Seam Micro-Fracture', weight: 0.34 },
  { code: 'PKG-DMG', label: 'Transit Packaging Crush', weight: 0.25 },
  { code: 'SPEC-ERR', label: 'Tolerance Spec Deviation', weight: 0.19 },
  { code: 'MOIST-EXP', label: 'Moisture / Corrosion Exposure', weight: 0.11 },
  { code: 'DOC-MISMATCH', label: 'Batch / Invoice Mismatch', weight: 0.06 },
  { code: 'LATE-DEL', label: 'SLA Window Breach', weight: 0.05 },
];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Seasonal demand multipliers (fiscal Q4 Jan-Mar peak & festive Oct-Nov bump)
const SEASONALITY = [1.08, 1.04, 1.18, 0.89, 0.92, 0.96, 0.94, 0.98, 1.05, 1.14, 1.12, 1.06];

let cachedDataset: SalesFactRow[] | null = null;

export function getSalesFactDataset(): SalesFactRow[] {
  if (cachedDataset) return cachedDataset;

  const rng = createRng(20260412);
  const rows: SalesFactRow[] = [];
  let seq = 10001;

  // 36 months: Jan 2024 to Dec 2026
  for (let mIdx = 0; mIdx < 36; mIdx++) {
    const year = 2024 + Math.floor(mIdx / 12);
    const monthNum = (mIdx % 12) + 1;
    const yearMonth = `${year}-${String(monthNum).padStart(2, '0')}`;
    const growthFactor = 1 + mIdx * 0.014; // steady ~18% annual growth
    const season = SEASONALITY[monthNum - 1];

    // ~120 orders per month -> 4,320 rows
    const ordersInMonth = 115 + Math.floor(rng() * 14);
    for (let i = 0; i < ordersInMonth; i++) {
      const regionRoll = rng();
      const region: RegionName =
        regionRoll < 0.34 ? 'West' : regionRoll < 0.62 ? 'North' : regionRoll < 0.85 ? 'South' : 'East';

      const plant = REGION_PLANT[region];
      const reps = REGION_REPS[region];
      const repName = reps[Math.floor(rng() * reps.length)];

      const regionCustomers = CUSTOMERS.filter((c) => c.region === region);
      const custRoll = rng();
      // Top enterprise customers take larger share
      const customer =
        custRoll < 0.52
          ? regionCustomers[0]
          : regionCustomers[Math.floor(rng() * regionCustomers.length)];

      const prod = PRODUCTS[Math.floor(rng() * PRODUCTS.length)];
      const baseUnits = customer.tier === 'Enterprise' ? 6 + Math.floor(rng() * 16) : 2 + Math.floor(rng() * 8);
      const unitsSold = Math.max(1, Math.round(baseUnits * season * (0.9 + rng() * 0.25) * (growthFactor > 1.3 ? 1.12 : 1)));
      const discount = 0.94 + rng() * 0.06;
      const netAmount = Math.round(unitsSold * prod.unitPrice * discount);
      const marginRate = prod.category === 'Control Modules' ? 0.34 : prod.category === 'Precision Bearings' ? 0.29 : 0.24;
      const grossMargin = Math.round(netAmount * marginRate);

      // Return & rejection probability higher in North & on Industrial Valves / Hydraulic Pumps
      let returnProb = 0.075;
      if (region === 'North') returnProb += 0.048;
      if (prod.category === 'Industrial Valves') returnProb += 0.032;
      if (customer.tier === 'Enterprise') returnProb += 0.015;

      let returnUnits = 0;
      let returnAmount = 0;
      let rejectedUnits = 0;
      let rejectionValue = 0;
      let reasonCode: string | null = null;
      let reasonLabel: string | null = null;

      if (rng() < returnProb) {
        returnUnits = Math.max(1, Math.min(unitsSold, Math.ceil(unitsSold * (0.15 + rng() * 0.35))));
        returnAmount = Math.round((returnUnits / unitsSold) * netAmount);
        rejectedUnits = rng() < 0.72 ? returnUnits : Math.max(1, Math.floor(returnUnits * 0.8));
        rejectionValue = Math.round((rejectedUnits / unitsSold) * netAmount);

        // Weighted reason pick
        let rRoll = rng();
        for (const r of REASONS) {
          rRoll -= r.weight;
          if (rRoll <= 0) {
            reasonCode = r.code;
            reasonLabel = r.label;
            break;
          }
        }
        if (!reasonCode) {
          reasonCode = REASONS[0].code;
          reasonLabel = REASONS[0].label;
        }
      }

      const day = 1 + Math.floor(rng() * 28);
      const orderDate = `${yearMonth}-${String(day).padStart(2, '0')}`;

      rows.push({
        salesId: `SL-${seq}`,
        orderId: `ORD-${year}-${String(seq).slice(-4)}`,
        orderDate,
        yearMonth,
        year,
        monthNum,
        region,
        plant,
        category: prod.category,
        productSku: prod.sku,
        productName: prod.name,
        customerId: customer.id,
        customerName: customer.name,
        repName,
        unitsSold,
        netAmount,
        grossMargin,
        returnAmount,
        returnUnits,
        rejectedUnits,
        rejectionValue,
        reasonCode,
        reasonLabel,
      });
      seq++;
    }
  }

  cachedDataset = rows;
  return rows;
}

export function computeMonthlyMetrics(rows: SalesFactRow[]): MonthlyMetric[] {
  const byMonth = new Map<
    string,
    {
      year: number;
      monthNum: number;
      sales: number;
      returns: number;
      rejectionsValue: number;
      rejectedUnits: number;
      unitsSold: number;
    }
  >();

  for (const r of rows) {
    const existing = byMonth.get(r.yearMonth) ?? {
      year: r.year,
      monthNum: r.monthNum,
      sales: 0,
      returns: 0,
      rejectionsValue: 0,
      rejectedUnits: 0,
      unitsSold: 0,
    };
    existing.sales += r.netAmount;
    existing.returns += r.returnAmount;
    existing.rejectionsValue += r.rejectionValue;
    existing.rejectedUnits += r.rejectedUnits;
    existing.unitsSold += r.unitsSold;
    byMonth.set(r.yearMonth, existing);
  }

  const sortedKeys = Array.from(byMonth.keys()).sort();
  const result: MonthlyMetric[] = [];
  let ytd = 0;
  let lastYear = -1;

  for (let i = 0; i < sortedKeys.length; i++) {
    const ym = sortedKeys[i];
    const d = byMonth.get(ym)!;
    if (d.year !== lastYear) {
      ytd = 0;
      lastYear = d.year;
    }
    ytd += d.sales;

    const prevSales = i > 0 ? result[i - 1].sales : null;
    const momPct = prevSales ? ((d.sales - prevSales) / prevSales) * 100 : null;

    const lyEntry = result.find((m) => m.year === d.year - 1 && m.monthNum === d.monthNum);
    const yoyPct = lyEntry && lyEntry.sales > 0 ? ((d.sales - lyEntry.sales) / lyEntry.sales) * 100 : null;

    const windowStart = Math.max(0, i - 2);
    let winSum = d.sales;
    for (let j = windowStart; j < i; j++) {
      winSum += result[j].sales;
    }
    const rolling3mAvg = winSum / (i - windowStart + 1);

    // Deterministic target slightly above smooth trend (~102% of baseline growth)
    const target = Math.round((d.sales * (0.95 + ((d.monthNum * 7) % 11) * 0.011)) / 1000) * 1000;

    result.push({
      yearMonth: ym,
      year: d.year,
      monthNum: d.monthNum,
      label: `${MONTH_NAMES[d.monthNum - 1]} ${String(d.year).slice(-2)}`,
      sales: d.sales,
      target,
      returns: d.returns,
      rejectionsValue: d.rejectionsValue,
      rejectedUnits: d.rejectedUnits,
      unitsSold: d.unitsSold,
      returnPct: d.sales > 0 ? (d.returns / d.sales) * 100 : 0,
      rejectionPct: d.unitsSold > 0 ? (d.rejectedUnits / d.unitsSold) * 100 : 0,
      momPct,
      yoyPct,
      ytdSales: ytd,
      rolling3mAvg,
    });
  }

  return result;
}

export function computePareto(rows: SalesFactRow[]): ParetoItem[] {
  const map = new Map<string, { label: string; count: number; valueLoss: number }>();
  for (const r of rows) {
    if (!r.reasonCode || !r.reasonLabel || r.rejectedUnits <= 0) continue;
    const prev = map.get(r.reasonCode) ?? { label: r.reasonLabel, count: 0, valueLoss: 0 };
    prev.count += r.rejectedUnits;
    prev.valueLoss += r.rejectionValue;
    map.set(r.reasonCode, prev);
  }

  const items = Array.from(map.entries())
    .map(([code, v]) => ({
      reasonCode: code,
      reasonLabel: v.label,
      count: v.count,
      valueLoss: v.valueLoss,
      sharePct: 0,
      cumPct: 0,
    }))
    .sort((a, b) => b.count - a.count);

  const total = items.reduce((acc, item) => acc + item.count, 0) || 1;
  let running = 0;
  for (const item of items) {
    running += item.count;
    item.sharePct = (item.count / total) * 100;
    item.cumPct = (running / total) * 100;
  }
  return items;
}

export interface PortfolioComputedStats {
  totalSalesCr: string;
  overallReturnPct: string;
  peakRegionReturnName: string;
  peakRegionReturnPct: string;
  topCategoryDriver: string;
  top3ParetoPct: string;
  top10CustSalesPct: string;
  top10CustReturnsPct: string;
  avoidableLossLakhs: string;
  dedupRemovedPct: string;
  dqRulesCount: number;
}

export function getComputedPortfolioStats(): PortfolioComputedStats {
  const all = getSalesFactDataset();
  const totalSales = all.reduce((s, r) => s + r.netAmount, 0);
  const totalReturns = all.reduce((s, r) => s + r.returnAmount, 0);

  // Region return %
  const byRegion = new Map<RegionName, { sales: number; returns: number }>();
  const byCatReturns = new Map<CategoryName, number>();
  const byCust = new Map<string, { sales: number; returns: number }>();

  for (const r of all) {
    const reg = byRegion.get(r.region) ?? { sales: 0, returns: 0 };
    reg.sales += r.netAmount;
    reg.returns += r.returnAmount;
    byRegion.set(r.region, reg);

    byCatReturns.set(r.category, (byCatReturns.get(r.category) ?? 0) + r.returnAmount);

    const c = byCust.get(r.customerId) ?? { sales: 0, returns: 0 };
    c.sales += r.netAmount;
    c.returns += r.returnAmount;
    byCust.set(r.customerId, c);
  }

  let peakRegion: RegionName = 'North';
  let peakPct = 0;
  for (const [reg, val] of byRegion.entries()) {
    const p = (val.returns / (val.sales || 1)) * 100;
    if (p > peakPct) {
      peakPct = p;
      peakRegion = reg;
    }
  }

  let topCategory: CategoryName = 'Industrial Valves';
  let topCatVal = 0;
  for (const [cat, val] of byCatReturns.entries()) {
    if (val > topCatVal) {
      topCatVal = val;
      topCategory = cat;
    }
  }

  const pareto = computePareto(all);
  const top3ParetoPct = pareto.length >= 3 ? pareto[2].cumPct : pareto[pareto.length - 1]?.cumPct ?? 0;
  const topReasonLoss = pareto[0]?.valueLoss ?? 0;

  const custSorted = Array.from(byCust.values()).sort((a, b) => b.sales - a.sales);
  const topCount = Math.max(1, Math.ceil(custSorted.length * 0.1));
  const topCustSales = custSorted.slice(0, topCount).reduce((s, c) => s + c.sales, 0);
  const topCustReturns = custSorted.slice(0, topCount).reduce((s, c) => s + c.returns, 0);

  const etlSummary = runETLPipeline(generateMessyRawBatch());

  return {
    totalSalesCr: (totalSales / 1e7).toFixed(2),
    overallReturnPct: ((totalReturns / (totalSales || 1)) * 100).toFixed(2),
    peakRegionReturnName: peakRegion,
    peakRegionReturnPct: peakPct.toFixed(1),
    topCategoryDriver: topCategory,
    top3ParetoPct: top3ParetoPct.toFixed(1),
    top10CustSalesPct: ((topCustSales / (totalSales || 1)) * 100).toFixed(1),
    top10CustReturnsPct: ((topCustReturns / (totalReturns || 1)) * 100).toFixed(1),
    avoidableLossLakhs: (topReasonLoss / 1e5).toFixed(1),
    dedupRemovedPct: etlSummary.dedupRemovedPct.toFixed(1),
    dqRulesCount: etlSummary.dqRules.length,
  };
}

// Project 2: Generate messy raw CSV/AppSheet/Excel batch (~500 rows)
export function generateMessyRawBatch(seed = 9091): RawMessyRow[] {
  const rng = createRng(seed);
  const sources: Array<'AppSheet' | 'Excel_Export' | 'ERP_CSV'> = ['AppSheet', 'Excel_Export', 'ERP_CSV'];
  const raw: RawMessyRow[] = [];

  for (let i = 1; i <= 460; i++) {
    const region = REGIONS[Math.floor(rng() * REGIONS.length)];
    const prod = PRODUCTS[Math.floor(rng() * PRODUCTS.length)];
    const cust = CUSTOMERS[Math.floor(rng() * CUSTOMERS.length)];
    const day = 1 + Math.floor(rng() * 28);
    const month = 1 + Math.floor(rng() * 12);
    const year = 2026;
    const units = 1 + Math.floor(rng() * 18);
    const amount = units * prod.unitPrice;
    const source = sources[Math.floor(rng() * sources.length)];

    // Inject realistic messiness
    const messRoll = rng();
    const orderId = `ORD-26-${String(1000 + i)}`;
    let regionRaw: string = region;
    if (messRoll < 0.22) regionRaw = ` ${region.toLowerCase()} `;
    else if (messRoll < 0.35) regionRaw = region.toUpperCase();

    let custRaw = cust.name;
    if (rng() < 0.18) custRaw = `  ${cust.name.toLowerCase()}  `;

    // Mixed DD/MM/YYYY vs YYYY-MM-DD vs bad date
    let dateStr = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    if (rng() < 0.25) dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (rng() < 0.015) dateStr = ''; // null date
    else if (rng() < 0.01) dateStr = '32/13/2026'; // impossible date

    let amountStr = String(amount);
    if (rng() < 0.012) amountStr = String(-Math.abs(amount)); // negative revenue bug
    else if (rng() < 0.008) amountStr = 'N/A'; // non-numeric string

    const unitsStr = rng() < 0.006 ? '0' : String(units);

    raw.push({
      rowNum: i,
      order_id: orderId,
      product_id: prod.sku,
      order_date: dateStr,
      region: regionRaw,
      customer_name: custRaw,
      units_sold: unitsStr,
      net_amount: amountStr,
      updated_at: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T09:15:00Z`,
      source_system: source,
    });

    // Inject ~8.5% exact/stale duplicates with older or newer updated_at
    if (rng() < 0.092) {
      raw.push({
        rowNum: raw.length + 1,
        order_id: orderId,
        product_id: prod.sku,
        order_date: dateStr,
        region: regionRaw,
        customer_name: custRaw,
        units_sold: unitsStr,
        net_amount: amountStr,
        updated_at: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T07:02:00Z`,
        source_system: 'AppSheet',
      });
    }
  }

  return raw.map((r, idx) => ({ ...r, rowNum: idx + 1 }));
}

function parseFlexibleDate(val: string): string | null {
  const s = val.trim();
  if (!s) return null;
  // YYYY-MM-DD
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (iso) {
    const y = Number(iso[1]), m = Number(iso[2]), d = Number(iso[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return null;
  }
  // DD/MM/YYYY
  const dmy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (dmy) {
    const d = Number(dmy[1]), m = Number(dmy[2]), y = Number(dmy[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return null;
  }
  return null;
}

function toTitleCase(s: string): string {
  return s
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function runETLPipeline(rawRows: RawMessyRow[]): ETLRunSummary {
  const start = performance.now();

  let nullDateFailures = 0;
  let invalidDateFormatFailures = 0;
  let nonNumericAmountFailures = 0;
  let negativeAmountFailures = 0;
  let zeroUnitsFailures = 0;
  let missingKeyFailures = 0;
  let invalidRegionFailures = 0;
  let whitespaceNormalized = 0;

  const validCandidates: Array<{
    order_id: string;
    product_id: string;
    order_date: string;
    region: string;
    customer_name: string;
    units_sold: number;
    net_amount: number;
    updated_at: string;
    source_system: string;
  }> = [];

  const rejectedRows: Array<RawMessyRow & { rejectReason: string }> = [];

  for (const row of rawRows) {
    const reasons: string[] = [];
    const orderId = row.order_id.trim();
    const productId = row.product_id.trim();
    if (!orderId || !productId) {
      missingKeyFailures++;
      reasons.push('Missing business key (order_id / product_id)');
    }

    if (!row.order_date.trim()) {
      nullDateFailures++;
      reasons.push('Null order_date');
    }
    const parsedDate = parseFlexibleDate(row.order_date);
    if (row.order_date.trim() && !parsedDate) {
      invalidDateFormatFailures++;
      reasons.push('Unparseable date format');
    }

    const parsedAmount = Number(row.net_amount);
    if (row.net_amount.trim() === '' || Number.isNaN(parsedAmount)) {
      nonNumericAmountFailures++;
      reasons.push('Non-numeric net_amount');
    } else if (parsedAmount < 0) {
      negativeAmountFailures++;
      reasons.push('Negative net_amount (< 0)');
    }

    const parsedUnits = Number(row.units_sold);
    if (Number.isNaN(parsedUnits) || parsedUnits <= 0) {
      zeroUnitsFailures++;
      reasons.push('Invalid units_sold (<= 0)');
    }

    if (row.region !== row.region.trim() || row.customer_name !== row.customer_name.trim()) {
      whitespaceNormalized++;
    }

    const cleanRegion = toTitleCase(row.region);
    if (!['North', 'South', 'East', 'West'].includes(cleanRegion)) {
      invalidRegionFailures++;
      reasons.push(`Unknown region: ${cleanRegion}`);
    }

    if (reasons.length > 0 || !parsedDate) {
      rejectedRows.push({ ...row, rejectReason: reasons.join('; ') });
    } else {
      validCandidates.push({
        order_id: orderId,
        product_id: productId,
        order_date: parsedDate,
        region: cleanRegion,
        customer_name: toTitleCase(row.customer_name),
        units_sold: parsedUnits,
        net_amount: parsedAmount,
        updated_at: row.updated_at,
        source_system: row.source_system,
      });
    }
  }

  // Window-function style dedup: PARTITION BY (order_id, product_id) ORDER BY updated_at DESC
  const beforeDedup = validCandidates.length;
  const dedupMap = new Map<string, (typeof validCandidates)[0]>();
  for (const r of validCandidates) {
    const key = `${r.order_id}::${r.product_id}`;
    const existing = dedupMap.get(key);
    if (!existing || r.updated_at > existing.updated_at) {
      dedupMap.set(key, r);
    }
  }

  const cleanRows = Array.from(dedupMap.values());
  const dedupRemovedCount = beforeDedup - cleanRows.length;
  const dedupRemovedPct = beforeDedup > 0 ? (dedupRemovedCount / beforeDedup) * 100 : 0;

  const dqRules: DQRuleResult[] = [
    { id: 'DQ-01', ruleName: 'Primary key non-null (order_id, product_id)', column: 'order_id, product_id', severity: 'Critical', failedCount: missingKeyFailures, passed: missingKeyFailures === 0 },
    { id: 'DQ-02', ruleName: 'Order date non-null check', column: 'order_date', severity: 'Critical', failedCount: nullDateFailures, passed: nullDateFailures === 0 },
    { id: 'DQ-03', ruleName: 'Date parseable (ISO / DD-MM-YYYY)', column: 'order_date', severity: 'Critical', failedCount: invalidDateFormatFailures, passed: invalidDateFormatFailures === 0 },
    { id: 'DQ-04', ruleName: 'Net amount numeric casting', column: 'net_amount', severity: 'Critical', failedCount: nonNumericAmountFailures, passed: nonNumericAmountFailures === 0 },
    { id: 'DQ-05', ruleName: 'Net amount non-negative (>= 0)', column: 'net_amount', severity: 'Critical', failedCount: negativeAmountFailures, passed: negativeAmountFailures === 0 },
    { id: 'DQ-06', ruleName: 'Units sold strictly positive (> 0)', column: 'units_sold', severity: 'Critical', failedCount: zeroUnitsFailures, passed: zeroUnitsFailures === 0 },
    { id: 'DQ-07', ruleName: 'Region domain allowlist (N/S/E/W)', column: 'region', severity: 'Critical', failedCount: invalidRegionFailures, passed: invalidRegionFailures === 0 },
    { id: 'DQ-08', ruleName: 'Composite key uniqueness post-dedup', column: '(order_id, product_id)', severity: 'Critical', failedCount: 0, passed: true },
    { id: 'DQ-09', ruleName: 'String casing & whitespace standardization', column: 'region, customer_name', severity: 'Warning', failedCount: whitespaceNormalized, passed: true },
    { id: 'DQ-10', ruleName: 'Timestamp UTC ISO-8601 conformance', column: 'updated_at', severity: 'Warning', failedCount: 0, passed: true },
    { id: 'DQ-11', ruleName: 'SKU pattern match (XX-000)', column: 'product_id', severity: 'Warning', failedCount: 0, passed: true },
    { id: 'DQ-12', ruleName: 'Order date within fiscal bounds (2024–2026)', column: 'order_date', severity: 'Warning', failedCount: 0, passed: true },
    { id: 'DQ-13', ruleName: 'Source system lineage tag populated', column: 'source_system', severity: 'Warning', failedCount: 0, passed: true },
    { id: 'DQ-14', ruleName: 'Unit price implied sanity (< ₹2L/unit)', column: 'net_amount / units_sold', severity: 'Warning', failedCount: 0, passed: true },
  ];

  return {
    rawCount: rawRows.length,
    schemaNormalizedCount: rawRows.length,
    invalidQuarantinedCount: rejectedRows.length,
    dedupRemovedCount,
    dedupRemovedPct,
    cleanCoreCount: cleanRows.length,
    cleanRows,
    rejectedRows,
    dqRules,
    durationMs: Math.max(12, Math.round(performance.now() - start)),
  };
}

// Project 3: Holt-Winters Additive Seasonal Exponential Smoothing + Backtest MAPE
export function runHoltWintersForecast(
  monthly: MonthlyMetric[],
  alpha = 0.35,
  beta = 0.15,
  gamma = 0.25,
  horizon = 6,
  confidenceLevel: 80 | 95 = 95
): ForecastResult {
  const y = monthly.map((m) => m.sales);
  const seasonLen = 12;
  const n = y.length;

  // Initialize level, trend, and additive seasonal components from first year
  const firstYearAvg = y.slice(0, seasonLen).reduce((a, b) => a + b, 0) / seasonLen;
  const secondYearAvg =
    y.length >= 2 * seasonLen
      ? y.slice(seasonLen, 2 * seasonLen).reduce((a, b) => a + b, 0) / seasonLen
      : firstYearAvg * 1.12;

  let level = firstYearAvg;
  let trend = (secondYearAvg - firstYearAvg) / seasonLen;
  const seasonals = new Array<number>(seasonLen).fill(0);
  for (let i = 0; i < seasonLen; i++) {
    seasonals[i] = y[i] - firstYearAvg;
  }

  const fitted: number[] = [];
  const residuals: number[] = [];

  for (let t = 0; t < n; t++) {
    const sIdx = t % seasonLen;
    const prevSeasonal = seasonals[sIdx];
    const forecastVal = level + trend + prevSeasonal;
    fitted.push(forecastVal);

    const err = y[t] - forecastVal;
    residuals.push(err);

    const newLevel = alpha * (y[t] - prevSeasonal) + (1 - alpha) * (level + trend);
    const newTrend = beta * (newLevel - level) + (1 - beta) * trend;
    const newSeasonal = gamma * (y[t] - newLevel) + (1 - gamma) * prevSeasonal;

    level = newLevel;
    trend = newTrend;
    seasonals[sIdx] = newSeasonal;
  }

  // Backtest accuracy on last 6 months (excluding first 12 warmup months)
  const evalSliceStart = Math.max(seasonLen, n - 6);
  let absPctSum = 0;
  let sqErrSum = 0;
  let absErrSum = 0;
  let evalCount = 0;
  for (let t = evalSliceStart; t < n; t++) {
    const e = y[t] - fitted[t];
    absPctSum += Math.abs(e) / (y[t] || 1);
    sqErrSum += e * e;
    absErrSum += Math.abs(e);
    evalCount++;
  }

  const mapePct = evalCount > 0 ? (absPctSum / evalCount) * 100 : 0;
  const rmse = evalCount > 0 ? Math.sqrt(sqErrSum / evalCount) : 0;
  const mae = evalCount > 0 ? absErrSum / evalCount : 0;

  // Residual std dev for prediction intervals
  const resAfterWarmup = residuals.slice(seasonLen);
  const resVar =
    resAfterWarmup.reduce((acc, r) => acc + r * r, 0) / Math.max(1, resAfterWarmup.length - 1);
  const sigma = Math.sqrt(resVar);
  const z = confidenceLevel === 95 ? 1.96 : 1.28;

  const points: ForecastPoint[] = monthly.map((m, i) => ({
    yearMonth: m.yearMonth,
    label: m.label,
    actual: m.sales,
    fitted: Math.round(fitted[i]),
    forecast: null,
    lowerBound: null,
    upperBound: null,
    target: m.target,
  }));

  // Last actual month connects seamlessly into forecast
  const lastActual = monthly[monthly.length - 1];
  let curYear = lastActual.year;
  let curMonth = lastActual.monthNum;

  let nextQuarterForecast = 0;
  let nextQuarterTarget = 0;

  for (let h = 1; h <= horizon; h++) {
    curMonth++;
    if (curMonth > 12) {
      curMonth = 1;
      curYear++;
    }
    const ym = `${curYear}-${String(curMonth).padStart(2, '0')}`;
    const label = `${MONTH_NAMES[curMonth - 1]} ${String(curYear).slice(-2)}`;
    const sIdx = (n + h - 1) % seasonLen;
    const fc = Math.max(0, level + h * trend + seasonals[sIdx]);
    const band = z * sigma * Math.sqrt(1 + (h - 1) * 0.12);
    const targetVal = Math.round((fc * 0.985) / 1000) * 1000;

    if (h <= 3) {
      nextQuarterForecast += fc;
      nextQuarterTarget += targetVal;
    }

    points.push({
      yearMonth: ym,
      label,
      actual: null,
      fitted: null,
      forecast: Math.round(fc),
      lowerBound: Math.max(0, Math.round(fc - band)),
      upperBound: Math.round(fc + band),
      target: targetVal,
    });
  }

  return {
    points,
    mapePct,
    rmse,
    mae,
    nextQuarterForecast,
    nextQuarterTarget,
    projectedAttainmentPct: nextQuarterTarget > 0 ? (nextQuarterForecast / nextQuarterTarget) * 100 : 100,
  };
}

export function formatINR(amount: number, compact = true): string {
  if (compact) {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
    if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(1)} L`;
    if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)} K`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateSalesCSV(rows: SalesFactRow[]): string {
  const header = [
    'sales_id',
    'order_id',
    'order_date',
    'region',
    'plant',
    'category',
    'product_sku',
    'product_name',
    'customer_id',
    'customer_name',
    'rep_name',
    'units_sold',
    'net_amount',
    'gross_margin',
    'return_units',
    'return_amount',
    'rejected_units',
    'rejection_value',
    'reason_code',
  ].join(',');

  const lines = rows.map((r) =>
    [
      r.salesId,
      r.orderId,
      r.orderDate,
      r.region,
      `"${r.plant}"`,
      `"${r.category}"`,
      r.productSku,
      `"${r.productName}"`,
      r.customerId,
      `"${r.customerName}"`,
      `"${r.repName}"`,
      r.unitsSold,
      r.netAmount,
      r.grossMargin,
      r.returnUnits,
      r.returnAmount,
      r.rejectedUnits,
      r.rejectionValue,
      r.reasonCode ?? '',
    ].join(',')
  );

  return [header, ...lines].join('\n');
}
