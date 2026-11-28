/**
 * exportUtils.ts
 * Zero-dependency PDF and CSV export helpers for admin dashboard pages.
 *
 * PDF  → builds a fully-styled HTML string and opens it in a new window so the
 *         browser's native Print → Save as PDF dialog handles the rest.
 * CSV  → serialises rows as RFC-4180 CSV and triggers a file download.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PdfSection {
  title: string;
  /** Column header labels */
  headers: string[];
  /** Row data — each inner array must match headers length */
  rows: (string | number)[][];
}

export interface PdfExportOptions {
  /** Main document title shown at top of PDF */
  title: string;
  /** Optional subtitle / date range line */
  subtitle?: string;
  /** Optional summary key-value pairs shown before the tables */
  summary?: Array<{ label: string; value: string | number }>;
  /** One or more table sections */
  sections: PdfSection[];
  /** File name hint shown in browser print dialog title bar */
  filename?: string;
}

// ─── PDF Export ──────────────────────────────────────────────────────────────

function escHtml(v: string | number | undefined | null): string {
  if (v === undefined || v === null) return '';
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSummaryRows(summary: Array<{ label: string; value: string | number }>): string {
  return summary
    .map(
      (s) =>
        `<div class="sum-row"><span class="sum-label">${escHtml(s.label)}</span><span class="sum-value">${escHtml(s.value)}</span></div>`,
    )
    .join('');
}

function buildTable(section: PdfSection): string {
  const ths = section.headers.map((h) => `<th>${escHtml(h)}</th>`).join('');
  const trs = section.rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escHtml(cell)}</td>`).join('')}</tr>`,
    )
    .join('');

  return `
    <div class="section">
      <h3 class="section-title">${escHtml(section.title)}</h3>
      <table>
        <thead><tr>${ths}</tr></thead>
        <tbody>${trs || '<tr><td colspan="' + section.headers.length + '" class="empty">No records found.</td></tr>'}</tbody>
      </table>
    </div>`;
}

export function exportToPdf(options: PdfExportOptions): void {
  const { title, subtitle, summary, sections, filename } = options;
  const now = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const summaryHtml =
    summary && summary.length > 0
      ? `<div class="summary">${buildSummaryRows(summary)}</div>`
      : '';

  const sectionsHtml = sections.map(buildTable).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escHtml(filename || title)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 11px;
      color: #0b1c30;
      background: #fff;
      padding: 28px 32px;
    }
    .header {
      border-bottom: 2px solid #4f46e5;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .header-top { display: flex; justify-content: space-between; align-items: flex-start; }
    .brand { font-size: 18px; font-weight: 800; color: #4f46e5; letter-spacing: -0.5px; }
    .brand small { font-size: 10px; font-weight: 500; color: #777587; display: block; margin-top: 1px; }
    .meta { text-align: right; font-size: 10px; color: #777587; }
    .doc-title { font-size: 15px; font-weight: 700; color: #0b1c30; margin-top: 10px; }
    .doc-subtitle { font-size: 11px; color: #464555; margin-top: 2px; }

    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 8px;
      background: #f8f9ff;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 16px;
      margin-bottom: 20px;
    }
    .sum-row { display: flex; flex-direction: column; }
    .sum-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.5px; color: #777587; }
    .sum-value { font-size: 14px; font-weight: 700; color: #0b1c30; margin-top: 2px; }

    .section { margin-bottom: 24px; }
    .section-title {
      font-size: 12px;
      font-weight: 700;
      color: #0b1c30;
      margin-bottom: 8px;
      padding-left: 8px;
      border-left: 3px solid #4f46e5;
    }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    thead tr { background: #4f46e5; color: #fff; }
    thead th { padding: 7px 10px; text-align: left; font-weight: 600; font-size: 10px; }
    tbody tr:nth-child(even) { background: #f8f9ff; }
    tbody tr:nth-child(odd) { background: #ffffff; }
    tbody td { padding: 6px 10px; border-bottom: 1px solid #e2e8f0; color: #0b1c30; }
    td.empty { text-align: center; color: #777587; padding: 16px; }

    .footer {
      margin-top: 24px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      font-size: 9px;
      color: #777587;
      display: flex;
      justify-content: space-between;
    }

    @media print {
      body { padding: 16px 20px; }
      .section { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-top">
      <div class="brand">MessPass <small>Campus Dining Portal</small></div>
      <div class="meta">Generated: ${now}<br/>Admin Export</div>
    </div>
    <div class="doc-title">${escHtml(title)}</div>
    ${subtitle ? `<div class="doc-subtitle">${escHtml(subtitle)}</div>` : ''}
  </div>

  ${summaryHtml}
  ${sectionsHtml}

  <div class="footer">
    <span>MessPass — Visvesvaraya, Sarojini &amp; Bhabha Halls</span>
    <span>Confidential — Admin use only</span>
  </div>

  <script>window.onload = function() { window.print(); }<\/script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) {
    alert('Pop-up blocked. Please allow pop-ups for this site and try again.');
    return;
  }
  win.document.write(html);
  win.document.close();
}

// ─── CSV Export ──────────────────────────────────────────────────────────────

export interface CsvExportOptions {
  filename: string;
  headers: string[];
  rows: (string | number | undefined | null)[][];
}

function escapeCsvCell(v: string | number | undefined | null): string {
  if (v === undefined || v === null) return '';
  const s = String(v);
  // Quote cells that contain comma, newline or double-quote
  if (s.includes(',') || s.includes('\n') || s.includes('"')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportToCsv(options: CsvExportOptions): void {
  const { filename, headers, rows } = options;
  const lines: string[] = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const csvContent = lines.join('\r\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
