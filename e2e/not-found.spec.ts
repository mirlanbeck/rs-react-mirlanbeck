import { test, expect } from './fixtures';

test('unknown route shows the 404 page with a link back', async ({ page }) => {
  await page.goto('/qwerty');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to main page' }).click();
  await expect(page).toHaveURL(/\/\?page=1$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});
