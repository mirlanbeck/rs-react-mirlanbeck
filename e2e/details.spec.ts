import { test, expect } from './fixtures';

test.describe('master-detail', () => {
  test('opens details beside the list and closes them', async ({ page }) => {
    await page.goto('/?page=1');
    const details = page.getByRole('complementary', { name: 'Character details' });
    await expect(details).toBeHidden();

    await page.getByRole('link', { name: 'Rick Sanchez' }).click();

    await expect(page).toHaveURL(/\/character\/1\?page=1$/u);
    await expect(details.getByRole('heading', { name: 'Rick Sanchez' })).toBeVisible();
    await expect(details.getByText('Earth (C-137)')).toBeVisible();
    // The list stays next to the details.
    await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();

    await details.getByRole('link', { name: 'Close' }).click();

    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(details).toBeHidden();
  });

  test('shows "Character not found" for an unknown id', async ({ page }) => {
    await page.goto('/character/999?page=1');
    await expect(page.getByText('Character not found.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  });
});
