import { test, expect } from './fixtures';

// SPA fallback: nested URLs must survive a direct visit and a reload.
test.describe('reload on nested URLs', () => {
  test('details page keeps its state after reload', async ({ page }) => {
    await page.goto('/character/1?page=2');
    await page.reload();

    await expect(page).toHaveURL(/\/character\/1\?page=2$/u);
    await expect(page.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
    await expect(page.getByText('Page 2 of 3')).toBeVisible();
  });

  test('About page survives a reload', async ({ page }) => {
    await page.goto('/about');
    await page.reload();

    await expect(page.getByRole('heading', { name: 'About the author' })).toBeVisible();
  });
});
