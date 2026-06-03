import { buildReportRows, buildWorkbook } from '../lib/exportExcel';
import { today as systemToday } from '../lib/dates';
import type { ProjectRepo } from './repo';

const REPORT_LEAD_DAYS = 2;

/**
 * Generate the weekly report .xlsx straight from the persisted board (PDF §五).
 * Overdue rows are tinted light-red; overdue classification is independent of
 * the reminder window, so a fixed lead value is fine here.
 */
export async function buildReportBuffer(repo: ProjectRepo): Promise<Buffer> {
  const projects = await repo.listProjects();
  const rows = buildReportRows(projects, { today: systemToday(), reminderLeadDays: REPORT_LEAD_DAYS });
  const workbook = await buildWorkbook(rows);
  return Buffer.from((await workbook.xlsx.writeBuffer()) as ArrayBuffer);
}
