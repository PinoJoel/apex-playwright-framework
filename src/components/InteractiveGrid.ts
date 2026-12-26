import { expect, Locator, Page } from '@playwright/test';

export class InteractiveGrid {
  readonly root: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly addRowButton: Locator;
  readonly rows: Locator;
  readonly successAlert: Locator;

  constructor(private readonly page: Page, regionSelector = '#IG_CREDITS') {
    this.root = page.locator(regionSelector);
    this.searchInput = this.root.locator('#IG_SEARCH');
    this.searchButton = this.root.locator('#IG_SEARCH_BTN');
    this.addRowButton = this.root.locator('#IG_ADD_ROW');
    this.rows = this.root.locator('tbody tr');
    this.successAlert = this.root.locator('#IG_SUCCESS');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async clickAddRow(): Promise<void> {
    await this.addRowButton.click();
  }

  rowByCode(appCode: string): Locator {
    return this.root.locator(`tbody tr[data-code="${appCode}"]`);
  }

  async editRowByCode(appCode: string): Promise<void> {
    await this.rowByCode(appCode).locator('.btn-edit').click();
  }

  async deleteRowByCode(appCode: string): Promise<void> {
    await this.rowByCode(appCode).locator('.btn-delete').click();
  }

  async expectRowVisible(appCode: string): Promise<void> {
    await expect(this.rowByCode(appCode)).toBeVisible();
  }

  async expectRowNotVisible(appCode: string): Promise<void> {
    await expect(this.rowByCode(appCode)).toHaveCount(0);
  }
}
