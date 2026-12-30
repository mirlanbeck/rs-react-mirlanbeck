import { test, expect } from '@playwright/test';
import { mockProducts, productCard } from './fixtures';

test('toggles the theme for the whole app and keeps it across navigation and reload', async ({
  page,
}) => {
  await mockProducts(page);
  await page.goto('/');
  const html = page.locator('html');
  const body = page.locator('body');

  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(body).toHaveCSS('background-color', 'rgb(255, 255, 255)');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(body).toHaveCSS('background-color', 'rgb(18, 18, 18)');

  await productCard(page, 'iPad').getByRole('link', { name: 'iPad' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(body).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});
