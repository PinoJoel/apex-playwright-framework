import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { env } from '../src/config/env';

test.describe('Oracle APEX Authentication', () => {
  test('TC01 - Valid user logs in and lands on Interactive Grid', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(env.username, env.password);

    await expect(page).toHaveURL(/\/credits$/);
    await expect(page.locator('#IG_CREDITS')).toBeVisible();
  });

  test('TC02 - Invalid credentials show APEX warning alert', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('INVALID_USER', 'WrongPass123');

    await loginPage.expectInvalidCredentialsError();
    await expect(page).toHaveURL(/\/login$/);
  });
});
