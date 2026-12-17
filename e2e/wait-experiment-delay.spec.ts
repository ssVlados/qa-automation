import { test, expect, type Page } from '@playwright/test';
import { USERS } from './data';

// Імітація повільної мережі: усі зображення приходять із затримкою 0,5–3 с
async function loginWithSlowImages(page: Page) {
  const delay = 500 + Math.random() * 2500;
  await page.route('**/*.jpg', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, delay));
    await route.continue();
  });
  await page.goto('/');
  await page.getByPlaceholder('Username').fill(USERS.standard.username);
  await page.getByPlaceholder('Password').fill(USERS.standard.password);
  await page.getByRole('button', { name: 'Login' }).click();
}

const allImagesLoaded = (page: Page) =>
  page
    .locator('.inventory_item_img img')
    .evaluateAll((imgs) =>
      imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0),
    );

test('PAUSE_1000 явна пауза 1000 мс', async ({ page }) => {
  await loginWithSlowImages(page);
  await page.waitForTimeout(1000);
  expect(await allImagesLoaded(page)).toBe(true);
});

test('AUTO_WAIT очікувальне твердження', async ({ page }) => {
  await loginWithSlowImages(page);
  await expect.poll(() => allImagesLoaded(page)).toBe(true);
});

test('PAUSE_5000 явна пауза 5000 мс', async ({ page }) => {
  await loginWithSlowImages(page);
  await page.waitForTimeout(5000);
  expect(await allImagesLoaded(page)).toBe(true);
});