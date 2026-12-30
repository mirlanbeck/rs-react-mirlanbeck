import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { makeStore } from '../../app/store';
import type { Product } from '../../types';
import { CartSummary } from './CartSummary';
import { fetchAllProducts } from '../products/productsSlice';
import { itemAdded } from './cartSlice';

const renderSummary = (store = makeStore()) =>
  render(
    <Provider store={store}>
      <CartSummary />
    </Provider>,
  );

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
    renderSummary();
    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });

  it('renders the item number and total when items are placed on cart', () => {
    const store = makeStore();
    store.dispatch(fetchAllProducts.fulfilled([product], 'req-1'));
    store.dispatch(itemAdded(product.id));
    store.dispatch(itemAdded(product.id));
    renderSummary(store);
    expect(screen.getByText('Items: 2')).toBeInTheDocument();
    expect(screen.getByText('Total: $3112.00')).toBeInTheDocument();
  });

  it('shows the count and "Loading…" while products are loading', () => {
    const store = makeStore({ cart: { items: [{ id: 1, quantity: 3 }] } });
    store.dispatch(fetchAllProducts.pending('req-1'));
    renderSummary(store);
    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.queryByText(/Total:/)).not.toBeInTheDocument();
  });

  it('does not show a misleading total when products failed to load', () => {
    const store = makeStore({ cart: { items: [{ id: 1, quantity: 1 }] } });
    store.dispatch(fetchAllProducts.rejected(new Error('Failed to load products: 500'), 'req-1'));
    renderSummary(store);
    expect(screen.getByText('Total unavailable')).toBeInTheDocument();
    expect(screen.queryByText(/Total:/)).not.toBeInTheDocument();
  });

  it('marks an item missing from the products list as unavailable', () => {
    const store = makeStore({
      cart: {
        items: [
          { id: 1, quantity: 1 },
          { id: 99, quantity: 2 },
        ],
      },
    });
    store.dispatch(fetchAllProducts.fulfilled([product], 'req-1'));
    renderSummary(store);
    expect(screen.getByText('Unavailable item')).toBeInTheDocument();
    expect(screen.getByText('Not in total')).toBeInTheDocument();
    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText('Total: $1556.00')).toBeInTheDocument();
  });

  it('removes a line from the cart', async () => {
    const user = userEvent.setup();
    const store = makeStore({ cart: { items: [{ id: 1, quantity: 2 }] } });
    store.dispatch(fetchAllProducts.fulfilled([product], 'req-1'));
    renderSummary(store);

    await user.click(screen.getByRole('button', { name: 'Remove MacBook from cart' }));

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
    expect(store.getState().cart.items).toEqual([]);
  });
});
