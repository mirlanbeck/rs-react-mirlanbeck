import { itemAdded, itemRemoved, itemDecremented, itemIncremented } from './cartSlice';
import type { CartState } from '../../types';
import cartReducer from './cartSlice';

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
});
