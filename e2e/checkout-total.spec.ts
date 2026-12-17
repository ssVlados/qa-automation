import { test, expect, type Page, type Locator } from '@playwright/test';
import { USERS } from './data';

const money = (text: string) => Number(text.replace(/[^0-9.]/g, ''));

async function readMoney(label: Locator): Promise<number> {
  await expect(label).toContainText('$');
  return money(await label.innerText());
}

// Додає товари з каталогу й повертає їхні ціни, прочитані з каталогу
async function addProducts(page: Page, names: string[]): Promise<number[]> {
  const prices: number[] = [];
  for (const name of names) {
    const item = page.locator('.inventory_item').filter({ hasText: name });
    await expect(item).toBeVisible();
    prices.push(money(await item.locator('.inventory_item_price').innerText()));
    await item.getByRole('button', { name: 'Add to cart' }).click();
  }
  await expect(page.locator('.shopping_cart_badge')).toHaveText(String(names.length));
  return prices;
}

async function goToOverview(page: Page) {
  await page.getByTestId('shopping-cart-link').click();
  await page.getByRole('button', { name: 'Checkout' }).click();
  await page.getByPlaceholder('First Name').fill('Ivan');
  await page.getByPlaceholder('Last Name').fill('Petrenko');
  await page.getByPlaceholder('Zip/Postal Code').fill('88000');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/checkout-step-two\.html/);
}

test.describe('Сторінка огляду замовлення: підсумкова сума', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USERS.standard.username);
    await page.getByPlaceholder('Password').fill(USERS.standard.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  const sets = [
    { title: 'один товар', names: ['Sauce Labs Backpack'] },
    { title: 'два товари', names: ['Sauce Labs Backpack', 'Sauce Labs Bike Light'] },
    {
      title: 'три товари',
      names: ['Sauce Labs Bolt T-Shirt', 'Sauce Labs Fleece Jacket', 'Sauce Labs Onesie'],
    },
  ];

  for (const { title, names } of sets) {
    test(`Item total дорівнює сумі цін доданих товарів: ${title}`, async ({ page }) => {
      const prices = await addProducts(page, names);
      await goToOverview(page);

      const rows = page.locator('.cart_item');
      await expect(rows).toHaveCount(names.length);

      const expected = prices.reduce((sum, p) => sum + p, 0);
      const itemTotal = await readMoney(page.getByTestId('subtotal-label'));
      expect(itemTotal).toBeCloseTo(expected, 2);
    });
  }

  test('Total дорівнює Item total плюс податок', async ({ page }) => {
    await addProducts(page, ['Sauce Labs Backpack', 'Sauce Labs Bike Light']);
    await goToOverview(page);

    const itemTotal = await readMoney(page.getByTestId('subtotal-label'));
    const tax = await readMoney(page.getByTestId('tax-label'));
    const total = await readMoney(page.getByTestId('total-label'));

    expect(total).toBeCloseTo(itemTotal + tax, 2);
    // податок 8 % від Item total з округленням до цента
    expect(Math.abs(tax - itemTotal * 0.08)).toBeLessThanOrEqual(0.005 + 1e-9);
  });
});