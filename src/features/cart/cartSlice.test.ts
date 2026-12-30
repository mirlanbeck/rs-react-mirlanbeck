import {
  itemAdded,
  itemRemoved,
  itemDecremented,
  itemIncremented,
  selectCartTotal,
  selectCartCount,
} from './cartSlice';

import type { CartState, Product } from '../../types';
import cartReducer from './cartSlice';
import type { RootState } from '../../app/store';

const macBook: Product = {
  id: 1,
  title: 'MacBook',
  price: 1000,
  description: 'Notebook',
  category: 'Office equipment',
  image:
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIdVGYZ0k-dhR7BG18UdtBn5LeLG_0gHIPgneqtbtE3oDffEWKxa9y4dg&s=10',
  rating: {
    rate: 10,
    count: 1,
  },
};

const tShirt: Product = { ...macBook, id: 5, price: 20 };

const stateWithUnknownItem: RootState = {
  products: { items: [macBook, tShirt], status: 'succeeded', error: null },
  cart: {
    items: [
      { id: 1, quantity: 3 },
      { id: 5, quantity: 1 },
      { id: 9, quantity: 2 },
    ],
  },
};

describe('cartSlice', () => {
  it('adds a new item with quantity 1', () => {
    const before: CartState = { items: [] };
    const state = cartReducer(before, itemAdded(5));
    expect(state).toEqual({ items: [{ id: 5, quantity: 1 }] });
  });

  it('removes one item with quantity 1', () => {
    const before: CartState = { items: [{ id: 5, quantity: 1 }] };
    const state = cartReducer(before, itemDecremented(5));
    expect(state).toEqual({ items: [] });
  });

  it('removes item off the cart', () => {
    const before: CartState = {
      items: [
        { id: 4, quantity: 1 },
        { id: 3, quantity: 1 },
      ],
    };
    const state = cartReducer(before, itemRemoved(4));
    expect(state).toEqual({ items: [{ id: 3, quantity: 1 }] });
  });

  it('increases item by 1 for an existing item', () => {
    const before: CartState = { items: [{ id: 1, quantity: 1 }] };
    const state = cartReducer(before, itemIncremented(1));
    expect(state).toEqual({
      items: [{ id: 1, quantity: 2 }],
    });
  });

  it('unavailable item is not added in the total', () => {
    expect(selectCartTotal(stateWithUnknownItem)).toBe(3020);
  });
});

describe('cartSlice', () => {
  it('unavailable items are added in the cart count', () => {
    expect(selectCartCount(stateWithUnknownItem)).toBe(6);
  });
});
