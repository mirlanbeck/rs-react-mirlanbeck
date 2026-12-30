import { test, expect } from '@playwright/test';
import { cart, mockProducts, productCard } from './fixtures';

test.beforeEach(async ({ page }) => {
  await mockProducts(page);
  await page.goto('/');
});

test('adds a product to the cart', async ({ page }) => {
  await expect(cart(page)).toContainText('Cart is empty');

  await productCard(page, 'iPad').getByRole('button', { name: 'Add to Cart' }).click();

  await expect(page.getByRole('status', { name: 'Quantity of iPad' })).toHaveText('1');
  await expect(cart(page)).toContainText('Items: 1');
  await expect(cart(page)).toContainText('Total: $1300.00');
});

test('changes the quantity and removes the item at zero', async ({ page }) => {
  const card = productCard(page, 'iPad');
  await card.getByRole('button', { name: 'Add to Cart' }).click();
  await card.getByRole('button', { name: 'Increase quantity of iPad' }).click();
  await card.getByRole('button', { name: 'Increase quantity of iPad' }).click();

  await expect(card.getByRole('status', { name: 'Quantity of iPad' })).toHaveText('3');
  await expect(cart(page)).toContainText('Items: 3');
  await expect(cart(page)).toContainText('Total: $3900.00');

  await card.getByRole('button', { name: 'Decrease quantity of iPad' }).click();
  await expect(cart(page)).toContainText('Items: 2');

  await card.getByRole('button', { name: 'Decrease quantity of iPad' }).click();
  await card.getByRole('button', { name: 'Decrease quantity of iPad' }).click();
  await expect(card.getByRole('button', { name: 'Add to Cart' })).toBeVisible();
  await expect(cart(page)).toContainText('Cart is empty');
});

test('removes one product from the cart summary and keeps the other', async ({ page }) => {
  await productCard(page, 'iPad').getByRole('button', { name: 'Add to Cart' }).click();
  await productCard(page, 'Desk Lamp').getByRole('button', { name: 'Add to Cart' }).click();
  await expect(cart(page)).toContainText('Total: $1325.50');

  await cart(page).getByRole('button', { name: 'Remove iPad from cart' }).click();

  await expect(cart(page)).toContainText('Items: 1');
  await expect(cart(page)).toContainText('Total: $25.50');
  await expect(
    productCard(page, 'iPad').getByRole('button', { name: 'Add to Cart' }),
  ).toBeVisible();
});

test('the cart persists across navigation and reload', async ({ page }) => {
  const card = productCard(page, 'iPad');
  await card.getByRole('button', { name: 'Add to Cart' }).click();
  await card.getByRole('button', { name: 'Increase quantity of iPad' }).click();
  await expect(cart(page)).toContainText('Items: 2');

  // Product page: the summary stays mounted with the same cart.
  await card.getByRole('link', { name: 'iPad' }).click();
  await expect(page.getByRole('heading', { name: 'iPad' })).toBeVisible();
  await expect(cart(page)).toContainText('Items: 2');
  await expect(page.getByRole('status', { name: 'Quantity of iPad' })).toHaveText('2');

  // Back to the list.
  await page.getByRole('link', { name: 'Back to products' }).click();
  await expect(cart(page)).toContainText('Items: 2');

  // Reload: the cart comes back from localStorage.
  await page.reload();
  await expect(cart(page)).toContainText('Items: 2');
  await expect(cart(page)).toContainText('Total: $2600.00');
  await expect(productCard(page, 'iPad').getByRole('status')).toHaveText('2');
});
