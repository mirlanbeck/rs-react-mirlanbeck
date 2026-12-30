import type { RootState } from '../../app/store';
import type { Product } from '../../types';
import { selectCartLines } from './cartSlice';

const product: Product = {
  id: 1,
  title: 'MacBook',
  price: 10,
  description: '',
  category: '',
  image: '',
  rating: { rate: 1, count: 1 },
};

const state: RootState = {
  products: { items: [product], status: 'succeeded', error: null },
  cart: {
    items: [
      { id: 1, quantity: 2 },
      { id: 9, quantity: 1 },
    ],
  },
};

describe('selectCartLines', () => {
  it('joins cart items with product data and leaves unknown ids without a product', () => {
    expect(selectCartLines(state)).toEqual([
      { id: 1, quantity: 2, product },
      { id: 9, quantity: 1, product: undefined },
    ]);
  });

  it('returns the same array for the same state (memoized)', () => {
    expect(selectCartLines(state)).toBe(selectCartLines(state));
  });
});
