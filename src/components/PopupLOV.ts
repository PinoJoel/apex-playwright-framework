import { expect, Locator, Page } from '@playwright/test';

export class PopupLOV {
  readonly openButton: Locator;
  readonly displayInput: Locator;
  readonly dialog: Locator;
  readonly searchInput: Locator;
  readonly items: Locator;

  constructor(private readonly page: Page, containerSelector = '#LOV_CLIENT_CONTAINER') {
    const container = page.locator(containerSelector);
    this.openButton = container.locator('.a-Button--popupLOV');
    this.displayInput = container.locator('input[type="text"]');
    this.dialog = page.locator('.a-PopupLOV-dialog');
    this.searchInput = this.dialog.locator('.a-PopupLOV-search');
    this.items = this.dialog.locator('.a-PopupLOV-item');
  }

  async selectByText(filterText: string): Promise<void> {
    await this.openButton.click();
    await expect(this.dialog).toBeVisible();
    await this.searchInput.fill(filterText);
    const match = this.items.filter({ hasText: filterText }).first();
    await expect(match).toBeVisible();
    await match.click();
    await expect(this.dialog).toBeHidden();
  }

  async expectSelectedValue(expectedText: string): Promise<void> {
    await expect(this.displayInput).toHaveValue(expectedText);
  }
}
