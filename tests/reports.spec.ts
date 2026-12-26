import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { ReportsPage } from '../src/pages/ReportsPage';

test.describe('Oracle APEX Financial Reports & CSV Export', () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.post('/api/reset');
    expect(res.ok()).toBeTruthy();
  });

  test('TC08 - Filters report by APPROVED status and validates totals', async ({ page }) => {
    const reportsPage = new ReportsPage(page);
    await reportsPage.goto();

    await reportsPage.expectRecordCount(4);
    await reportsPage.filterByStatus('APPROVED');
    await reportsPage.expectRecordCount(2);
    await expect(reportsPage.reportTotal).toContainText('1,130,000');
  });

  test('TC09 - Exports filtered report as valid CSV file', async ({ page }) => {
    const reportsPage = new ReportsPage(page);
    await reportsPage.goto();

    await reportsPage.filterByStatus('APPROVED');
    const download = await reportsPage.downloadCsv();
    expect(download.suggestedFilename()).toBe('apex_credits_report.csv');

    const filePath = await download.path();
    expect(filePath).toBeTruthy();
    const content = fs.readFileSync(filePath!, 'utf-8');
    expect(content).toContain('app_code,client_code,client_name,amount,term_months,status');
    expect(content).toContain('CR-2026-001');
    expect(content).toContain('CR-2026-003');
    expect(content).not.toContain('CR-2026-004');
  });
});
