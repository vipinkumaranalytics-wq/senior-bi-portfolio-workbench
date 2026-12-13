import type { WorkbenchTabId } from '../data/portfolioContent';

interface CaseStudyPreviewProps {
  variant: WorkbenchTabId;
  title: string;
}

export function CaseStudyPreview({ variant, title }: CaseStudyPreviewProps) {
  if (variant === 'sales') {
    return <SalesExecutivePreview title={title} />;
  }
  if (variant === 'etl') {
    return <EtlArchitecturePreview title={title} />;
  }
  return <ForecastVariancePreview title={title} />;
}

function SalesExecutivePreview({ title }: { title: string }) {
  const regions = [
    { label: ['North', 'America'], value: 380, text: '$380K', color: '#122B49' },
    { label: ['Europe', ''], value: 290, text: '$290K', color: '#122B49' },
    { label: ['Asia', 'Pacific'], value: 240, text: '$240K', color: '#B68B46' },
    { label: ['Latin', 'America'], value: 140, text: '$140K', color: '#122B49' },
    { label: ['Middle', 'East'], value: 95, text: '$95K', color: '#B68B46' },
    { label: ['Africa', ''], value: 55, text: '$55K', color: '#122B49' },
  ];

  // Plot area: x=82..386, y=150..382 (height=232, scale 0..420k)
  const barBaseY = 382;
  const barScale = 232 / 420;

  const trendPoints = [
    { m: 'Jul', pct: 1.5, x: 478 },
    { m: 'Aug', pct: 2.2, x: 530 },
    { m: 'Sep', pct: 2.8, x: 582 },
    { m: 'Oct', pct: 3.5, x: 634 },
    { m: 'Nov', pct: 3.0, x: 686 },
    { m: 'Dec', pct: 2.1, x: 738 },
  ];
  const trendY = (pct: number) => 214 - (pct - 1) * 24;
  const trendPolyline = trendPoints.map((p) => `${p.x},${trendY(p.pct).toFixed(1)}`).join(' ');

  const pareto = [
    { label: ['Damaged', 'Item'], count: 86, cum: 45, x: 472 },
    { label: ['Incorrect', 'SKU'], count: 52, cum: 72, x: 526 },
    { label: ['Defective', 'Product'], count: 28, cum: 87, x: 580 },
    { label: ['Late', 'Delivery'], count: 16, cum: 95, x: 634 },
    { label: ['Wrong', 'Size'], count: 9, cum: 100, x: 688 },
  ];
  const paretoBaseY = 394; // 100px height -> 1px per unit / %
  const paretoPolyline = pareto.map((p) => `${p.x + 17},${paretoBaseY - p.cum}`).join(' ');

  return (
    <svg
      viewBox="0 0 800 450"
      role="img"
      aria-label={title}
      className="w-full h-full block select-none"
      style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
    >
      <rect width="800" height="450" fill="#F4F6F9" />

      {/* Top Report Header */}
      <rect width="800" height="60" fill="#FFFFFF" />
      <line x1="0" y1="60" x2="800" y2="60" stroke="#E2E8F0" strokeWidth="1" />

      <text x="24" y="27" fontSize="15.5" fontWeight="700" fill="#102A43" letterSpacing="0.2">
        EXECUTIVE SALES OVERVIEW
      </text>
      <text x="24" y="45" fontSize="10" fontWeight="600" fill="#627D98" letterSpacing="0.4">
        QUARTERLY PERFORMANCE · Q3
      </text>

      {/* Page Nav Tabs */}
      <text x="466" y="34" fontSize="11.5" fontWeight="700" fill="#102A43">
        Dashboard
      </text>
      <rect x="464" y="42" width="62" height="2.5" rx="1" fill="#B68B46" />
      <text x="546" y="34" fontSize="11.5" fontWeight="500" fill="#627D98">
        Reports
      </text>
      <text x="610" y="34" fontSize="11.5" fontWeight="500" fill="#627D98">
        Analytics
      </text>
      <text x="678" y="34" fontSize="11.5" fontWeight="500" fill="#627D98">
        Settings
      </text>
      <circle cx="758" cy="30" r="12" fill="#122B49" />
      <circle cx="758" cy="27" r="3.8" fill="#FFFFFF" />
      <path d="M751 37c1.4-3 12.6-3 14 0" fill="#FFFFFF" />

      {/* Left Card: Regional Sales Performance */}
      <rect x="20" y="74" width="384" height="356" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
      <text x="36" y="98" fontSize="11.5" fontWeight="700" fill="#102A43">
        REGIONAL SALES PERFORMANCE (Q3)
      </text>
      <text x="36" y="118" fontSize="10.5" fontWeight="500" fill="#486581">
        Q3 Revenue: <tspan fontWeight="700" fill="#102A43">$1.20M</tspan>
      </text>
      <text x="256" y="118" fontSize="10.5" fontWeight="500" fill="#486581">
        Avg Order Value: <tspan fontWeight="700" fill="#102A43">$145</tspan>
      </text>

      {/* Y-Axis Label */}
      <text
        x="34"
        y="266"
        fontSize="9.5"
        fontWeight="600"
        fill="#627D98"
        textAnchor="middle"
        transform="rotate(-90 34 266)"
      >
        Sales (USD)
      </text>

      {/* Gridlines 0..400k */}
      {[0, 100, 200, 300, 400].map((val) => {
        const y = barBaseY - val * barScale;
        return (
          <g key={val}>
            <line
              x1="80"
              y1={y}
              x2="388"
              y2={y}
              stroke={val === 0 ? '#94A3B8' : '#E2E8F0'}
              strokeWidth="1"
            />
            <text x="74" y={y + 3} fontSize="9.5" fill="#627D98" textAnchor="end">
              {val === 0 ? '$0' : `$${val}K`}
            </text>
          </g>
        );
      })}

      {/* Bars */}
      {regions.map((reg, idx) => {
        const x = 92 + idx * 48;
        const h = reg.value * barScale;
        const y = barBaseY - h;
        return (
          <g key={reg.label.join('')}>
            <rect x={x} y={y} width="32" height={h} rx="1.5" fill={reg.color} />
            <text x={x + 16} y={y - 6} fontSize="9.5" fontWeight="700" fill="#102A43" textAnchor="middle">
              {reg.text}
            </text>
            <text x={x + 16} y="398" fontSize="9" fontWeight="500" fill="#334E68" textAnchor="middle">
              {reg.label[0]}
            </text>
            {reg.label[1] && (
              <text x={x + 16} y="410" fontSize="9" fontWeight="500" fill="#334E68" textAnchor="middle">
                {reg.label[1]}
              </text>
            )}
          </g>
        );
      })}

      {/* Top-Right Card: Return Rate Trend */}
      <rect x="416" y="74" width="364" height="168" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
      <text x="432" y="96" fontSize="11.5" fontWeight="700" fill="#102A43">
        RETURN RATE TREND (Last 6 Months)
      </text>

      {[1, 2, 3, 4, 5].map((pct) => {
        const y = trendY(pct);
        return (
          <g key={pct}>
            <line
              x1="458"
              y1={y}
              x2="758"
              y2={y}
              stroke={pct === 1 ? '#94A3B8' : '#E2E8F0'}
              strokeWidth="1"
            />
            <text x="452" y={y + 3} fontSize="9.5" fill="#627D98" textAnchor="end">
              {pct}%
            </text>
          </g>
        );
      })}

      <polyline fill="none" stroke="#122B49" strokeWidth="2.2" points={trendPolyline} />
      {trendPoints.map((p) => {
        const y = trendY(p.pct);
        return (
          <g key={p.m}>
            <circle cx={p.x} cy={y} r="3.6" fill="#B68B46" stroke="#FFFFFF" strokeWidth="1.4" />
            <text x={p.x} y={y - 8} fontSize="9.5" fontWeight="700" fill="#102A43" textAnchor="middle">
              {p.pct.toFixed(1)}%
            </text>
            <text x={p.x} y="230" fontSize="9.5" fontWeight="500" fill="#334E68" textAnchor="middle">
              {p.m}
            </text>
          </g>
        );
      })}

      {/* Bottom-Right Card: Rejection Reasons Pareto */}
      <rect x="416" y="254" width="364" height="176" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
      <text x="432" y="276" fontSize="11.5" fontWeight="700" fill="#102A43">
        REJECTION REASONS PARETO ANALYSIS (Q3)
      </text>

      <text
        x="430"
        y="344"
        fontSize="8.5"
        fontWeight="600"
        fill="#627D98"
        textAnchor="middle"
        transform="rotate(-90 430 344)"
      >
        Rejection Count
      </text>
      <text
        x="768"
        y="344"
        fontSize="8.5"
        fontWeight="600"
        fill="#627D98"
        textAnchor="middle"
        transform="rotate(90 768 344)"
      >
        Cumulative %
      </text>

      {[0, 20, 40, 60, 80, 100].map((v) => {
        const y = paretoBaseY - v;
        return (
          <g key={v}>
            <line
              x1="462"
              y1={y}
              x2="732"
              y2={y}
              stroke={v === 0 ? '#94A3B8' : v === 80 ? '#B68B46' : '#E2E8F0'}
              strokeWidth="1"
              strokeDasharray={v === 80 ? '4 3' : undefined}
              strokeOpacity={v === 80 ? 0.65 : 1}
            />
            <text x="456" y={y + 3} fontSize="8.5" fill="#627D98" textAnchor="end">
              {v}
            </text>
            <text x="738" y={y + 3} fontSize="8.5" fill="#627D98" textAnchor="start">
              {v}%
            </text>
          </g>
        );
      })}

      {pareto.map((item) => {
        const y = paretoBaseY - item.count;
        return (
          <g key={item.label.join('')}>
            <rect x={item.x} y={y} width="34" height={item.count} rx="1.5" fill="#122B49" />
            <text x={item.x + 17} y="408" fontSize="8.5" fontWeight="500" fill="#334E68" textAnchor="middle">
              {item.label[0]}
            </text>
            <text x={item.x + 17} y="418" fontSize="8.5" fontWeight="500" fill="#334E68" textAnchor="middle">
              {item.label[1]}
            </text>
          </g>
        );
      })}

      <polyline fill="none" stroke="#B68B46" strokeWidth="2" points={paretoPolyline} />
      {pareto.map((item) => {
        const cy = paretoBaseY - item.cum;
        return (
          <g key={`pt-${item.label[0]}`}>
            <circle cx={item.x + 17} cy={cy} r="3.2" fill="#B68B46" stroke="#FFFFFF" strokeWidth="1.2" />
            <text
              x={item.x + 17}
              y={item.cum === 100 ? cy - 6 : cy - 7}
              fontSize="8.8"
              fontWeight="700"
              fill="#8D6729"
              textAnchor="middle"
            >
              {item.cum}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function EtlArchitecturePreview({ title }: { title: string }) {
  const etlStages = [
    {
      num: '1',
      title: '1. STAGING',
      subtitle: 'staging.sales_raw',
      bullets: ['Type cast cols', 'Trim & normalize', 'Attach batch_id'],
      x: 138,
    },
    {
      num: '2',
      title: '2. VALIDATION',
      subtitle: '14 Quality Rules',
      bullets: ['order_date NOT NULL', 'net_amount >= 0', 'Valid SKU & region'],
      x: 240,
    },
    {
      num: '3',
      title: '3. DEDUP',
      subtitle: 'Window CTE',
      bullets: ['ROW_NUMBER()', 'PARTITION order+sku', 'Keep rn = 1'],
      x: 342,
    },
    {
      num: '4',
      title: '4. LOAD CORE',
      subtitle: 'Transform & Upsert',
      bullets: ['Lookup dim keys', 'Calc net margin', 'Load fact_sales'],
      x: 444,
    },
  ];

  const renderEntity = (
    x: number,
    y: number,
    w: number,
    name: string,
    headerColor: string,
    cols: Array<{ tag: string; name: string }>
  ) => {
    const rowH = 16;
    const h = 24 + cols.length * rowH + 6;
    return (
      <g key={name}>
        <rect x={x} y={y} width={w} height={h} rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
        <path
          d={`M${x + 4} ${y} H${x + w - 4} Q${x + w} ${y} ${x + w} ${y + 4} V${y + 24} H${x} V${y + 4} Q${x} ${y} ${x + 4} ${y} Z`}
          fill={headerColor}
        />
        <text x={x + 9} y={y + 16} fontSize="10.5" fontWeight="700" fill="#FFFFFF">
          {name}
        </text>
        {cols.map((col, i) => {
          const ry = y + 38 + i * rowH;
          return (
            <g key={col.name}>
              {i > 0 && (
                <line x1={x + 6} y1={ry - 12} x2={x + w - 6} y2={ry - 12} stroke="#F1F5F9" strokeWidth="1" />
              )}
              {col.tag && (
                <text
                  x={x + 8}
                  y={ry}
                  fontSize="8.5"
                  fontWeight="700"
                  fill={col.tag === 'PK' ? '#8D6729' : '#1E40AF'}
                >
                  {col.tag}
                </text>
              )}
              <text x={x + 28} y={ry} fontSize="9.5" fontWeight="500" fill="#1E293B">
                {col.name}
              </text>
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 800 450"
      role="img"
      aria-label={title}
      className="w-full h-full block select-none"
      style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
    >
      <defs>
        <marker id="etl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#475569" />
        </marker>
        <marker id="etl-arrow-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#B68B46" />
        </marker>
      </defs>

      <rect width="800" height="450" fill="#F4F7FA" />

      {/* Subtle Section Zone Dividers */}
      <line x1="126" y1="16" x2="126" y2="434" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="546" y1="16" x2="546" y2="434" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 4" />

      {/* Top Zone Headers */}
      <text x="68" y="34" fontSize="10.5" fontWeight="700" fill="#102A43" textAnchor="middle" letterSpacing="0.5">
        RAW SOURCES
      </text>
      <text x="336" y="34" fontSize="11.5" fontWeight="700" fill="#102A43" textAnchor="middle" letterSpacing="0.6">
        AUTOMATED ETL PIPELINE
      </text>
      <text x="674" y="34" fontSize="11.5" fontWeight="700" fill="#102A43" textAnchor="middle" letterSpacing="0.6">
        POSTGRESQL STAR SCHEMA
      </text>

      {/* Top Stepper Line (1 -> 2 -> 3 -> 4) */}
      <line x1="184" y1="62" x2="490" y2="62" stroke="#B68B46" strokeWidth="1.6" />
      {etlStages.map((s) => (
        <g key={`step-${s.num}`}>
          <circle cx={s.x + 45} cy="62" r="10" fill="#B68B46" />
          <text x={s.x + 45} y="66" fontSize="10" fontWeight="700" fill="#FFFFFF" textAnchor="middle">
            {s.num}
          </text>
        </g>
      ))}

      {/* Source Cards */}
      <g>
        <rect x="18" y="96" width="96" height="72" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
        <rect x="18" y="96" width="96" height="20" rx="4" fill="#334E68" />
        <rect x="18" y="110" width="96" height="6" fill="#334E68" />
        <text x="66" y="110" fontSize="9.5" fontWeight="700" fill="#FFFFFF" textAnchor="middle">
          EXCEL / CSV
        </text>
        <text x="66" y="136" fontSize="9.5" fontWeight="600" fill="#102A43" textAnchor="middle">
          Sales &amp; Invoices
        </text>
        <text x="66" y="151" fontSize="8.5" fill="#627D98" textAnchor="middle">
          Mixed dates, dupes
        </text>

        <rect x="18" y="192" width="96" height="72" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
        <rect x="18" y="192" width="96" height="20" rx="4" fill="#334E68" />
        <rect x="18" y="206" width="96" height="6" fill="#334E68" />
        <text x="66" y="206" fontSize="9.5" fontWeight="700" fill="#FFFFFF" textAnchor="middle">
          APPSHEET
        </text>
        <text x="66" y="232" fontSize="9.5" fontWeight="600" fill="#102A43" textAnchor="middle">
          Plant Rejections
        </text>
        <text x="66" y="247" fontSize="8.5" fill="#627D98" textAnchor="middle">
          Daily field exports
        </text>

        {/* Source Merge Connectors -> Stage 1 */}
        <path d="M114 132 H126 V168 H135" fill="none" stroke="#475569" strokeWidth="1.5" markerEnd="url(#etl-arrow)" />
        <path d="M114 228 H126 V168" fill="none" stroke="#475569" strokeWidth="1.5" />
      </g>

      {/* ETL Stage Boxes */}
      {etlStages.map((stage, idx) => (
        <g key={stage.num}>
          <rect
            x={stage.x}
            y="96"
            width="90"
            height="132"
            rx="4"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.2"
          />
          <rect x={stage.x} y="96" width="90" height="24" rx="4" fill="#122B49" />
          <rect x={stage.x} y="114" width="90" height="6" fill="#122B49" />
          <text x={stage.x + 45} y="112" fontSize="9.5" fontWeight="700" fill="#FFFFFF" textAnchor="middle">
            {stage.title}
          </text>
          <text x={stage.x + 45} y="138" fontSize="9" fontWeight="700" fill="#8D6729" textAnchor="middle">
            {stage.subtitle}
          </text>
          <line x1={stage.x + 8} y1="146" x2={stage.x + 82} y2="146" stroke="#E2E8F0" strokeWidth="1" />
          {stage.bullets.map((b, bIdx) => (
            <text
              key={b}
              x={stage.x + 9}
              y={164 + bIdx * 19}
              fontSize="8.5"
              fontWeight="500"
              fill="#334E68"
            >
              • {b}
            </text>
          ))}

          {/* Connector to next stage */}
          {idx < etlStages.length - 1 && (
            <line
              x1={stage.x + 90}
              y1="162"
              x2={etlStages[idx + 1].x - 3}
              y2="162"
              stroke="#475569"
              strokeWidth="1.6"
              markerEnd="url(#etl-arrow)"
            />
          )}
        </g>
      ))}

      {/* Validation -> Quarantine Branch */}
      <line
        x1="285"
        y1="228"
        x2="285"
        y2="275"
        stroke="#B68B46"
        strokeWidth="1.6"
        markerEnd="url(#etl-arrow-gold)"
      />
      <rect x="249" y="241" width="72" height="16" rx="3" fill="#FEF3C7" stroke="#D4A95F" strokeWidth="0.8" />
      <text x="285" y="252" fontSize="8.5" fontWeight="700" fill="#8D6729" textAnchor="middle">
        Failed rows
      </text>

      <rect x="216" y="279" width="138" height="86" rx="4" fill="#FFFFFF" stroke="#D4A95F" strokeWidth="1.3" />
      <rect x="216" y="279" width="138" height="22" rx="4" fill="#B68B46" />
      <rect x="216" y="295" width="138" height="6" fill="#B68B46" />
      <text x="285" y="294" fontSize="9.5" fontWeight="700" fill="#FFFFFF" textAnchor="middle">
        QUARANTINE &amp; LOG
      </text>
      <text x="226" y="318" fontSize="9" fontWeight="700" fill="#102A43">
        reject.sales_quarantine
      </text>
      <text x="226" y="335" fontSize="8.5" fill="#486581">
        • Captures rule + raw payload
      </text>
      <text x="226" y="350" fontSize="8.5" fill="#486581">
        • Sends Slack / email alert
      </text>

      {/* Pipeline Summary Strip */}
      <rect x="138" y="388" width="396" height="32" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
      <text x="336" y="408" fontSize="9.5" fontWeight="600" fill="#334E68" textAnchor="middle">
        Python (Pandas) + PostgreSQL CTEs · Idempotent Batch Load · Zero Silent Drops
      </text>

      {/* Connector Stage 4 -> fact_sales */}
      <path
        d="M534 162 H546 V226 H555"
        fill="none"
        stroke="#475569"
        strokeWidth="1.6"
        markerEnd="url(#etl-arrow)"
      />

      {/* Star Schema Connectors (Fact <-> Dims) */}
      {/* dim_date -> fact_sales */}
      <line x1="606" y1="150" x2="606" y2="178" stroke="#475569" strokeWidth="1.4" />
      <circle cx="606" cy="150" r="2.6" fill="#475569" />
      <circle cx="606" cy="178" r="2.6" fill="#B68B46" />

      {/* fact_sales -> dim_customer */}
      <path d="M658 220 H668 V126 H678" fill="none" stroke="#475569" strokeWidth="1.4" />
      <circle cx="678" cy="126" r="2.6" fill="#475569" />

      {/* fact_sales -> dim_product */}
      <line x1="658" y1="242" x2="678" y2="242" stroke="#475569" strokeWidth="1.4" />
      <circle cx="678" cy="242" r="2.6" fill="#475569" />

      {/* fact_sales -> dim_plant */}
      <path d="M658 264 H668 V348 H678" fill="none" stroke="#475569" strokeWidth="1.4" />
      <circle cx="678" cy="348" r="2.6" fill="#475569" />

      {/* Star Schema Entity Tables */}
      {renderEntity(558, 56, 102, 'dim_date', '#334E68', [
        { tag: 'PK', name: 'date_key' },
        { tag: '', name: 'full_date' },
        { tag: '', name: 'year_month' },
        { tag: '', name: 'quarter' },
      ])}

      {renderEntity(558, 178, 102, 'fact_sales', '#122B49', [
        { tag: 'PK', name: 'sales_id' },
        { tag: 'FK', name: 'date_key' },
        { tag: 'FK', name: 'cust_key' },
        { tag: 'FK', name: 'prod_key' },
        { tag: 'FK', name: 'plant_key' },
        { tag: '', name: 'net_amount' },
        { tag: '', name: 'qty_sold' },
      ])}

      {renderEntity(678, 86, 106, 'dim_customer', '#334E68', [
        { tag: 'PK', name: 'cust_key' },
        { tag: '', name: 'cust_name' },
        { tag: '', name: 'region' },
      ])}

      {renderEntity(678, 196, 106, 'dim_product', '#334E68', [
        { tag: 'PK', name: 'prod_key' },
        { tag: '', name: 'sku_code' },
        { tag: '', name: 'category' },
      ])}

      {renderEntity(678, 306, 106, 'dim_plant', '#334E68', [
        { tag: 'PK', name: 'plant_key' },
        { tag: '', name: 'plant_code' },
        { tag: '', name: 'city' },
      ])}

      {/* Bottom Star Schema Note */}
      <text x="670" y="408" fontSize="9.5" fontWeight="600" fill="#486581" textAnchor="middle">
        1:N Single-Direction · RLS Ready
      </text>
    </svg>
  );
}

function ForecastVariancePreview({ title }: { title: string }) {
  // 24 months: Jan 23 (idx 0) .. Apr 24 (idx 15) .. Dec 24 (idx 23)
  const actuals = [65, 70, 80, 92, 106, 100, 118, 145, 158, 147, 168, 190, 124, 126, 112, 98];
  const forecast = [
    { idx: 15, val: 98, lo: 98, hi: 98 },
    { idx: 16, val: 115, lo: 98, hi: 132 },
    { idx: 17, val: 124, lo: 102, hi: 146 },
    { idx: 18, val: 122, lo: 97, hi: 147 },
    { idx: 19, val: 148, lo: 120, hi: 176 },
    { idx: 20, val: 172, lo: 140, hi: 204 },
    { idx: 21, val: 134, lo: 104, hi: 164 },
    { idx: 22, val: 198, lo: 164, hi: 232 },
    { idx: 23, val: 215, lo: 188, hi: 242 },
  ];

  const xAt = (idx: number) => 84 + idx * 28.2;
  const yAt = (val: number) => 224 - val * (116 / 250);

  const actualPolyline = actuals.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(' ');
  const forecastPolyline = forecast
    .map((p) => `${xAt(p.idx).toFixed(1)},${yAt(p.val).toFixed(1)}`)
    .join(' ');
  const ciPolygon = [
    ...forecast.map((p) => `${xAt(p.idx).toFixed(1)},${yAt(p.hi).toFixed(1)}`),
    ...[...forecast].reverse().map((p) => `${xAt(p.idx).toFixed(1)},${yAt(p.lo).toFixed(1)}`),
  ].join(' ');

  const xTicks = [
    { idx: 0, label: 'Jan 23' },
    { idx: 2, label: 'Mar 23' },
    { idx: 4, label: 'May 23' },
    { idx: 6, label: 'Jul 23' },
    { idx: 7, label: 'Aug 23' },
    { idx: 9, label: 'Oct 23' },
    { idx: 11, label: 'Dec 23' },
    { idx: 13, label: 'Feb 24' },
    { idx: 15, label: 'Apr 24' },
    { idx: 17, label: 'Jun 24' },
    { idx: 19, label: 'Aug 24' },
    { idx: 21, label: 'Oct 24' },
    { idx: 23, label: 'Dec 24' },
  ];

  // Bottom Waterfall: Scale 0..150M mapped onto y=394 down to y=304 (90px => 0.6 px/M)
  const wfBaseY = 394;
  const wfY = (m: number) => wfBaseY - m * 0.6;
  const wfSteps = [
    { name: ['BUDGET 2024', '(JAN–APR)'], start: 0, end: 98.5, label: '98.5M', color: '#122B49', isTotal: true },
    { name: ['VOLUME', ''], start: 98.5, end: 116.7, label: '+18.2M', color: '#B68B46', isTotal: false },
    { name: ['PRICE', ''], start: 116.7, end: 111.6, label: '-5.1M', color: '#122B49', isTotal: false },
    { name: ['COST MIX', ''], start: 111.6, end: 121.3, label: '+9.7M', color: '#B68B46', isTotal: false },
    { name: ['REGION A', ''], start: 121.3, end: 127.6, label: '+6.3M', color: '#B68B46', isTotal: false },
    { name: ['REGION B', ''], start: 127.6, end: 124.2, label: '-3.4M', color: '#122B49', isTotal: false },
    { name: ['ACTUAL SALES', '(YTD)'], start: 0, end: 124.2, label: '124.2M', color: '#122B49', isTotal: true },
  ];

  return (
    <svg
      viewBox="0 0 800 450"
      role="img"
      aria-label={title}
      className="w-full h-full block select-none"
      style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
    >
      <rect width="800" height="450" fill="#F4F6F9" />

      {/* Top Report Header */}
      <rect width="800" height="58" fill="#FFFFFF" />
      <line x1="0" y1="58" x2="800" y2="58" stroke="#E2E8F0" strokeWidth="1" />
      <text x="24" y="21" fontSize="9.5" fontWeight="600" fill="#627D98" letterSpacing="0.5">
        EXECUTIVE ANALYTICS · SALES PERFORMANCE
      </text>
      <text x="24" y="42" fontSize="15.5" fontWeight="700" fill="#102A43" letterSpacing="0.2">
        SALES FORECAST &amp; CONFIDENCE BAND (2023–2024)
      </text>

      {/* Clean Legend */}
      <line x1="564" y1="36" x2="580" y2="36" stroke="#122B49" strokeWidth="2.2" />
      <text x="585" y="39" fontSize="9.5" fontWeight="600" fill="#334E68">
        Actual
      </text>
      <line x1="628" y1="36" x2="644" y2="36" stroke="#B68B46" strokeWidth="2.2" />
      <text x="649" y="39" fontSize="9.5" fontWeight="600" fill="#334E68">
        Forecast
      </text>
      <rect x="702" y="31" width="14" height="10" rx="1.5" fill="#D4A95F" fillOpacity="0.35" stroke="#B68B46" strokeWidth="0.6" />
      <text x="721" y="39" fontSize="9.5" fontWeight="600" fill="#334E68">
        95% CI
      </text>

      {/* Top Card: Seasonal Sales Time-Series Forecast */}
      <rect x="20" y="68" width="760" height="188" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
      <text x="36" y="89" fontSize="11.5" fontWeight="700" fill="#102A43">
        SEASONAL SALES TIME-SERIES FORECAST (USD MILLIONS)
      </text>

      <text
        x="34"
        y="166"
        fontSize="9"
        fontWeight="600"
        fill="#627D98"
        textAnchor="middle"
        transform="rotate(-90 34 166)"
      >
        USD Millions
      </text>

      {[0, 50, 100, 150, 200, 250].map((v) => {
        const y = yAt(v);
        return (
          <g key={v}>
            <line
              x1="76"
              y1={y}
              x2="754"
              y2={y}
              stroke={v === 0 ? '#94A3B8' : '#E2E8F0'}
              strokeWidth="1"
            />
            <text x="70" y={y + 3} fontSize="9" fill="#627D98" textAnchor="end">
              {v}M
            </text>
          </g>
        );
      })}

      {/* Vertical Cutoff Line at Apr 24 */}
      <line
        x1={xAt(15)}
        y1="108"
        x2={xAt(15)}
        y2="224"
        stroke="#486581"
        strokeWidth="1.3"
        strokeDasharray="4 3"
      />
      <text x={xAt(15)} y="102" fontSize="9" fontWeight="700" fill="#102A43" textAnchor="middle">
        CURRENT: APR 24
      </text>

      {/* Confidence Band & Series */}
      <polygon points={ciPolygon} fill="#D4A95F" fillOpacity="0.28" />
      <polyline fill="none" stroke="#122B49" strokeWidth="2.2" points={actualPolyline} />
      <polyline fill="none" stroke="#B68B46" strokeWidth="2.2" points={forecastPolyline} />

      {/* Key Highlight Points */}
      {[
        { idx: 0, val: 65, color: '#122B49', text: '65M', dy: -8 },
        { idx: 7, val: 145, color: '#122B49', text: '145M', dy: -8 },
        { idx: 11, val: 190, color: '#122B49', text: '190M', dy: -8 },
        { idx: 15, val: 98, color: '#122B49', text: '98M', dy: -8 },
      ].map((pt) => (
        <g key={pt.text}>
          <circle cx={xAt(pt.idx)} cy={yAt(pt.val)} r="3.4" fill={pt.color} stroke="#FFFFFF" strokeWidth="1.2" />
          <text
            x={xAt(pt.idx)}
            y={yAt(pt.val) + pt.dy}
            fontSize="9.5"
            fontWeight="700"
            fill="#102A43"
            textAnchor="middle"
          >
            {pt.text}
          </text>
        </g>
      ))}

      {/* Forecast Endpoint */}
      <circle cx={xAt(23)} cy={yAt(215)} r="3.6" fill="#B68B46" stroke="#FFFFFF" strokeWidth="1.2" />
      <text x={xAt(23) + 6} y={yAt(215) - 4} fontSize="9.5" fontWeight="700" fill="#8D6729" textAnchor="start">
        215M
      </text>
      <text x={xAt(23) + 6} y={yAt(215) + 8} fontSize="8.5" fontWeight="600" fill="#627D98" textAnchor="start">
        ±12M
      </text>

      {/* X-Axis Labels */}
      {xTicks.map((t) => (
        <text key={t.label} x={xAt(t.idx)} y="240" fontSize="8.5" fontWeight="500" fill="#334E68" textAnchor="middle">
          {t.label}
        </text>
      ))}

      {/* Bottom Card: Target Variance Waterfall */}
      <rect x="20" y="268" width="760" height="162" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
      <text x="36" y="288" fontSize="11.5" fontWeight="700" fill="#102A43">
        TARGET VARIANCE ANALYSIS (YTD: APR 2024)
      </text>

      <text
        x="34"
        y="349"
        fontSize="8.5"
        fontWeight="600"
        fill="#627D98"
        textAnchor="middle"
        transform="rotate(-90 34 349)"
      >
        USD Millions
      </text>

      {[0, 50, 100, 150].map((v) => {
        const y = wfY(v);
        return (
          <g key={v}>
            <line
              x1="76"
              y1={y}
              x2="754"
              y2={y}
              stroke={v === 0 ? '#94A3B8' : '#E2E8F0'}
              strokeWidth="1"
            />
            <text x="70" y={y + 3} fontSize="8.5" fill="#627D98" textAnchor="end">
              {v}M
            </text>
          </g>
        );
      })}

      {/* Waterfall Bars & Step Connectors */}
      {wfSteps.map((step, idx) => {
        const x = 96 + idx * 94;
        const w = 52;
        const topVal = Math.max(step.start, step.end);
        const botVal = Math.min(step.start, step.end);
        const yTop = wfY(topVal);
        const h = Math.max(2, wfY(botVal) - yTop);
        const nextStep = wfSteps[idx + 1];

        return (
          <g key={step.name.join('')}>
            {nextStep && (
              <line
                x1={x + w}
                y1={wfY(step.end)}
                x2={x + 94}
                y2={wfY(step.end)}
                stroke="#94A3B8"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            )}
            <rect x={x} y={yTop} width={w} height={h} rx="1.5" fill={step.color} />

            {/* Value Callout */}
            {step.isTotal ? (
              <>
                <text x={x + w / 2} y={yTop + h / 2 + 4} fontSize="9.5" fontWeight="700" fill="#FFFFFF" textAnchor="middle">
                  {step.label}
                </text>
                {idx === wfSteps.length - 1 && (
                  <text x={x + w / 2} y={yTop - 6} fontSize="9" fontWeight="700" fill="#8D6729" textAnchor="middle">
                    +25.7M vs Plan
                  </text>
                )}
              </>
            ) : (
              <text
                x={x + w / 2}
                y={step.end > step.start ? yTop - 5 : yTop + h + 11}
                fontSize="9"
                fontWeight="700"
                fill={step.end > step.start ? '#8D6729' : '#102A43'}
                textAnchor="middle"
              >
                {step.label}
              </text>
            )}

            {/* Category Labels */}
            <text x={x + w / 2} y="408" fontSize="8.2" fontWeight="600" fill="#334E68" textAnchor="middle">
              {step.name[0]}
            </text>
            {step.name[1] && (
              <text x={x + w / 2} y="419" fontSize="8.2" fontWeight="500" fill="#627D98" textAnchor="middle">
                {step.name[1]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
