import productSlice, { fetchAllProducts } from './productsSlice';
import type { ListState, Product } from '../../types';
import { configureStore } from '@reduxjs/toolkit';

const product: Product = {
  id: 1,
  title: 'MacBook',
  price: 1556,
  description: 'Notebook',
  category: 'Office equipment',
  image:
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTIdVGYZ0k-dhR7BG18UdtBn5LeLG_0gHIPgneqtbtE3oDffEWKxa9y4dg&s=10',
  rating: {
    rate: 10,
    count: 1,
  },
};

describe('productSlice', () => {
  it('returns the initial state for an unknown action', () => {
    const state = productSlice(undefined, { type: 'unknown' });
    expect(state).toEqual({ items: [], status: 'idle', error: null });
  });

  it('sets loading and clears the error on pending', () => {
    const before: ListState = { items: [], status: 'idle', error: 'Unknown error' };
    const state = productSlice(before, fetchAllProducts.pending('req-1'));
    expect(state).toEqual({ items: [], status: 'loading', error: null });
  });

  it('sets succeeded and stores the products on fulfilled', () => {
    const before: ListState = { items: [], status: 'loading', error: null };
    const state = productSlice(before, fetchAllProducts.fulfilled([product], 'req-2'));
    expect(state).toEqual({ items: [product], status: 'succeeded', error: null });
  });

  it('sets failed and returns the error message on rejected', () => {
    const before: ListState = { items: [product], status: 'loading', error: null };
    const state = productSlice(
      before,
      fetchAllProducts.rejected(new Error('Failed to load products'), 'req-3'),
    );
    expect(state).toEqual({ items: [product], status: 'failed', error: 'Failed to load products' });
  });
});

describe('fetchAllProducts', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it('loads products into the store on a successful response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve([product]) }),
    );
    const store = configureStore({ reducer: { products: productSlice } });
    await store.dispatch(fetchAllProducts());

    expect(store.getState().products).toEqual({
      items: [product],
      status: 'succeeded',
      error: null,
    });
  });
});
