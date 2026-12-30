import type { Page } from '@playwright/test';
import type { Product } from '../src/types';

// A tiny inline image, so the specs never wait for an external image host.
const image =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/%3E';

export const products: Product[] = [
  {
    id: 1,
    title: 'iPad',
    price: 1300,
    description: 'Notepad',
    category: 'Office equipment',
    image,
    rating: { rate: 5, count: 2 },
  },
  {
    id: 2,
    title: 'Desk Lamp',
    price: 25.5,
    description: 'Warm light',
    category: 'Home',
    image,
    rating: { rate: 4, count: 10 },
  },
];

// Must be registered before page.goto: the request starts while the app loads.
export async function mockProducts(page: Page): Promise<void> {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({ json: products }),
  );
}

export const productCard = (page: Page, title: string) =>
  page.getByRole('list', { name: 'Products' }).getByRole('listitem').filter({ hasText: title });

export const cart = (page: Page) => page.getByRole('complementary', { name: 'Cart' });
