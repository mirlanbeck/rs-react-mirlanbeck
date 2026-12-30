import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { makeStore } from '../../app/store';
import type { Product } from '../../types';
import { fetchAllProducts } from './productsSlice';
import { ProductList } from './ProductList';

const product: Product = {
  id: 1,
  title: 'MacBook',
  price: 1556,
  description: 'Notebook',
  category: 'Office equipment',
  image: 'https://example.com/macbook.png',
  rating: { rate: 10, count: 1 },
};

const renderList = (store = makeStore()) =>
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ProductList />
      </MemoryRouter>
    </Provider>,
  );

describe('ProductList', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows "Loading" before products arrive (idle)', () => {
    renderList();
    expect(screen.getByText('Loading')).toBeInTheDocument();
  });

  it('renders the products with formatted prices', () => {
    const store = makeStore();
    store.dispatch(fetchAllProducts.fulfilled([product], 'req-1'));
    renderList(store);
    expect(screen.getByRole('link', { name: 'MacBook' })).toHaveAttribute('href', '/product/1');
    expect(screen.getByText('$1556.00')).toBeInTheDocument();
  });

  it('shows a message for an empty product list', () => {
    const store = makeStore();
    store.dispatch(fetchAllProducts.fulfilled([], 'req-1'));
    renderList(store);
    expect(screen.getByText('No products yet')).toBeInTheDocument();
  });

  it('shows an error with Retry, and Retry loads the products', async () => {
    const user = userEvent.setup();
    const store = makeStore();
    store.dispatch(fetchAllProducts.rejected(new Error('Failed to load products: 500'), 'req-1'));
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve([product]) }),
    );
    renderList(store);

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('link', { name: 'MacBook' })).toBeInTheDocument();
  });
});
