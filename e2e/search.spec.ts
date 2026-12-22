import { test, expect } from './fixtures';

test.describe('search', () => {
  test('filters the list, puts the search in the URL and resets the page', async ({ page }) => {
    await page.goto('/?page=2');

    await page.getByRole('searchbox', { name: 'Search characters' }).fill('rick');

    // Applied after the debounce delay, without pressing Enter.
    await expect(page).toHaveURL(/\/\?page=1&search=rick$/u);
    await expect(page.getByRole('link', { name: 'Toxic Rick' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeHidden();
  });

  test('shows "Nothing found" and clears the search', async ({ page }) => {
    await page.goto('/?page=1');
    const searchbox = page.getByRole('searchbox', { name: 'Search characters' });

    await searchbox.fill('zzzz');
    await searchbox.press('Enter');

    await expect(page).toHaveURL(/\/\?page=1&search=zzzz$/u);
    await expect(page.getByText(/nothing found/iu)).toBeVisible();

    await page.getByRole('link', { name: 'Clear search' }).click();
    await expect(page).toHaveURL(/\/\?page=1$/u);
    await expect(searchbox).toHaveValue('');
  });
});
