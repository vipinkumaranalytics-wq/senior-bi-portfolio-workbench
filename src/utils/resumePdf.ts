// Pure client-side PDF-1.4 generator containing only Vipin Kumar's verified facts

function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '-');
}

interface PdfLine {
  text: string;
  size: number;
  bold?: boolean;
  color?: [number, number, number]; // RGB 0..1
  gapAfter?: number;
}

export function downloadVipinResumePdf(): void {
  const lines: PdfLine[] = [
    { text: 'VIPIN KUMAR', size: 20, bold: true, color: [0.086, 0.196, 0.31], gapAfter: 6 },
    {
      text: 'Power BI Developer  |  BI Analyst  |  Senior Data Analyst',
      size: 11,
      bold: true,
      color: [0.69, 0.553, 0.341],
      gapAfter: 6,
    },
    {
      text: 'Faridabad / Delhi NCR (Open to Remote / Hybrid)  |  +91-8368420610  |  vipinfbd123@gmail.com',
      size: 9,
      color: [0.28, 0.33, 0.41],
      gapAfter: 4,
    },
    {
      text: 'LinkedIn: linkedin.com/in/vipin-kumar-5904643b3  |  GitHub: github.com/vipinkumaranalytics-wq',
      size: 9,
      color: [0.28, 0.33, 0.41],
      gapAfter: 14,
    },

    { text: 'PROFILE SUMMARY', size: 10.5, bold: true, color: [0.086, 0.196, 0.31], gapAfter: 5 },
    {
      text: 'BI & Data Analyst with 7+ years of experience transforming manufacturing, sales, purchase, and',
      size: 9.5,
      gapAfter: 3,
    },
    {
      text: 'operations data into governed Power BI dashboards (15+ built), SQL models, and automated',
      size: 9.5,
      gapAfter: 3,
    },
    {
      text: 'reporting workflows using Power BI, DAX, SQL/PostgreSQL, Python (Pandas), Excel, and AppSheet.',
      size: 9.5,
      gapAfter: 12,
    },

    { text: 'CORE SKILLS', size: 10.5, bold: true, color: [0.086, 0.196, 0.31], gapAfter: 5 },
    { text: '- BI & Modeling: Power BI, DAX, Star Schema, Row-Level Security (RLS), KPI Dashboards', size: 9.5, gapAfter: 3 },
    { text: '- SQL: PostgreSQL, SQL CTEs, Window Functions, Views, Deduplication & Query Tuning', size: 9.5, gapAfter: 3 },
    { text: '- ETL & Automation: Power Query, Python (Pandas) ETL, Google AppSheet, Google Sheets, AI Automation', size: 9.5, gapAfter: 3 },
    { text: '- Excel: Advanced Excel, Power Pivot, Automated Reporting Templates', size: 9.5, gapAfter: 12 },

    { text: 'EXPERIENCE', size: 10.5, bold: true, color: [0.086, 0.196, 0.31], gapAfter: 5 },
    { text: 'MRE Electronics  -  MIS Executive - Data Analyst  (May 2025 - Present)', size: 9.8, bold: true, gapAfter: 3 },
    { text: '  * Built sales, purchase, rejection, and target-vs-achievement dashboards in Power BI, SQL & Power Query.', size: 9.2, gapAfter: 3 },
    { text: '  * Automated recurring management KPI reporting and standardized operational data pipelines.', size: 9.2, gapAfter: 8 },

    { text: 'MRE Electronics  -  MIS Executive - Power BI & Operations Reporting  (Mar 2019 - Oct 2024)', size: 9.8, bold: true, gapAfter: 3 },
    { text: '  * Delivered production, manpower, and target-tracking reporting suites for the Production Head.', size: 9.2, gapAfter: 3 },
    { text: '  * Built 15+ Power BI dashboards, Google AppSheet mobile apps, and AI-assisted reporting workflows.', size: 9.2, gapAfter: 8 },

    { text: 'Sigma Electric Pvt. Ltd. & Track On Courier  -  Operations & MIS Reporting  (~3 Years)', size: 9.8, bold: true, gapAfter: 3 },
    { text: '  * Managed structured operational dispatch, billing reconciliation, and daily MIS reporting datasets.', size: 9.2, gapAfter: 12 },

    { text: 'KEY PORTFOLIO PROJECTS', size: 10.5, bold: true, color: [0.086, 0.196, 0.31], gapAfter: 5 },
    { text: '- Sales, Purchase & Rejections BI Suite: PostgreSQL star schema, Pareto rejection analysis, RLS.', size: 9.2, gapAfter: 3 },
    { text: '- Automated ETL & Data Cleaning Pipeline: Python Pandas + Power Query M + SQL window deduplication.', size: 9.2, gapAfter: 3 },
    { text: '- Sales Forecasting & Target Tracking: DAX Time Intelligence + Holt-Winters seasonal forecasting.', size: 9.2, gapAfter: 12 },

    { text: 'CERTIFICATIONS & LEARNING', size: 10.5, bold: true, color: [0.086, 0.196, 0.31], gapAfter: 5 },
    { text: '- be10x AI Tools & Claude Workshop (Sep 2026)', size: 9.2, gapAfter: 3 },
    { text: '- Ira Skills Advanced Excel Workshop (Feb 2026)', size: 9.2, gapAfter: 3 },
    { text: '- In Progress: Microsoft PL-300 (Power BI Data Analyst), SQL, Data Analytics', size: 9.2, gapAfter: 6 },
  ];

  // Build PDF content stream
  let y = 755;
  const ops: string[] = [];
  for (const line of lines) {
    const [r, g, b] = line.color ?? [0.1, 0.14, 0.2];
    const font = line.bold ? '/F2' : '/F1';
    ops.push(`BT ${font} ${line.size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 50 ${y.toFixed(1)} Td (${escapePdfText(line.text)}) Tj ET`);
    y -= line.size + (line.gapAfter ?? 4);
  }

  // Subtle gold divider line under header
  ops.push('0.690 0.553 0.341 RG 1.2 w 50 692 m 562 692 l S');

  const streamContent = ops.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Vipin_Kumar_BI_Analyst_Resume.pdf';
  link.click();
  URL.revokeObjectURL(url);
}
