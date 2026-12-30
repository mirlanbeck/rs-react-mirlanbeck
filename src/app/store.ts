import { combineReducers, configureStore } from '@reduxjs/toolkit';
import productReducer from '../features/products/productsSlice';
import cartReducer from '../features/cart/cartSlice';
import { loadCart, saveCart } from '../features/cart/cartStorage';

const rootReducer = combineReducers({
  products: productReducer,
  cart: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const makeStore = (preloadedState?: Partial<RootState>) =>
  configureStore({ reducer: rootReducer, preloadedState });

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];

// Writes the cart to localStorage outside the reducers (reducers stay pure).
// The reference check skips writes for actions that didn't touch the cart, e.g. product loading.
export function persistCart(store: AppStore): () => void {
  let previousCart = store.getState().cart;
  return store.subscribe(() => {
    const { cart } = store.getState();
    if (cart !== previousCart) {
      previousCart = cart;
      saveCart(cart);
    }
  });
}

export const store = makeStore({ cart: loadCart() });
persistCart(store);
