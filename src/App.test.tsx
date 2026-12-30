import { render, screen } from '@testing-library/react';
import { App } from './App';
import { Provider } from 'react-redux';
import { makeStore } from './app/store';
import { MemoryRouter } from 'react-router';

const renderApp = (path = '/') =>
  render(
    <Provider store={makeStore()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  );

describe('App', () => {
  beforeEach(() => {
    // A request that never settles: the app stays in the loading state, no real network.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders the text "loading" while loading the products', () => {
    renderApp();
    expect(screen.getByText('Loading')).toBeInTheDocument();
  });

  it('shows the theme switch and the cart summary on every screen', () => {
    renderApp('/product/1');
    expect(
      screen.getByRole('button', { name: /Switch to (dark|light) theme/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Cart' })).toBeInTheDocument();
  });

  it('shows "Page not found" for an unknown address', () => {
    renderApp('/nope');
    expect(screen.getByText('Page not found')).toBeInTheDocument();
  });
});
