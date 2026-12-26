import { test, expect } from '@playwright/test';
import { CreditsGridPage } from '../src/pages/CreditsGridPage';

test.describe('Oracle APEX Modal & Business Rule Validations', () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.post('/api/reset');
    expect(res.ok()).toBeTruthy();
  });

  test('TC06 - Rejects creation when Popup LOV client is not selected', async ({ page }) => {
    const creditsPage = new CreditsGridPage(page);
    await creditsPage.goto();

    await creditsPage.createCredit({
      appCode: 'CR-2026-ERR1',
      amount: 100000,
      termMonths: 12
    });

    await creditsPage.modal.expectValidationError('Client must be selected from Popup LOV.');
  });

  test('TC07 - Rejects non-positive credit amount in Modal', async ({ page }) => {
    const creditsPage = new CreditsGridPage(page);
    await creditsPage.goto();

    await creditsPage.createCredit({
      appCode: 'CR-2026-ERR2',
      clientSearch: 'Maria Fernandez',
      amount: 0,
      termMonths: 12
    });

    await creditsPage.modal.expectValidationError('Amount must be greater than 0.');
  });
});
