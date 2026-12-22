import { test, expect } from './fixtures';

test('navigation menu switches between Characters and About', async ({ page }) => {
  await page.goto('/?page=1');

  await page.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: 'About the author' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'RS School Course' })).toHaveAttribute(
    'href',
    'https://rs.school/courses/reactjs',
  );

  await page.getByRole('link', { name: 'Characters', exact: true }).click();
  await expect(page).toHaveURL(/\/\?page=1$/u);
});
