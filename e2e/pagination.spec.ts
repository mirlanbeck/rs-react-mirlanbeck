import { test, expect } from './fixtures';

test.describe('pagination', () => {
  test('starts on page 1 and moves between pages', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByRole('heading', { name: /character catalog/iu })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
    await expect(page.getByText('Page 1 of 3')).toBeVisible();

    await page.getByRole('link', { name: 'Next' }).click();
    await expect(page).toHaveURL(/\/\?page=2$/u);
    await expect(page.getByRole('link', { name: 'Abradolf Lincler' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeHidden();

    await page.getByRole('link', { name: 'Previous' }).click();
    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  });

  test('browser Back returns to the previous page', async ({ page }) => {
    await page.goto('/?page=1');
    await page.getByRole('link', { name: 'Next' }).click();
    await expect(page).toHaveURL(/\/\?page=2$/u);

    await page.goBack();

    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(page.getByText('Page 1 of 3')).toBeVisible();
  });
});
