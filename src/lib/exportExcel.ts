import type * as ExcelJSNS from 'exceljs';
import type { Project } from '../types';
import { statusLabel } from '../data/status';
import { buildReminders, flattenTasks, type ReminderOptions } from './reminders';

export const REPORT_HEADERS = [
  '品牌',
  '專案',
  '專案編號',
  '階段',
  '任務項目',
  '狀態',
  '完成日',
  '追蹤日',
  '備註 / 本週更新',
];

const SHEET_NAME = 'W23週報';
const HEADER_ARGB = 'FF2563EB';
const OVERDUE_ARGB = 'FFFFC7CE';

export interface ReportRow {
  brand: string;
  project: string;
  code: string;
  stage: string;
  task: string;
  status: string;
  completionDate: string;
  triggerDate: string;
  remark: string;
  overdue: boolean;
}

/** Flatten the board into report rows, enriched with trigger date + overdue flag. */
export function buildReportRows(projects: Project[], opts: ReminderOptions): ReportRow[] {
  const reminders = buildReminders(projects, opts);
  const overdueIds = new Set(reminders.filter((r) => r.klass === 'overdue').map((r) => r.taskId));
  const triggerById = new Map(reminders.map((r) => [r.taskId, r.triggerDate]));
  return flattenTasks(projects).map(({ project, stage, task }) => ({
    brand: project.tag,
    project: project.name,
    code: project.code,
    stage: stage.name,
    task: task.name,
    status: statusLabel(task.status),
    completionDate: task.completionDate ?? '',
    triggerDate: triggerById.get(task.id) ?? '',
    remark: task.remark,
    overdue: overdueIds.has(task.id),
  }));
}

function rowValues(r: ReportRow): string[] {
  return [r.brand, r.project, r.code, r.stage, r.task, r.status, r.completionDate, r.triggerDate, r.remark];
}

/** Lazy-load exceljs so it is split into its own chunk, fetched only on export. */
async function loadExcel() {
  return import('exceljs');
}

function styleHeader(row: ExcelJSNS.Row): void {
  row.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_ARGB } };
    cell.font = { color: { argb: 'FFFFFFFF' }, bold: true };
  });
}

function fillRow(row: ExcelJSNS.Row, argb: string): void {
  row.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
  });
}

/** Build a styled .xlsx workbook; overdue rows are tinted light-red. */
export async function buildWorkbook(rows: ReportRow[]): Promise<ExcelJSNS.Workbook> {
  const ExcelJS = await loadExcel();
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(SHEET_NAME);
  styleHeader(ws.addRow(REPORT_HEADERS));
  for (const r of rows) {
    const row = ws.addRow(rowValues(r));
    if (r.overdue) fillRow(row, OVERDUE_ARGB);
  }
  ws.columns.forEach((c) => {
    c.width = 18;
  });
  return wb;
}

/** Browser download of the current board as a real .xlsx workbook. */
export async function downloadWeeklyReport(projects: Project[], opts: ReminderOptions): Promise<void> {
  const wb = await buildWorkbook(buildReportRows(projects, opts));
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '採購週報_W23_2026-06-07.xlsx';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
