import type { CartItem, CartState, Product } from '../../types';
import { createSelector, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

const initialState: CartState = {
  items: [],
};

export const cartSlice = createSlice({
  name: 'cartItems',
  initialState,
  reducers: {
    itemAdded: (state, action: PayloadAction<number>) => {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ id: action.payload, quantity: 1 });
      }
    },

    itemIncremented: (state, action: PayloadAction<number>) => {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing) {
        existing.quantity += 1;
      }
    },

    itemDecremented: (state, action: PayloadAction<number>) => {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing) {
        existing.quantity -= 1;
        if (existing.quantity <= 0) {
          state.items = state.items.filter((item) => item.id !== action.payload);
        }
      }
    },

    itemRemoved: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const selectCartCount = (state: RootState): number =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartTotal = (state: RootState): number =>
  state.cart.items.reduce((sum, item) => {
    const product = state.products.items.find((p) => p.id === item.id);
    const price = product?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

export type CartLine = CartItem & { product: Product | undefined };

// Memoized: returns the same array until the cart or the products change,
// so the summary does not re-render on unrelated actions.
export const selectCartLines = createSelector(
  [(state: RootState) => state.cart.items, (state: RootState) => state.products.items],
  (cartItems, products): CartLine[] =>
    cartItems.map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.id),
    })),
);

export const { itemAdded, itemIncremented, itemDecremented, itemRemoved } = cartSlice.actions;
export default cartSlice.reducer;
