import { expect, Locator, Page } from '@playwright/test';

export class ApexModal {
  readonly dialog: Locator;
  readonly alertBox: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  constructor(private readonly page: Page) {
    this.dialog = page.locator('#MODAL_OVERLAY .ui-dialog');
    this.alertBox = this.dialog.locator('#MODAL_ALERT');
    this.saveButton = this.dialog.locator('#MODAL_SAVE');
    this.cancelButton = this.dialog.locator('#MODAL_CANCEL');
  }

  async waitForOpen(): Promise<void> {
    await expect(this.dialog).toBeVisible();
  }

  async save(): Promise<void> {
    await this.saveButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await expect(this.dialog).toBeHidden();
  }

  async expectValidationError(expectedMessage: string): Promise<void> {
    await expect(this.alertBox).toBeVisible();
    await expect(this.alertBox).toContainText(expectedMessage);
  }

  async expectClosed(): Promise<void> {
    await expect(this.dialog).toBeHidden();
  }
}
