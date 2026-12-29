import { test, expect } from '@playwright/test';
import type { Product } from '../src/types';

// Smoke test — proves the Playwright setup works end-to-end against the built app.
// Replace / expand with real user-journey specs as you build the app (see docs/TASK.md, Feature 9):
// add to cart, change quantity, the cart persists across navigation and reload, toggle the theme.

test('app loads and shows the products', async ({ page }) => {
  const product: Product[] = [
    {
      id: 2,
      title: 'iPad',
      price: 1300,
      description: 'Notepad',
      category: 'Office equipment',
      image:
        'https://optim.tildacdn.net/stor3432-6533-4132-b762-633635643331/-/format/webp/92408431.webp',
      rating: {
        rate: 5,
        count: 2,
      },
    },
  ];
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({ json: product }),
  );
  await page.goto('/');
  await expect(page.getByText(product[0].title)).toBeVisible();
});
