import type { Project } from '../types';
import { statusLabel } from '../data/status';

export const REPORT_HEADER = [
  '品牌',
  '專案',
  '專案編號',
  '階段',
  '任務項目',
  '狀態',
  '備註 / 本週更新',
];

/** Flatten projects → stages → tasks into spreadsheet rows (header first). */
export function buildReportRows(projects: Project[]): string[][] {
  const rows: string[][] = [REPORT_HEADER.slice()];
  for (const p of projects) {
    for (const stage of p.stages) {
      for (const task of stage.tasks) {
        rows.push([p.tag, p.name, p.code, stage.name, task.name, statusLabel(task.status), task.remark || '']);
      }
    }
  }
  return rows;
}

export function escapeHtml(v: string): string {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cell(value: string, isHeader: boolean): string {
  const head = isHeader ? 'background:#2563eb;color:#fff;font-weight:bold;' : '';
  const style = `border:1px solid #ccc;padding:4px 8px;font-family:'Microsoft JhengHei',sans-serif;${head}`;
  return `<td style="${style}">${escapeHtml(value)}</td>`;
}

function row(cells: string[], isHeader: boolean): string {
  return '<tr>' + cells.map((c) => cell(c, isHeader)).join('') + '</tr>';
}

/** Build an Excel-namespaced HTML workbook string from flattened rows. */
export function buildWorkbookHtml(rows: string[][], title: string): string {
  const body = rows.map((r, i) => row(r, i === 0)).join('');
  const xmlMeta =
    '<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>' +
    '<x:Name>W23週報</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>' +
    '</x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->';
  return (
    '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
    'xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8">' +
    `${xmlMeta}</head><body><h3>${escapeHtml(title)}</h3>` +
    `<table style="border-collapse:collapse">${body}</table></body></html>`
  );
}

/**
 * Browser-side download of the current board as an .xls workbook. Mirrors the
 * prototype; production should swap this for a real XLSX library + server report.
 */
export function downloadWeeklyReport(projects: Project[]): void {
  const rows = buildReportRows(projects);
  const html = buildWorkbookHtml(rows, '採購週報 · W23 (6/1–6/7)');
  const blob = new Blob(['﻿', html], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '採購週報_W23_2026-06-07.xls';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
