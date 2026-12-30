import type { Product, ListState } from '../../types';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

export const fetchAllProducts = createAsyncThunk<Product[], void, { state: RootState }>(
  'products/fetchAllProducts',
  async () => {
    const response = await fetch('https://fakestoreapi.com/products');
    if (!response.ok) {
      throw new Error(`Failed to load products: ${response.status}`);
    }
    return (await response.json()) as Product[];
  },
  {
    condition: (_arg, { getState }) => {
      const { status } = getState().products;
      if (status === 'succeeded' || status === 'loading') return false;
    },
  },
);

const initialState: ListState = {
  items: [],
  status: 'idle',
  error: null,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchAllProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAllProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Unknown error';
      });
  },
});

export default productSlice.reducer;
