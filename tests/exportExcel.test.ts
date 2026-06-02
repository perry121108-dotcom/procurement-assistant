import { describe, it, expect } from 'vitest';
import { buildReportRows, buildWorkbook, REPORT_HEADERS } from '../src/lib/exportExcel';
import { INITIAL_PROJECTS } from '../src/data/seed';

const OPTS = { today: '2026-06-02', reminderLeadDays: 2 };
const rows = buildReportRows(INITIAL_PROJECTS, OPTS);

describe('buildReportRows', () => {
  it('emits one row per task (21 tasks)', () => {
    expect(rows).toHaveLength(21);
  });

  it('maps status to a Chinese label and carries brand/code', () => {
    expect(rows[0].status).toBe('已收到');
    expect(rows[0].brand).toBe('趣氪');
    expect(rows[0].code).toBe('KX-2406');
  });

  it('fills completion and trigger dates for dated tasks', () => {
    expect(rows[0].completionDate).toBe('2026-05-28');
    expect(rows[0].triggerDate).toBe('2026-05-30');
  });

  it('flags overdue tasks', () => {
    expect(rows[0].overdue).toBe(true);
  });
});

describe('buildWorkbook', () => {
  it('writes a 9-column header row', async () => {
    const ws = (await buildWorkbook(rows)).getWorksheet('W23週報');
    expect(REPORT_HEADERS).toHaveLength(9);
    expect(ws?.getRow(1).getCell(1).value).toBe('品牌');
    expect(ws?.getRow(1).getCell(9).value).toBe('備註 / 本週更新');
  });

  it('tints the overdue first task row light-red', async () => {
    const ws = (await buildWorkbook(rows)).getWorksheet('W23週報');
    const fill = ws?.getRow(2).getCell(1).fill as { type?: string; fgColor?: { argb?: string } };
    expect(fill?.type).toBe('pattern');
    expect(fill?.fgColor?.argb).toBe('FFFFC7CE');
  });
});
