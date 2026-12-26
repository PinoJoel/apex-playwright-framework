import { test, expect } from '@playwright/test';
import { CreditsGridPage } from '../src/pages/CreditsGridPage';

test.describe('Oracle APEX Interactive Grid CRUD (SQL Seeded)', () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.post('/api/reset');
    expect(res.ok()).toBeTruthy();
  });

  test('TC03 - Create credit application via Modal + Popup LOV', async ({ page }) => {
    const creditsPage = new CreditsGridPage(page);
    await creditsPage.goto();

    await creditsPage.createCredit({
      appCode: 'CR-2026-099',
      clientSearch: 'Lucia Martinez',
      amount: 320000,
      termMonths: 18,
      status: 'APPROVED'
    });

    await creditsPage.modal.expectClosed();
    await expect(creditsPage.grid.successAlert).toContainText('created');
    await creditsPage.grid.expectRowVisible('CR-2026-099');
  });

  test('TC04 - Update existing seeded credit application in Interactive Grid', async ({ page }) => {
    const creditsPage = new CreditsGridPage(page);
    await creditsPage.goto();

    await creditsPage.grid.search('CR-2026-002');
    await creditsPage.grid.expectRowVisible('CR-2026-002');

    await creditsPage.grid.editRowByCode('CR-2026-002');
    await creditsPage.modal.waitForOpen();
    await creditsPage.amountInput.fill('500000');
    await creditsPage.statusSelect.selectOption('APPROVED');
    await creditsPage.modal.save();

    await creditsPage.modal.expectClosed();
    await expect(creditsPage.grid.rowByCode('CR-2026-002')).toContainText('500,000');
    await expect(creditsPage.grid.rowByCode('CR-2026-002')).toContainText('APPROVED');
  });

  test('TC05 - Delete seeded credit application from Interactive Grid', async ({ page }) => {
    const creditsPage = new CreditsGridPage(page);
    await creditsPage.goto();

    await creditsPage.grid.expectRowVisible('CR-2026-004');
    await creditsPage.grid.deleteRowByCode('CR-2026-004');

    await expect(creditsPage.grid.successAlert).toContainText('deleted');
    await creditsPage.grid.expectRowNotVisible('CR-2026-004');
  });
});
