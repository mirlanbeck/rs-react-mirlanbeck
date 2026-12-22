import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockFetch, renderAt } from '../test/test-utils';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('search', () => {
  it('applies the search after the debounce delay and resets the page to 1', async () => {
    const fetchMock = mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=3');
    expect(await screen.findByText('Rick 3')).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: 'Search characters' }), ' rick ');
    // Not applied yet: the delay has not passed.
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=3');

    await waitFor(() => {
      expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=rick');
    });
    expect(await screen.findByText('Rick 1')).toBeInTheDocument();
    expect(String(fetchMock.mock.lastCall?.[0])).toContain('name=rick');
  });

  it('applies the search right away on Enter', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=2');
    await user.type(
      await screen.findByRole('searchbox', { name: 'Search characters' }),
      'morty{Enter}',
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=morty');
  });

  it('removes the search from the URL when the field is cleared', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=2&search=rick');
    const input = await screen.findByRole('searchbox', {
      name: 'Search characters',
    });
    expect(input).toHaveValue('rick');

    await user.clear(input);
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(screen.getByTestId('location')).toHaveTextContent(/^\/\?page=1$/u);
  });
});

describe('search field sync', () => {
  it('shows the URL search in the field after "Clear search"', async () => {
    mockFetch(404);
    const user = userEvent.setup();
    renderAt('/?page=1&search=zzzz');
    await user.click(await screen.findByRole('link', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('');
  });
});

describe('search history', () => {
  it('keeps the page before the first search in history', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=3');
    await user.type(await screen.findByRole('searchbox', { name: 'Search characters' }), 'rick');
    await waitFor(() => {
      expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=rick');
    });
    await user.type(screen.getByRole('searchbox', { name: 'Search characters' }), 'y{Enter}');
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=ricky');

    // "rick" -> "ricky" replaced the entry, so one Back returns to the page before the search.
    await user.click(screen.getByRole('button', { name: 'History back' }));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/\?page=3$/u);
  });

  it('does not reset the page for a search with spaces in the link', async () => {
    const fetchMock = mockFetch();
    renderAt('/?page=3&search=%20rick');
    expect(await screen.findByText('Rick 3')).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('name=rick');
    expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('rick');
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=3&search=%20rick');
  });
});
