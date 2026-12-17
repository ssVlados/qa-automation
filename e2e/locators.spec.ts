import { test, expect } from '@playwright/test';

test.describe('П’ять способів знайти поле Username', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('за роллю', async ({ page }) => {
    const field = page.getByRole('textbox', { name: 'Username' });
    await expect(field).toHaveCount(1);
    await expect(field).toHaveAttribute('id', 'user-name');
  });

  test('за текстом-підказкою', async ({ page }) => {
    const field = page.getByPlaceholder('Username');
    await expect(field).toHaveCount(1);
    await expect(field).toHaveAttribute('id', 'user-name');
  });

  test('за тестовим атрибутом', async ({ page }) => {
    const field = page.getByTestId('username');
    await expect(field).toHaveCount(1);
    await expect(field).toHaveAttribute('id', 'user-name');
  });

  test('за CSS-селектором', async ({ page }) => {
    const field = page.locator('.form_input').first();
    await expect(field).toHaveAttribute('id', 'user-name');
  });

  test('за XPath', async ({ page }) => {
    const field = page.locator('//form/div[1]/input');
    await expect(field).toHaveCount(1);
    await expect(field).toHaveAttribute('id', 'user-name');
  });
});