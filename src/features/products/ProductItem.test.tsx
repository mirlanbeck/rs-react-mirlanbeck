import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { makeStore } from '../../app/store';
import { ProductItem } from './ProductItem';
import type { Product } from '../../types';
import { MemoryRouter } from 'react-router';

describe('ProductItem', () => {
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

  const renderItem = (store = makeStore()) =>
    render(
      <Provider store={store}>
        <MemoryRouter>
          <ProductItem product={product} />
        </MemoryRouter>
      </Provider>,
    );

  it('renders the text "Add to Cart" when items are not on cart', () => {
    renderItem();
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeInTheDocument();
  });

  it('renders the number 1 when "Add to Cart" button is pressed', async () => {
    const user = userEvent.setup();
    renderItem();

    await user.click(screen.getByRole('button', { name: 'Add to Cart' }));

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add to Cart' })).not.toBeInTheDocument();
  });

  it('changes the quantity with "+" and "−" and returns to "Add to Cart" at zero', async () => {
    const user = userEvent.setup();
    const store = makeStore();
    renderItem(store);

    await user.click(screen.getByRole('button', { name: 'Add to Cart' }));
    await user.click(screen.getByRole('button', { name: 'Increase quantity of MacBook' }));
    expect(screen.getByRole('status', { name: 'Quantity of MacBook' })).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of MacBook' }));
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of MacBook' }));
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeInTheDocument();
    expect(store.getState().cart.items).toEqual([]);
  });
});
