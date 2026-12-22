import { test, expect } from './fixtures';

test('API failure shows an error message instead of the list', async ({ page, api }) => {
  api.listStatus = 500;
  await page.goto('/?page=1');

  await expect(page.getByRole('alert')).toContainText('500');
  await expect(page.getByRole('navigation', { name: 'Pagination' })).toBeHidden();
});
