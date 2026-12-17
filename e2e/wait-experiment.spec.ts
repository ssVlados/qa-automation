import { test, expect, type Page } from '@playwright/test';
import { USERS } from './data';

async function loginAsSlowUser(page: Page) {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill(USERS.slow.username);
  await page.getByPlaceholder('Password').fill(USERS.slow.password);
  await page.getByRole('button', { name: 'Login' }).click();
}

test('PAUSE_1000 явна пауза 1000 мс', async ({ page }) => {
  await loginAsSlowUser(page);
  await page.waitForTimeout(1000);
  expect(page.url()).toContain('inventory.html');
});

test('AUTO_WAIT очікувальне твердження', async ({ page }) => {
  await loginAsSlowUser(page);
  await expect(page).toHaveURL(/inventory/);
});

test('PAUSE_5000 явна пауза 5000 мс', async ({ page }) => {
  await loginAsSlowUser(page);
  await page.waitForTimeout(5000);
  expect(page.url()).toContain('inventory.html');
});