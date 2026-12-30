import productReducer from '../features/products/productsSlice';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../features/cart/cartSlice';

export const makeStore = () =>
  configureStore({
    reducer: {
      products: productReducer,
      cart: cartReducer,
    },
  });

export const store = makeStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
