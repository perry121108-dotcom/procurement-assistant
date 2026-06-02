import { describe, it, expect } from 'vitest';
import { buildReportRows, buildWorkbookHtml, escapeHtml, REPORT_HEADER } from '../src/lib/exportExcel';
import { INITIAL_PROJECTS } from '../src/data/seed';

const rows = buildReportRows(INITIAL_PROJECTS);

describe('buildReportRows', () => {
  it('starts with the canonical header row', () => {
    expect(rows[0]).toEqual(REPORT_HEADER);
  });

  it('emits one row per task plus the header (21 tasks + 1)', () => {
    expect(rows).toHaveLength(22);
  });

  it('maps the status key to its Chinese label', () => {
    const first = rows[1];
    expect(first[5]).toBe('已收到');
  });

  it('carries brand, project and code columns', () => {
    const first = rows[1];
    expect(first[0]).toBe('趣氪');
    expect(first[2]).toBe('KX-2406');
  });
});

describe('escapeHtml', () => {
  it('escapes the HTML-significant characters', () => {
    expect(escapeHtml('a & b < c > d')).toBe('a &amp; b &lt; c &gt; d');
  });
});

describe('buildWorkbookHtml', () => {
  it('wraps rows in an Excel-namespaced workbook with the title', () => {
    const html = buildWorkbookHtml(rows, '採購週報 · W23');
    expect(html).toContain('urn:schemas-microsoft-com:office:excel');
    expect(html).toContain('採購週報 · W23');
    expect(html).toContain('<table');
  });
});
