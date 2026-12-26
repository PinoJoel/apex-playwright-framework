import { Download, expect, Locator, Page } from '@playwright/test';

export class ReportsPage {
  readonly statusFilter: Locator;
  readonly applyFilterButton: Locator;
  readonly exportCsvLink: Locator;
  readonly reportTotal: Locator;
  readonly rows: Locator;

  constructor(private readonly page: Page) {
    this.statusFilter = page.locator('#P20_STATUS_FILTER');
    this.applyFilterButton = page.locator('#BTN_APPLY_FILTER');
    this.exportCsvLink = page.locator('#BTN_EXPORT_CSV');
    this.reportTotal = page.locator('#REPORT_TOTAL');
    this.rows = page.locator('#REPORT_ROWS tr');
  }

  async goto(): Promise<void> {
    await this.page.goto('/reports');
  }

  async filterByStatus(status: 'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'): Promise<void> {
    await this.statusFilter.selectOption(status);
    await this.applyFilterButton.click();
  }

  async downloadCsv(): Promise<Download> {
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.exportCsvLink.click()
    ]);
    return download;
  }

  async expectRecordCount(count: number): Promise<void> {
    await expect(this.rows).toHaveCount(count);
    await expect(this.reportTotal).toContainText(`Records: ${count}`);
  }
}
