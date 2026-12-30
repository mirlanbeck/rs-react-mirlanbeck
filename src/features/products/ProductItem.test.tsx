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

  it('renders the text "Add to Cart" when items are not on cart', () => {
    render(
      <Provider store={makeStore()}>
        <MemoryRouter>
          <ProductItem product={product} />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByRole('button', { name: 'Add to Cart' })).toBeInTheDocument();
  });

  it('renders the number 1 when "Add to Cart" button is pressed', async () => {
    const user = userEvent.setup();
    render(
      <Provider store={makeStore()}>
        <MemoryRouter>
          <ProductItem product={product} />
        </MemoryRouter>
      </Provider>,
    );

    await user.click(screen.getByRole('button', { name: 'Add to Cart' }));

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add to Cart' })).not.toBeInTheDocument();
  });
});
