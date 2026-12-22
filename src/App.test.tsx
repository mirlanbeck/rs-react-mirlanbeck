import { screen } from '@testing-library/react';
import { renderAt } from './test/test-utils';

describe('other routes', () => {
  it('renders the About page', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: /about the author/iu })).toBeInTheDocument();
  });

  it('renders the 404 page for an unknown route', () => {
    renderAt('/qwerty');
    expect(screen.getByRole('heading', { name: /page not found/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to main page/iu })).toBeInTheDocument();
  });
});
