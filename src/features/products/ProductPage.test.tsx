import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { App } from '../../App';
import { makeStore } from '../../app/store';
import type { Product } from '../../types';
import { fetchAllProducts } from './productsSlice';

describe('ProductPage', () => {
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

  it('renders the product title and price', () => {
    const store = makeStore();
    store.dispatch(fetchAllProducts.fulfilled([product], 'req-1'));

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/product/1']}>
          <App />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole('heading', { name: 'MacBook' })).toBeInTheDocument();
    expect(screen.getByText('Price: $1556.00')).toBeInTheDocument();
  });

  it('renders the product not found message when item is not found', () => {
    const store = makeStore();
    store.dispatch(fetchAllProducts.fulfilled([product], 'req-1'));

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/product/999']}>
          <App />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByText('Product not found')).toBeInTheDocument();
  });
});
