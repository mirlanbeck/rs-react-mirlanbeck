import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { makeStore } from '../../app/store';
import type { Product } from '../../types';
import { CartSummary } from './CartSummary';
import { fetchAllProducts } from '../products/productsSlice';
import { itemAdded } from './cartSlice';

describe('CartSummary', () => {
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

  it('renders the text "Cart is empty" when no items are on cart', () => {
    render(
      <Provider store={makeStore()}>
        <CartSummary />
      </Provider>,
    );
    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });

  it('renders the item number and total when items are placed on cart', () => {
    const store = makeStore();
    store.dispatch(fetchAllProducts.fulfilled([product], 'req-1'));
    store.dispatch(itemAdded(product.id));
    store.dispatch(itemAdded(product.id));
    render(
      <Provider store={store}>
        <CartSummary />
      </Provider>,
    );
    expect(screen.getByText('Items: 2')).toBeInTheDocument();
    expect(screen.getByText('Total: $3112.00')).toBeInTheDocument();
  });
});
